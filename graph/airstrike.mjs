import { COLS_PITCH as P, TILE, rng, f, svg } from './common.mjs';

const THEME = {
  dark: { lv: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353', '#6ff08a'], text: '#8b949e', body: '#8d99a6', shade: '#4d5763', lite: '#c3ccd6', glass: '#1d3a4c', smoke: ['#a3a9b1', '#5d646d', '#2b3036'], ring: '#fff', scorch: '#0a0c10', blade: '#c9d1d9' },
  light: { lv: ['#ebedf0', '#b6ebc0', '#7bd68e', '#40c463', '#30a14e', '#216e39'], text: '#59636e', body: '#4b5661', shade: '#2c343c', lite: '#7a8793', glass: '#a9d4ea', smoke: ['#8e949c', '#5f666e', '#3c4249'], ring: '#57606a', scorch: '#c4c8ce', blade: '#3c444d' },
};

const T = 17, HELI_IN = 0.3, HELI_V = 112, HELI_Y = 34, REGROW = 13.6;
const JET_T = 9.7, JET_V = 780, JET_Y = 22;

export function airstrike(cal, theme, frozen = false) {
  const c = THEME[theme], R = rng(4242);
  const ox = 10, oy = 98, W = cal.cols * P + 20, H = oy + 7 * P + 14;
  const cx = x => ox + x * P + P / 2, cy = y => oy + y * P + P / 2;
  const grid = new Map(cal.cells.map(d => [d.x + ',' + d.y, d]));

  const heat = [];
  for (let x = 2; x < cal.cols - 2; x++) for (let y = 1; y < 6; y++) {
    let s = 0;
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) s += grid.get((x + i) + ',' + (y + j))?.l ?? 0;
    heat.push({ x, y, s: s + R() * 2 });
  }
  heat.sort((a, b) => b.s - a.s);
  const targets = [];
  for (const h of heat) if (targets.length < 10 && targets.every(t => Math.abs(t.x - h.x) >= 4)) targets.push(h);
  targets.sort((a, b) => a.x - b.x);

  const heliX = t => -70 + (t - HELI_IN) * HELI_V;
  const blasts = targets.map((t, i) => {
    const X = cx(t.x), Y = cy(t.y), fire = HELI_IN + (X - 85 + 70) / HELI_V;
    return { X, Y, gx: t.x, gy: t.y, fire, t: fire + 0.42, size: 1 + t.s / 60, rad: 1.75, rocket: true, i };
  });
  const jetX = t => W + 80 - (t - JET_T) * JET_V;
  for (let k = 0; k < 11; k++) {
    const gx = Math.round(cal.cols - 4 - k * 4.6), gy = 2 + (k * 2) % 4;
    const X = cx(gx), drop = JET_T + (W + 80 - X - 45) / JET_V;
    blasts.push({ X, Y: cy(gy), gx, gy, fire: drop, t: drop + 0.45, size: 0.95, rad: 1.6, i: blasts.length });
  }
  blasts.sort((a, b) => a.t - b.t);

  const pc = t => f(t / T * 100, 3) + '%';
  let css = '', debris = '', under = '', boom = '', smoke = '', shots = '';
  const hit = new Map();
  blasts.forEach((b, i) => {
    b.i = i;
    for (const d of cal.cells) {
      const r = Math.hypot(d.x - b.gx, d.y - b.gy);
      if (r <= b.rad && !hit.has(d.x + ',' + d.y)) hit.set(d.x + ',' + d.y, { b, r });
    }
  });

  let base = '';
  for (const d of cal.cells) {
    const h = hit.get(d.x + ',' + d.y), X = f(cx(d.x)), Y = f(cy(d.y)), r = `x="${-TILE / 2}" y="${-TILE / 2}" width="${TILE}" height="${TILE}" rx="2"`;
    base += `<rect ${r} transform="translate(${X} ${Y})" fill="${c.lv[h ? 0 : d.l]}"/>`;
    if (!h) continue;
    under += `<rect class="a ember" ${r} transform="translate(${X} ${Y})" style="--t:${f(h.b.t)}s"/>`;
    if (!d.l) continue;
    const a = Math.atan2(d.y - h.b.gy, d.x - h.b.gx) + (R() - .5) * .9, k = (26 + R() * 34) / (1 + h.r * .35);
    const vx = Math.cos(a) * k, up = 14 + R() * 34;
    debris += `<g transform="translate(${X} ${Y})"><rect class="a" ${r} fill="${c.lv[d.l]}" style="animation-name:d${h.b.i};--x:${f(vx)}px;--u:${f(-up)}px;--r:${f((R() - .5) * 500, 0)}deg"/></g>`;
  }
  for (const b of blasts) {
    const g = REGROW + b.gx / cal.cols * 1.6;
    css += `@keyframes d${b.i}{0%,${pc(b.t)}{transform:none;opacity:1;animation-timing-function:cubic-bezier(.1,.6,.4,1)}${pc(b.t + .32)}{transform:translate(var(--x),var(--u)) rotate(var(--r));opacity:1;animation-timing-function:cubic-bezier(.6,0,.9,.5)}${pc(b.t + .95)}{transform:translate(calc(var(--x)*1.7),34px) rotate(calc(var(--r)*2)) scale(.5);opacity:0}${pc(b.t + .96)},${pc(g)}{transform:scale(0);opacity:0}${pc(g + .01)}{transform:scale(0);opacity:1;animation-timing-function:ease-out}${pc(g + .3)}{transform:scale(1.25);opacity:1}${pc(g + .45)},100%{transform:none;opacity:1}}`;
  }

  for (const b of blasts) {
    const at = `transform="translate(${f(b.X)} ${f(b.Y)}) scale(${f(b.size)})"`, dl = (t = 0) => `--t:${f(b.t + t, 3)}s`;
    const wind = b.rocket ? 16 : -14;
    let s = '', e = '';
    const n = b.rocket ? 9 : 7;
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + R(), d = 5 + R() * 13;
      const x0 = Math.cos(a) * d, y0 = Math.sin(a) * d * .7 - 3;
      s += `<circle class="a sm" r="${f(8 + R() * 6)}" fill="url(#s${i % 3})" style="${dl(.05 + R() * .12)};--x:${f(x0)}px;--y:${f(y0)}px;--X:${f(x0 * 2 + wind * (.5 + R()))}px;--Y:${f(y0 - 26 - R() * 34)}px;--k:${f(1.6 + R() * 1.1)}"/>`;
    }
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4 + R(), d = i ? 4 + R() * 12 : 0;
      e += `<circle class="a fb" r="${f(i ? 5 + R() * 9 : 15)}" fill="url(#${i % 3 ? "f" : "g"})" style="${dl(i * .016)};--x:${f(Math.cos(a) * d)}px;--y:${f(Math.sin(a) * d - 3)}px;--Y:${f(Math.sin(a) * d - 13 - R() * 9)}px"/>`;
    }
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * R() * 1.1 + .15, d = 26 + R() * 30;
      e += `<path class="a sp" d="M-4 0H0" style="${dl()};--a:${f(a * 57.3, 0)}deg;--d:${f(d)}px"/>`;
    }
    smoke += `<g ${at}>${s}</g>`;
    boom += `<g ${at}><circle class="a ring" r="30" style="${dl()}"/>${e}<circle class="a fl" r="30" fill="url(#w)" style="${dl()}"/></g>`;

    if (b.rocket) {
      const x0 = heliX(b.fire) + 8, y0 = HELI_Y + 13, dx = b.X - x0, dy = b.Y - y0, L = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) * 57.2958;
      let trail = '';
      for (let i = 0; i < 20; i++) {
        const q = (i + .3) / 20;
        trail += `<circle class="a tr" cx="${f(q * L)}" cy="${f((R() - .5) * 2)}" r="${f(3.6 + R() * 2)}" fill="url(#s${i % 2})" style="--t:${f(b.fire + .42 * q + .03, 3)}s"/>`;
      }
      shots += `<g transform="translate(${f(x0)} ${f(y0)}) rotate(${f(ang)})">${trail}<g class="a rk" style="--t:${f(b.fire, 3)}s;--L:${f(L)}px"><path d="M-13 0L-5-2V2Z" fill="#ffb13d"/><path d="M-9 0L-5-1V1Z" fill="#fff"/><path d="M-6-1.2H1L4 0L1 1.2H-6Z" fill="${c.lite}"/></g><circle class="a mz" r="6" fill="url(#w)" style="--t:${f(b.fire, 3)}s"/></g>`;
    } else {
      const x0 = b.X + 45, y0 = JET_Y + 8;
      shots += `<g transform="translate(${f(x0)} ${f(y0)})"><g class="a bx" style="--t:${f(b.fire, 3)}s"><g class="a by" style="--t:${f(b.fire, 3)}s;--h:${f(b.Y - y0)}px"><path d="M-4 0Q-3-2 0-1.8L3-1.2L5-2.4V2.4L3 1.2L0 1.8Q-3 2-4 0Z" fill="${c.lite}" transform="rotate(-38)"/></g></g></g>`;
    }
  }

  // The frozen version holds the rocket hit nearest the middle.
  const still = blasts.filter(b => b.rocket).sort((a, b) => Math.abs(a.X - W / 2) - Math.abs(b.X - W / 2))[0].t + .2;
  const s = x => f(x / T * 100, 3) + '%';
  const hx1 = W + 90, hT = (hx1 + 70) / HELI_V, jT = (W + 260) / JET_V;
  css = `.a{animation-duration:${T}s;animation-iteration-count:infinite;animation-timing-function:linear;animation-fill-mode:both;animation-delay:var(--t,0s)}
.sm{animation-name:sm}.fb{animation-name:fb}.sp{animation-name:sp;stroke:#ffd37a;stroke-width:1.5;stroke-linecap:round}.ring{animation-name:ring;fill:none;stroke:${c.ring}}.fl{animation-name:fl}.ember{animation-name:em}
.tr{animation-name:tr}.rk{animation-name:rk}.mz{animation-name:mz}.bx{animation-name:bx}.by{animation-name:by}
@keyframes sm{0%{opacity:0;transform:translate(0,0) scale(.3);animation-timing-function:cubic-bezier(.05,.7,.3,1)}${s(.45)}{opacity:.95;transform:translate(var(--x),var(--y)) scale(1.15);animation-timing-function:cubic-bezier(.2,.4,.6,1)}${s(1.7)}{opacity:.62}${s(4.2)},100%{opacity:0;transform:translate(var(--X),var(--Y)) scale(var(--k))}}
@keyframes fb{0%{opacity:0;transform:scale(.2);animation-timing-function:cubic-bezier(.05,.8,.3,1)}${s(.03)}{opacity:1}${s(.22)}{opacity:1;transform:translate(var(--x),var(--y)) scale(1.25)}${s(.8)},100%{opacity:0;transform:translate(var(--x),var(--Y)) scale(.75)}}
@keyframes sp{0%{opacity:1;transform:rotate(var(--a)) translateX(6px);animation-timing-function:cubic-bezier(.1,.6,.3,1)}${s(.45)},100%{opacity:0;transform:rotate(var(--a)) translateX(var(--d)) scaleX(.3)}}
@keyframes ring{0%{opacity:.85;transform:scale(.15);stroke-width:7;animation-timing-function:cubic-bezier(.1,.7,.3,1)}${s(.55)},100%{opacity:0;transform:scale(1.5);stroke-width:.4}}
@keyframes fl{0%{opacity:1;transform:scale(.5)}${s(.05)}{opacity:1;transform:scale(1.25)}${s(.2)},100%{opacity:0;transform:scale(.8)}}
@keyframes em{0%{fill:#ffb347;opacity:1}${s(.5)}{fill:#d9480f;opacity:.9}${s(2.2)}{fill:${c.scorch};opacity:.9}${s(3.4)}{fill:${c.scorch};opacity:.8}${s(5)},100%{fill:${c.scorch};opacity:0}}
@keyframes tr{0%{opacity:.8;transform:none}${s(1.3)},100%{opacity:0;transform:translateY(-4px)}}
@keyframes rk{0%{opacity:1;transform:none}${s(.42)}{opacity:1;transform:translateX(var(--L))}${s(.425)},100%{opacity:0;transform:translateX(var(--L))}}
@keyframes mz{0%{opacity:1}${s(.12)},100%{opacity:0}}
@keyframes bx{0%{transform:none;opacity:1}${s(.45)}{transform:translateX(-45px);opacity:1}${s(.455)},100%{transform:translateX(-45px);opacity:0}}
@keyframes by{0%{transform:none;animation-timing-function:cubic-bezier(.4,0,.9,.7)}${s(.45)},100%{transform:translateY(var(--h))}}
.sm,.fb,.sp,.ring,.fl,.ember,.tr,.rk,.mz,.bx{animation-fill-mode:none;opacity:0}
.heli{animation-name:heli}@keyframes heli{0%,${pc(HELI_IN)}{transform:translate(-70px,${HELI_Y}px)}${pc(HELI_IN + hT)},100%{transform:translate(${hx1}px,${HELI_Y}px)}}
.bob{animation:bob 2.3s ease-in-out infinite alternate}@keyframes bob{from{transform:translateY(-2.5px) rotate(5deg)}to{transform:translateY(2.5px) rotate(8deg)}}
.rotor{animation:rot .13s linear infinite alternate}@keyframes rot{from{transform:scaleX(1)}to{transform:scaleX(.25)}}
.tail{animation:spin .25s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
.jet{animation-name:jet}@keyframes jet{0%,${pc(JET_T)}{transform:translate(${W + 80}px,${JET_Y}px)}${pc(JET_T + jT)},100%{transform:translate(-180px,${JET_Y - 6}px)}}
.vap{animation-name:vap}@keyframes vap{0%,${pc(JET_T)}{transform:translateX(${W}px);opacity:.5}${pc(JET_T + W / JET_V + .1)}{transform:none;opacity:.5}${pc(JET_T + 3.2)},100%{transform:none;opacity:0}}` + css;
  if (frozen) css += `.a{animation-delay:calc(var(--t,0s) - ${f(still, 3)}s)}*{animation-play-state:paused!important}`;

  const grad = (id, stops, extra = '') => `<radialGradient id="${id}" ${extra}>${stops.map(([o, col, a]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
  const [s1, s2, s3] = c.smoke;
  const defs = `<defs>${grad('w', [[0, '#fff', 1], [.35, '#fff3c4', .9], [1, '#ffb347', 0]])}${grad('f', [[0, '#fffbe0', 1], [.28, '#ffd34d', .95], [.58, '#ff7a18', .7], [.82, '#c92a0a', .28], [1, '#7a1503', 0]])}${grad('g', [[0, '#ffe680', 1], [.35, '#ff9a24', .9], [.7, '#d63a0a', .5], [1, '#7a1503', 0]])}${grad('s0', [[0, s1, .95], [.5, s2, .8], [.8, s3, .4], [1, s3, 0]], 'fx=".36" fy=".28"')}${grad('s1', [[0, s2, .95], [.55, s3, .8], [1, s3, 0]], 'fx=".38" fy=".3"')}${grad('s2', [[0, s1, .85], [.45, s2, .7], [1, s3, 0]], 'fx=".42" fy=".25"')}<linearGradient id="v"><stop stop-color="${c.lite}" stop-opacity=".9"/><stop offset="1" stop-color="${c.lite}" stop-opacity=".15"/></linearGradient><linearGradient id="hb" x2="0" y2="1"><stop stop-color="${c.lite}"/><stop offset=".45" stop-color="${c.body}"/><stop offset="1" stop-color="${c.shade}"/></linearGradient></defs>`;

  const heli = `<g class="a heli"><g class="bob">
