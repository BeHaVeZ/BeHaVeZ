// Both are drawn nose right at 4x, the helicopter's rotor mast at x = 0; the jet is mirrored because it flies left.
const p = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const l = (d, stroke, w, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const o = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const rotor = (c, y, r = 172, w = 6) => `<ellipse cy="${y}" rx="${r}" ry="8" fill="${c.blade}" opacity=".16"/><path class="rotor" d="M${-r} ${y}H${r}" stroke="${c.blade}" stroke-width="${w}" stroke-linecap="round"/>`;
const heli = s => `<g transform="scale(.25)">${s}</g>`;
const jet = s => `<g transform="scale(-.25 .25)">${s}</g>`;
const flame = (x, y, len, h) => p(`M${x} ${y - h}L${x - len} ${y}L${x} ${y + h}Z`, '#ffb13d') + p(`M${x} ${y - h * .55}L${x - len * .5} ${y}L${x} ${y + h * .55}Z`, '#fff');

export const stealth = c => heli(
    p('M-214-70H-160L-168-60H-206Z', c.shade) + p('M-196-62H-178L-164-28H-206Z', c.body) +
    p('M124 4L96-8L72-26L44-40L-40-40L-150-30L-176-42H-206L-222-20L-206 4H-176L-150-12Z', c.lite) +
    p('M124 4L-150-12L-176 4L-60 10L-20 22L60 23L104 16Z', c.shade) + p('M124 4L40-10L-40-12L-60 10L-20 22L60 23L104 16Z', c.body) + p('M124 4L60 2L-20 22L60 23L104 16Z', c.shade) +
    p('M44-40L-40-40L-60-26L-40-12L40-10Z', c.body) +
    o(-192, -19, 20, c.dark) + `<g transform="translate(-192 -19)"><g class="tail"><path d="M0-18V18M-18 0H18M-13-13L13 13M13-13L-13 13" stroke="${c.blade}" stroke-width="3.500"/></g>${o(0, 0, 5, c.shade)}</g>` +
    p('M40-37L70-24L94-7L58-9L34-22Z', c.glass) + l('M46-33L68-23L82-13', '#fff', 2.500, 'opacity=".6"') + l('M66-25L60-9', c.lite, 2) +
    p('M-34-40L-10-56L12-56L34-40Z', c.shade) + p('M-34-40L-10-56L0-40Z', c.lite) + p('M-4-66H4V-54H-4Z', c.shade) +
    p('M-20-4L30-2L22 10L-14 10Z', c.dark) + p('M-14 10H28L22 15H-10Z', c.lite) + p('M92 17L104 16L102 22H94Z', c.dark) + l('M100 20L122 22', c.dark, 3.500) + rotor(c, -64, 168, 6));

export const warthog = c => jet(
    p('M-108-14L-118-68Q-122-74-130-72L-150-66L-156-10Z', c.shade) + p('M-104-12L-114-62Q-116-68-124-67L-142-62L-150-8Z', 'url(#hb)') +
    flame(-96, -37, 30, 6) +
    l('M140 8H166', c.dark, 6) + p('M150 4Q148-12 122-17L106-19Q94-44 68-42Q46-39 36-23L-128-13L-154-5L-130 9L-40 19H112Q142 17 150 4Z', 'url(#hb)') +
    p('M101-20Q90-39 68-37Q52-35 44-23Z', c.glass) + l('M92-27Q84-35 70-34', '#fff', 2.500, 'opacity=".65"') + l('M72-38V-22', c.body, 2.500) +
    p('M-12-54Q-18-58-30-58H-70L-96-47V-29L-70-20H-30Q-18-20-12-24Z', 'url(#hb)') + p('M-12-54Q-5-39-12-24L-20-25Q-14-39-20-55Z', c.lite) + p('M-96-47L-102-44V-32L-96-29Z', c.dark) + p('M-60-20H-34L-30-12H-66Z', c.shade) +
    p('M44 8L38 18H-34L-40 8Z', c.shade) + l('M44 8H-40', c.lite, 2.500, 'opacity=".6"') + [26, -2, -30].map(x => `<path d="M${x + 16} 27Q${x + 8} 22 ${x - 6} 22L${x - 16} 19V35L${x - 6} 32Q${x + 8} 32 ${x + 16} 27Z" fill="${c.dark}"/>`).join('') + l('M120-15V16', c.shade, 1.500));
