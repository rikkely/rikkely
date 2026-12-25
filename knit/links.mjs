// 联络。线走到这里，挂两个吊牌，打个结，就没了。
import { smooth, bend, rope, f } from './yarn.mjs';
import { write, heading } from './type.mjs';
import { silk, dot } from './scarf.mjs';
import { DYE, ink, thick } from './dye.mjs';
const J = DYE.jiang;

export function links({ small, enter, words }) {
  const w = thick(small), [W, H, hs, hy, y] = small ? [103, 104, 37, 50, 20] : [282, 128, 68, 72, 26], keep = (q) => q.x > -w && q.x < W + w && q.y < H + w && q.y > -w;
  const seam = small ? [[-11, 26], [-7, 14], [0, 5.5], [13, 2.5], [28, 3]] : [[-78, 34], [-36, 17], [0, 7], [38, 3], [80, 4]];
  const h = heading(words.title, { x: small ? 0 : 26, y: hy, size: hs, fill: ink.ink }), z = bend([[enter, -14], [enter, 0], ...silk(h.silk[0])], small ? 2.6 : 4.4), e = z.at(-1);
  const first = { name: 'links', W, H, alt: words.title, svg: h.svg + rope([...z, ...smooth([e, [e[0] + 6, e[1] + 6], [e[0] + 2, hy + (small ? 12 : 16)], [e[0] + (small ? 12 : 44), hy + (small ? 20 : 25)], ...seam.map(([a, b]) => [W + a, y + b])]).slice(1)], { w, dye: J, keep }) };
  const tag = (it, i, last) => {
    const cx = small ? (last ? 46 : 52) : W * .46, tw = small ? 80 : 178, th = small ? 50 : 72, ty = y + (small ? 12 : 16), c = small ? 7 : 11, q = [-2.2, 1.8][i % 2], ly = y + (small ? 3 : 5), ex = small ? W - 8 : W - 34;
    const pts = [...(i ? [[-14, y + 2], [0, y + 2], [cx * .5, y + (small ? 2.6 : 4)]] : seam.map(([a, b]) => [a, y + b])), [cx, ly], ...(last ? [[ex - (small ? 12 : 26), y + 1], [ex, y + (small ? 10 : 12)], [ex - (small ? 1 : 4), y + (small ? 26 : 34)], [ex + (small ? 2 : 3), y + (small ? 40 : 52)]] : [[W * .8, y + 2], [W, y + 2], [W + 14, y + 2]])], line = smooth(pts), end = line.at(-1);
    const fray = last ? `<path fill="none" stroke="${J[0]}" stroke-width="${small ? 1 : 1.4}" stroke-linecap="round" d="${[-6, -3, 0, 3, 6].map((d) => `M${f(end[0])} ${f(end[1] - 1)}q${f(d * .3)} ${small ? 4 : 6} ${f(d * (small ? .7 : 1))} ${small ? 8 : 12}`).join('')}"/><circle cx="${f(end[0])}" cy="${f(end[1] - (small ? 4 : 5))}" r="${small ? 4.2 : 5.8}" fill="${J[0]}" stroke="${J[1]}" stroke-width="1.300"/><path fill="none" stroke="${J[2]}" stroke-width="1" d="M${f(end[0] - 3)} ${f(end[1] - (small ? 6 : 7))}q3 -2 5 1"/>` : '';
    const card = `<g transform="rotate(${q} ${f(cx)} ${f(ly)})"><path fill="none" stroke="${J[1]}" stroke-width="${small ? 1.4 : 1.8}" d="M${f(cx)} ${f(ly)}q-5 ${f((ty - ly) * .8)} 0 ${f(ty - ly + (small ? 7 : 10))}q5 ${f(-(ty - ly) * .7)} 0 ${f(-(ty - ly + (small ? 7 : 10)))}"/><path fill="${DYE.su[0]}" fill-rule="evenodd" stroke="${DYE.su[1]}" stroke-width="1" d="M${f(cx - tw / 2 + c)} ${ty}h${tw - c * 2}l${c} ${c}v${th - c}h${-tw}v${-(th - c)}Z${dot(cx, ty + (small ? 7 : 10), small ? 2.6 : 3.6)}"/><path fill="none" stroke="${J[0]}" stroke-width="1" stroke-dasharray="4 3" d="M${f(cx - tw / 2 + 4)} ${ty + th - 4}h${tw - 8}"/><circle cx="${f(cx)}" cy="${ty + (small ? 7 : 10)}" r="${small ? 2.6 : 3.6}" fill="none" stroke="${J[0]}" stroke-width="${small ? 1.4 : 2}"/><path fill="none" stroke="${J[1]}" stroke-width="${small ? 1.4 : 1.8}" d="M${f(cx)} ${f(ly)}q-5 ${f((ty - ly) * .8)} 0 ${f(ty - ly + (small ? 7 : 10))}"/>${write('fang', it.name, { x: cx, y: ty + (small ? 28 : 41), size: small ? 16 : 25, fill: '#1f2b55', anchor: .5 })}${write('px', small ? it.short || it.note : it.note, { x: Math.round(cx), y: ty + (small ? 42 : 59), size: 12, fill: '#5a6485', anchor: .5 })}</g>`;
    return { name: 'link-' + (i + 1), W, H, alt: `${it.name}：${it.note}`, svg: rope(line, { w, dye: J, keep }) + fray + card };
  };
  return [first, ...words.list.map((it, i) => tag(it, i, i === words.list.length - 1))];
}