<path d="M-12-5L-50-7.5L-57-18H-51.5L-45-9L-12-9Z" fill="url(#hb)"/><path d="M-55-5H-44L-46-7H-53Z" fill="${c.shade}"/>
<g transform="translate(-54 -14)"><g class="tail"><path d="M0-7V7M-7 0H7" stroke="${c.blade}" stroke-width="1.3"/></g><circle r="7.2" fill="${c.blade}" opacity=".16"/></g>
<path d="M-9-11.5H7L11-8H-13Z" fill="${c.shade}"/><path d="M-1-15H1.6V-11H-1Z" fill="${c.shade}"/>
<path d="M-16-6Q-14-9-8-9H9Q17-8.5 21-3.5L27 .5Q29 2.5 27 4.5Q23 7 15 7H-6Q-13 6-16-1Z" fill="url(#hb)"/>
<path d="M10-7.6Q16-7 19.8-2.8H10Z" fill="${c.glass}"/><path d="M15-1.6H21.4L25.4 1.4H16.5Z" fill="${c.glass}"/><path d="M11-6.8Q15-6 17-4" stroke="#fff" stroke-opacity=".55" fill="none" stroke-width=".9"/>
<path d="M-7 1H7L5 3.4H-5Z" fill="${c.shade}"/><rect x="-4" y="3.6" width="14" height="4.6" rx="2.1" fill="${c.shade}"/><path d="M9.4 4.4V7.4" stroke="${c.lite}" stroke-width=".9"/>
<path d="M13 7L15 11M-40-6L-41-1" stroke="${c.shade}" stroke-width="1.5"/><circle cx="15" cy="11.5" r="2.3" fill="${c.shade}"/><circle cx="-41" cy="-.6" r="1.6" fill="${c.shade}"/><path d="M20 6L27 9.5" stroke="${c.shade}" stroke-width="1.5"/>
<ellipse cy="-15.4" rx="43" ry="2.3" fill="${c.blade}" opacity=".18"/><path class="rotor" d="M-43-15.4H43" stroke="${c.blade}" stroke-width="1.6"/></g></g>`;

  const jet = `<rect class="a vap" x="0" y="${JET_Y + 1}" width="${W}" height="2.2" fill="url(#v)" opacity="0"/><g class="a jet"><path d="M40-1.5L70 0L40 3Z" fill="#ffb13d"/><path d="M40-.8L56 0L40 2Z" fill="#fff"/>
<path d="M-36 1Q-26-3.5-12-4.5L-8-6Q0-9.5 8-5.5L24-5L34-17H41L39-4.5L42-2V2.5L36 4.5H-10Q-26 4-36 1Z" fill="url(#hb)"/><path d="M-11-4.8Q-2-10 6-5.6Z" fill="${c.glass}"/><path d="M-4 1.5L22 8H31L22 1Z" fill="${c.shade}"/><path d="M28 0L41 4.5H45L39-.5Z" fill="${c.shade}"/></g>`;

  const labels = cal.months.map(m => `<text x="${ox + m.x * P + 2.5}" y="${oy - 6}">${m.name}</text>`).join('');
  return svg(W, H, 'A helicopter and a jet bombing my contribution graph', css, `${defs}<g fill="${c.text}" font-size="10">${labels}</g>${base}${under}${debris}${smoke}${shots}${boom}${jet}${heli}`);
}
