// 成绩。绩，把麻一根根接起来捻成线。六块小样晾在同一根线上，来回两趟。
import { smooth, bend, rope, f } from './yarn.mjs';
import { knit } from './cloth.mjs';
import { write, heading, width, wrap } from './type.mjs';
import { silk } from './scarf.mjs';
import { chart, KEY } from './charts.mjs';
import { DYE, thick } from './dye.mjs';

const J = DYE.jiang, LY = (small) => small ? 12 : 17;

export function title({ W, small, ink, enter, words }) {
  const w = thick(small), [H, hs, hy] = small ? [74, 46, 48] : [100, 68, 68], h = heading(words.title, { x: small ? 2 : 26, y: hy, size: hs, fill: ink.ink }), b = h.silk[0], zig = bend([[enter, -14], [enter, 0], ...silk(b)], small ? 3 : 4.4), e = zig.at(-1), out = small ? 5 : 9;
  const line = [...zig, ...smooth([e, [e[0] + 6, e[1] + 6], [e[0], hy + (small ? 12 : 16)], [b.x - hs * .3, hy + (small ? 13 : 17)], [out + 12, hy + (small ? 13 : 18)], [out, H - 2], [out, H + 12]]).slice(1)];
  return { name: 'works', W, H, alt: words.title, svg: `${h.svg}${write('fang', small ? words.short : words.line, { x: h.end + (small ? 10 : 22), y: hy - (small ? 4 : 6), size: small ? 17 : 22, fill: ink.ink })}${rope(line, { w, dye: J, keep: (q) => q.y < H + w })}` };
}

// 一块小样。i 是第几块，n 是一共几块；线一行向右、一行向左
export function card(it, i, n, { small, ink, repo }) {
  const w = thick(small), [W, H] = small ? [103, 136] : [282, 146], row = Math.floor(i / 3), col = i % 3, right = row % 2 === 0, y = LY(small), m = small ? 5 : 9, wave = (x) => y + (small ? 1.6 : 2.6) * (1 - Math.cos(x / W * 6.2832));
  const along = Array.from({ length: 13 }, (_, k) => [W * k / 12, wave(W * k / 12)]), bendIn = [[m, -12], [m, 0], [m + 1, y * .5], [m + y * .7, y - 1]], bendOut = [[W - m - y * .9, y + 1], [W - m - 1, y + y * .8], [W - m, y * 3], [W - m, H + 12]];
  const start = right ? col === 0 : col === 2, end = right ? col === 2 : col === 0, flip = (p) => p.map(([a, b]) => [W - a, b]); let pts = right ? along : flip(along);
  if (start || end) { let p = along.map((q) => [...q]); if (start) p = [...bendIn, ...p.filter((q) => q[0] > m + y * 1.6)]; if (end) p = [...p.filter((q) => q[0] < W - m - y * 1.7), ...bendOut]; pts = right ? p : flip(p); }
  const line = rope(smooth([...(start ? [] : [[right ? -8 : W + 8, y]]), ...pts, ...(end ? [] : [[right ? W + 8 : -8, y]])]), { w, dye: J, keep: (q) => q.x > -w && q.x < W + w && q.y > -w && q.y < H + w });
  const [sw, sh] = small ? [4.7, 4.1] : [5.6, 4.9], pw = sw * 17, px = small ? (W - pw) / 2 : 14, py = y + (small ? 5 : 8), tilt = [-1.4, 1, -.8, 1.3, -1.1, .9][i % 6], art = chart(it.art), base = KEY[art[14][0]];
  const peg = (x) => `<path fill="${DYE.ti[1]}" d="M${f(x - 3.2)} ${f(wave(x) - 7)}h6.400l-.8 17h-4.800Z"/><path fill="${DYE.ti[0]}" d="M${f(x - 2.2)} ${f(wave(x) - 6)}h4.400l-.6 15h-3.200Z"/><path fill="${DYE.ti[1]}" d="M${f(x - 2.6)} ${f(wave(x) - .6)}h5.200v1.400h-5.200Z"/>`;
  const cloth = `<g transform="rotate(${tilt} ${f(px + pw / 2)} ${f(py)})">${knit(art, { x: px, y: py, w: sw, h: sh, dye: KEY, ground: base[1], id: 'c' })}</g>`;
  const stars = repo?.stars ? '★' + repo.stars : '', meta = [stars, repo?.language].filter(Boolean).join(' · ');
  let text; if (small) { const ty = py + sh * 15 + 22; text = write('fang', it.name, { x: W / 2, y: ty, size: 15, fill: ink.ink, anchor: .5 }) + (stars ? write('px', stars, { x: W / 2, y: ty + 17, size: 12, fill: ink.star, anchor: .5 }) : ''); }
  else {
    const tx = px + pw + 14, lines = wrap('px', it.line, 12, W - tx - 18); text = write('fang', it.name, { x: tx, y: py + 24, size: 22, fill: ink.ink }) + lines.map((l, k) => write('px', l, { x: tx, y: py + 45 + k * 17, size: 12, fill: ink.quiet })).join('');
    if (stars) text += write('px', stars, { x: tx, y: py + 49 + lines.length * 17, size: 12, fill: ink.star }); if (repo?.language) text += write('px', (stars ? '· ' : '') + repo.language, { x: tx + (stars ? Math.ceil(width('px', stars + ' ', 12)) : 0), y: py + 49 + lines.length * 17, size: 12, fill: ink.quiet });
  }
  return { name: 'work-' + (i + 1), W, H, alt: `${it.name}：${it.line}${meta ? `（${meta}）` : ''}`, svg: `${line}${cloth}${peg(px + (small ? 7 : 8))}${peg(px + pw - (small ? 7 : 8))}${text}` };
}

// 最后不满一行，就只剩一截线
export const spare = (i, n, c) => { const s = card({ name: '', line: '', art: 'sheep' }, i, n, c); return { ...s, alt: '', svg: s.svg.slice(0, s.svg.indexOf('<g transform')) }; };
