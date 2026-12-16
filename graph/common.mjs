export const COLS_PITCH = 16, TILE = 11;

export function parseCalendar(json) {
  const cal = json.data.user.contributionsCollection.contributionCalendar;
  const cells = [], months = [];
  let last = -1;
  cal.weeks.forEach((w, x) => {
    for (const d of w.contributionDays)
      cells.push({ x, y: d.weekday, n: d.contributionCount, l: level(d.contributionCount), date: d.date });
    const m = +w.contributionDays[0].date.slice(5, 7) - 1;
    if (m !== last) months.push({ x, name: 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m] });
    last = m;
  });
  if (months[1] && months[1].x - months[0].x < 3) months.shift();
  if (months.at(-1).x > cal.weeks.length - 2) months.pop();
  return { cells, months, cols: cal.weeks.length, total: cal.totalContributions };
}

// Log scale: GitHub's own quartiles flatten everything once a few days have 50+ commits.
export const level = n => n === 0 ? 0 : n < 2 ? 1 : n < 4 ? 2 : n < 9 ? 3 : n < 21 ? 4 : 5;

export function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const f = (v, d = 2) => String(+v.toFixed(d));
export const FONT = `-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif`;

export function svg(w, h, title, css, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}">
<title>${title}</title>
<style>text{font-family:${FONT}}${css}
@media (prefers-reduced-motion:reduce){*{animation-play-state:paused!important}}</style>
${body}
</svg>`;
}
