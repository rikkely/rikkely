// 名字。线从左边的头像里牵出来，一笔写成 rikkely，写完剩一截垂着。
import { smooth, rope, measure, trace, f } from './yarn.mjs';
import { write } from './type.mjs';
import { DYE, thick } from './dye.mjs';

// y 向上，基线是 0，x 字高 60
const NAME = [[4, 3], [17, 20], [27, 48], [33, 67], [41, 61], [52, 58], [61, 57], [62, 44], [58, 22], [62, 6], [74, 1], [88, 12],
  [100, 36], [108, 58], [113, 60], [112, 46], [108, 22], [113, 5], [125, 1], [139, 12],
  [154, 42], [169, 88], [176, 118], [173, 136], [163, 138], [155, 122], [152, 90], [151, 40], [151, 8], [155, 0], [160, 9], [167, 40], [182, 59], [196, 57], [196, 43], [182, 33], [168, 31], [179, 24], [191, 6], [205, 0], [220, 12],
  [235, 42], [250, 88], [257, 118], [254, 136], [244, 138], [236, 122], [233, 90], [232, 40], [232, 8], [236, 0], [241, 9], [248, 40], [263, 59], [277, 57], [277, 43], [263, 33], [249, 31], [260, 24], [272, 6], [286, 0], [301, 10],
  [320, 26], [333, 45], [330, 60], [317, 61], [307, 44], [307, 20], [317, 4], [333, 0], [349, 12],
  [364, 42], [379, 88], [386, 118], [383, 136], [373, 138], [365, 122], [362, 90], [361, 42], [364, 12], [377, 0], [392, 12],
  [403, 38], [410, 58], [415, 60], [414, 46], [411, 22], [418, 4], [431, 1], [444, 14], [453, 42], [458, 59], [461, 55], [459, 24], [455, -14]];

export function hero({ W, small, ink, exit, words }) {
  const [H, k, X, Y, w] = small ? [150, .556, 32, 92, 6] : [276, 1.36, 140, 202, 11], slant = .17;
  const name = NAME.map(([x, y]) => [X + (x + y * slant) * k, Y - y * k]);
  // 头像在这一页的左边，线就从那边牵过来
  const from = small ? [[-12, 68], [2, 72], [14, 83], [25, 91]] : [[-26, 134], [8, 142], [44, 166], [84, 191], [116, 201]];
  const tail = small ? [[exit + 5, Y + 26], [exit, H - 5], [exit, H + 12]] : [[exit + 9, Y + 38], [exit, H - 6], [exit, H + 14]];
  const pts = smooth([...from, ...name, ...tail]), len = measure(pts).len, dot = [X + (113 + 92 * slant) * k, Y - 92 * k], r = small ? 3.6 : 7.2, T = 4.6;
  const petal = (n, R, q, c, s) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832 - 1.57; return `<circle cx="${f(Math.cos(a) * R)}" cy="${f(Math.sin(a) * R)}" r="${f(q)}" fill="${c}" stroke="${s}" stroke-width="${small ? .7 : 1.1}"/>`; }).join('');
  const [say, sx, sy, fs] = small ? [words.dont, exit - 8, H - 12, 20] : [words.dont, exit + 24, H - 22, 27];
  return { W, H, alt: words.alt, svg: `<style>
.pen{animation:pen ${T}s cubic-bezier(.35,.05,.3,1) both}.late{animation:late .7s ${T - .3}s both}.pop{transform-box:fill-box;transform-origin:center;animation:pop .6s ${T * .62}s cubic-bezier(.3,1.7,.5,1) both}
@keyframes pen{from{stroke-dashoffset:${f(len + 30)}}to{stroke-dashoffset:0}}@keyframes late{from{opacity:0}}@keyframes pop{from{transform:scale(0) rotate(-120deg)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><path class="pen" d="${trace(pts.filter((_, i) => i % 3 === 0 || i === pts.length - 1))}" fill="none" stroke="#fff" stroke-width="${w * 1.7}" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${f(len + 30)}"/></mask>
<g mask="url(#m)">${rope(pts, { w: (d, len) => { const t = Math.max(0, Math.min(1, (len - d - (small ? 14 : 18)) / (small ? 60 : 110))); return thick(small) + (w - thick(small)) * t; }, dye: DYE.jiang })}</g>
<g transform="translate(${f(dot[0])} ${f(dot[1])})"><g class="pop">${petal(5, r, r * .82, DYE.su[0], DYE.su[1])}<circle r="${f(r * .72)}" fill="${DYE.ti[0]}" stroke="${DYE.ti[1]}" stroke-width="${small ? .6 : 1}"/></g></g>
<g class="late">${write('fang', say, { x: sx, y: sy, size: fs, fill: ink.ink, anchor: small ? 1 : 0 })}${write('fang', small ? words.hello[0] : words.hello.join(''), small ? { x: 2, y: H - 13, size: 15, fill: ink.quiet } : { x: 140, y: H - 18, size: 20, fill: ink.quiet })}</g>` };
}
