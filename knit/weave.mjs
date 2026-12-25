// 经纬。经线竖着，是语言；纬线横着，是工具。两样织在一起，就是一块格子布。
import { smooth, bend, rope, f } from './yarn.mjs';
import { write, writeUp, heading, width } from './type.mjs';
import { silk } from './scarf.mjs';
import { DYE, ink, thick } from './dye.mjs';
const J = DYE.jiang;

export function weave({ W, small, enter, exit, words }) {
  const { warp, weft } = words, hs = small ? 46 : 68, w = thick(small), hx = small ? 2 : 26, low = enter < W / 2 ? 0 : small ? 14 : 28, hy = low + (small ? 46 : 70), step = hs + (small ? 8 : 10), slack = small ? 18 : 24;
  const x0 = small ? 6 : 318, x1 = small ? W - 14 : W - 22, bw = (x1 - x0) / warp.length, y0 = low + (small ? 206 : 58), bh = small ? 24 : 28, yw = y0 + bh * weft.length, y1 = yw + slack, H = Math.round(y1 + (small ? 58 : 52)), t = small ? 3 : 4;
  // 斜纹：每根纬线跨两根经线，下一根错开一格，所以看起来是斜的
  const twill = (id, c) => `<pattern id="${id}" patternUnits="userSpaceOnUse" x="${f(x0, 2)}" y="${y0}" width="${t * 2}" height="${t * 2}"><path fill="${c}" d="M0 0H${t}L0 ${t}ZM${t * 2} 0V${t}L${t} ${t * 2}H0Z"/></pattern>`;
  const seed = (i, k) => Math.abs(Math.sin(i * 12.9 + k * 78.2) * 43758.5) % 1;
  let cloth = '', ends = '', labels = '';
  warp.forEach(([name, c], i) => {
    const x = x0 + i * bw, n = Math.floor(bw / t); cloth += `<path fill="${c}" d="M${f(x, 2)} ${y0}h${f(bw + .3, 2)}V${f(y1)}h${f(-bw - .3, 2)}Z"/><path fill="#fff" fill-opacity=".55" d="M${f(x + bw * .5 - t / 2)} ${y0}h${t}V${f(y1)}h${-t}Z"/>`;
    let up = ''; for (let k = 0; k < n; k++) { const q = x + (k + .5) * bw / n, a = 9 + seed(i, k) * 7, b = 8 + seed(k, i + 3) * 9; up += `M${f(q)} ${y0 + 1}q${f(seed(k, i) * 3 - 1.5)} ${f(-a / 2)} ${f(seed(i, k + 9) * 2 - 1)} ${f(-a)}M${f(q)} ${f(y1 - 1)}q${f(seed(k + 2, i) * 3 - 1.5)} ${f(b / 2)} ${f(seed(i, k + 5) * 3 - 1.5)} ${f(b)}`; }
    ends += `<path fill="none" stroke="${c}" stroke-width="${t * .55}" d="${up}"/>`;
    labels += small ? writeUp('px', name, { x: x + bw / 2 + 4, y: y0 - 20, size: 12, fill: ink.quiet }) : write('px', name, { x: x + bw / 2, y: y0 - 22 - (i % 2 ? 0 : 15), size: 12, fill: ink.quiet, anchor: .5 });
  });
  weft.forEach(([name, c], i) => { const y = y0 + i * bh; cloth += `<path fill="url(#t${i})" d="M${f(x0, 2)} ${y}H${f(x1, 2)}v${bh}H${f(x0, 2)}Z"/><path fill="url(#tw)" d="M${f(x0, 2)} ${f(y + bh / 2 - t / 2)}H${f(x1, 2)}v${t}H${f(x0, 2)}Z"/>`; if (!small) labels += write('px', name, { x: x0 - 12, y: Math.round(y + bh / 2 + 4), size: 12, fill: ink.quiet, anchor: 1 }); });
  const relief = `<pattern id="v" patternUnits="userSpaceOnUse" x="${f(x0, 2)}" y="${y0}" width="${t}" height="${t}"><path fill="#000" fill-opacity=".2" d="M${t - .9} 0h.9v${t}h-.9ZM0 ${t - .7}h${t}v.7H0Z"/><path fill="#fff" fill-opacity=".14" d="M.3 0h.8v${t}h-.8Z"/></pattern>`;

  // 线：竖着写「经纬」，两个绞丝旁正好上下接着；写完当两趟纬线织进布里，一针露一针藏
  const h = heading(words.title, { x: hx, y: hy, size: hs, fill: ink.ink, down: step }), [a, b] = h.silk, r = small ? 3 : 4.4, pa = yw + slack * .27, pb = yw + slack * .73;
  const z1 = bend([[enter, -14], [enter, small ? 0 : 2], ...silk(a)], r), e1 = z1.at(-1), z2 = bend([[b.x + b.w * .3, b.y - (small ? 1 : 0)], ...silk(b).slice(1)], r), e2 = z2.at(-1), n = small ? .66 : 1;
  const into = small ? [[e2[0] + 6, e2[1] + 5], [e2[0] + 2, e2[1] + 15], [e2[0] + 44, e2[1] + 21], [W - 28, e2[1] + 20], [W - 7, e2[1] + 42], [W - 6, pa - 26], [W - 8, pa - 5], [x1, pa], [x1 - 40, pa], [x0 + 40, pa], [x0, pa], [x0 - 4, (pa + pb) / 2], [x0, pb], [x0 + 40, pb], [x1 - 40, pb], [x1, pb], [x1 + 7, pb + 5], [x1 - 4, y1 + 19], [exit + 30, y1 + 21], [exit + 4, y1 + 32], [exit, H - 7], [exit, H + 10]]
    : [[e2[0] + 8, e2[1] + 6], [e2[0] + 6, b.y + b.h + 12], [e2[0] + 60, y1 + 14], [x0 - 60, pa + 9], [x0 - 6, pa], [x0 + 60, pa], [x1 - 60, pa], [x1, pa], [x1 + 14, (pa + pb) / 2], [x1, pb], [x1 - 60, pb], [x0 + 60, pb], [x0 - 4, pb + 1], [x0 - 56, y1 + 18], [exit + 60, y1 + 22], [exit + 9, y1 + 31], [exit, H - 6], [exit, H + 12]];
  const line = [...z1, ...smooth([e1, [e1[0] + 7 * n, e1[1] + 7 * n], [e1[0] - 6 * n, a.y + a.h + 9 * n], z2[0]]).slice(1), ...z2.slice(1), ...smooth([e2, ...into]).slice(1)];
  const over = (q) => q.x < x0 - 2 || q.x > x1 + 2 || q.y < yw || q.y > y1 || Math.floor((q.x - x0) / (bw / 2) + (q.y > (pa + pb) / 2 ? 1 : 0)) % 2 === 0;
  const say = (t, y) => write('fang', t, { x: hx + hs * 1.36, y, size: small ? 15 : 18, fill: ink.ink }); let notes = say(words.lines[0], hy - hs * .12) + say(words.lines[1], hy + step - hs * .12);
  if (small) weft.forEach(([t, c], i) => { const x = 150 + (i === 1 ? 54 : i === 3 ? 97 : 0), y = hy + step - 24 + (i >> 1) * 17; notes += `<path fill="${c}" d="M${x} ${y - 8}h7v7h-7Z"/>` + write('px', t, { x: x + 10, y, size: 12, fill: ink.quiet }); });
  return { name: 'weave', W, H, alt: `${words.title}：${words.lines[0]}有 ${warp.map((q) => q[0]).join('、')}；${words.lines[1]}有 ${weft.map((q) => q[0]).join('、')}。`, svg: `<defs>${weft.map((q, i) => twill('t' + i, q[1])).join('')}${twill('tw', '#fff')}${relief}</defs>${h.svg}${notes}${labels}${ends}${cloth}<path fill="url(#v)" d="M${f(x0, 2)} ${y0}H${f(x1, 2)}V${f(y1)}H${f(x0, 2)}Z"/>${rope(line, { w, dye: J, keep: (q) => q.y < H + w && over(q) })}` };
}
