// 布：一针是个 V，两条腿，中间收、两头尖，上一针的脚尖正好插进下一针的领口。
// 一针只有一笔：捻纹是挖出来的缝，明暗是一条横着重复的渐变。所以整条围巾动起来也不费力。
import { f } from './yarn.mjs';

const LEG = [[0, .07], [.1, .15], [.34, .19], [.62, .19], [.86, .15], [1, .05]];
const rel = (pts) => { let o = '', x = 0, y = 0; for (const [i, [a, b]] of pts.entries()) { const nx = +f(a), ny = +f(b); o += i ? 'l' + `${f(nx - x)} ${f(ny - y)}`.replace(' -', '-') : `M${f(nx)} ${f(ny)}`; x = nx; y = ny; } return o + 'z'; };

export function vee(x, y, w, h) {
  const mid = (t) => [w * (.225 + .175 * t + .03 * Math.sin(t * Math.PI)), h * (-.1 + 1.2 * t)], both = (p) => rel(p.map(([a, b]) => [x + a, b + y])) + rel(p.map(([a, b]) => [x + w - a, b + y]));
  const leg = [...LEG.map(([t, r]) => { const [a, b] = mid(t); return [a - r * w, b + r * w * .3]; }), ...LEG.toReversed().map(([t, r]) => { const [a, b] = mid(t); return [a + r * w, b - r * w * .3]; })];
  return both(w < 8 ? leg.filter((_, i) => ![1, 4, 7, 10].includes(i)) : leg) + (w < 8 ? [] : [.25, .5, .75]).map((t) => { const [a, b] = mid(t), u = w * .13, v = h * .11, k = w * .022; return both([[a - u, b - v], [a + u, b + v * .6 - k], [a + u, b + v * .6 + k]]); }).join('');
}

// 光：每条腿左边亮、右边暗。x 要对齐布的左边
export const light = (id, w, [c, d, l], x) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" spreadMethod="repeat" x1="${f(x, 2)}" x2="${f(x + w / 2, 2)}" y1="0" y2="0">${[[0, d, .2], [.2, l, .5], [.42, c, 1], [.72, c, 1], [1, d, .42]].map(([o, k, a]) => `<stop offset="${o}" stop-color="${blend(c, k, a)}"/>`).join('')}</linearGradient>`;
const blend = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

// 剪一块底：从 (x, y) 起，n 针宽、m 行高，上下是锯齿边
export function patch(x, y, n, m, w, h, q = 0) {
  const a = h * .36, z = -h * .1; let up = '', back = '';
  for (let i = 0; i < n; i++) { const l = i ? 0 : q, r = i === n - 1 ? q : 0; up += `l${f(w / 2 - l, 2)} ${f(a, 2)}l${f(w / 2 - r, 2)} ${f(-a, 2)}`; back += `l${f(-(w / 2 - l), 2)} ${f(a, 2)}l${f(-(w / 2 - r), 2)} ${f(-a, 2)}`; }
  return `M${f(x + q, 2)} ${f(y + z + q, 2)}${up}v${f(h * m - q * 2, 2)}${back}z`.replace(/ -/g, '-');
}

// 一堆同色的针
export const sew = (cells, w, h, fill, more = '') => `<path fill="${fill}" fill-rule="evenodd"${more} d="${cells.map(([x, y]) => vee(x, y, w, h)).join('')}"/>`;

// 一张织图（每行一串颜色字母）→ 布，自带底色和光
export function knit(rows, { x, y, w, h, dye, ground, id }) {
  const by = {}; rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== ' ') (by[c] ||= []).push([x + i * w, y + j * h]); }));
  return `<defs>${Object.keys(by).map((c) => light(id + c, w, dye[c], x)).join('')}</defs><path fill="${ground}" d="${patch(x, y, rows[0].length, rows.length, w, h, -.4)}"/>` + Object.entries(by).map(([c, cells]) => sew(cells, w, h, `url(#${id}${c})`)).join('');
}
