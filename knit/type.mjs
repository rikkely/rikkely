// 字：图片里带不了字体，所以每个字都描成轮廓。
// 用过的字存在 glyphs.json；写了新字，就去「线头」的仓库里把字体借来，描好再存进去。

import { readFileSync, writeFileSync } from 'node:fs';
import { f } from './yarn.mjs';

const BANK = new URL('./glyphs.json', import.meta.url), FONTS = 'https://raw.githubusercontent.com/rikkely/loose-thread/main/fonts/';
const FACES = { fang: 'ZhuqueFangsong-Regular.ttf', px: 'fusion-pixel-12px-proportional-zh_hans.ttf' };
const bank = JSON.parse(readFileSync(BANK, 'utf8')), missing = new Map();

// 直接读 TrueType 的表
export class Font {
  constructor(b) {
    const t = {}; for (let i = 0, n = b.readUInt16BE(4); i < n; i++) { const o = 12 + i * 16, at = b.readUInt32BE(o + 8); t[b.toString('latin1', o, o + 4)] = b.subarray(at, at + b.readUInt32BE(o + 12)); }
    this.t = t; this.em = t.head.readUInt16BE(18); this.wide = t.hhea.readUInt16BE(34); this.map = new Map();
    const c = t.cmap; let best = 0, at = 0;
    for (let i = 0, n = c.readUInt16BE(2); i < n; i++) { const o = c.readUInt32BE(8 + i * 8), k = c.readUInt16BE(o), r = k === 12 ? 2 : k === 4 ? 1 : 0; if (r > best) { best = r; at = o; } }
    if (best === 2) for (let g = 0, n = c.readUInt32BE(at + 12); g < n; g++) { const o = at + 16 + g * 12, a = c.readUInt32BE(o), z = c.readUInt32BE(o + 4), id = c.readUInt32BE(o + 8); for (let u = a; u <= z; u++) this.map.set(u, id + u - a); }
    else {
      const n = c.readUInt16BE(at + 6) / 2, E = at + 14, S = E + n * 2 + 2, D = S + n * 2, R = D + n * 2;
      for (let i = 0; i < n; i++) for (let u = c.readUInt16BE(S + i * 2), e = c.readUInt16BE(E + i * 2), d = c.readUInt16BE(D + i * 2), r = c.readUInt16BE(R + i * 2), s = u; u <= e && u < 0xffff; u++) {
        const id = r ? c.readUInt16BE(R + i * 2 + r + (u - s) * 2) : u; if (id) this.map.set(u, id + d & 0xffff);
      }
    }
  }
  at(i) { const { head, loca } = this.t; return head.readInt16BE(50) ? loca.readUInt32BE(i * 4) : loca.readUInt16BE(i * 2) * 2; }
  advance(id) { return this.t.hmtx.readUInt16BE(Math.min(id, this.wide - 1) * 4); }
  outline(id) {
    const g = this.t.glyf.subarray(this.at(id), this.at(id + 1)); if (g.length < 10) return [];
    const n = g.readInt16BE(0); let p = 10;
    if (n < 0) {
      const out = []; let k;
      do {
        k = g.readUInt16BE(p); const sub = g.readUInt16BE(p + 2); p += 4;
        const [dx, dy] = k & 1 ? [g.readInt16BE(p), g.readInt16BE(p + 2)] : [g.readInt8(p), g.readInt8(p + 1)]; p += k & 1 ? 4 : 2; p += k & 8 ? 2 : k & 64 ? 4 : k & 128 ? 8 : 0;
        for (const c of this.outline(sub)) out.push(c.map(([x, y, on]) => [x + dx, y + dy, on]));
      } while (k & 32);
      return out;
    }
    const ends = Array.from({ length: n }, (_, i) => g.readUInt16BE(10 + i * 2)), all = ends.at(-1) + 1, fl = []; p += n * 2; p += 2 + g.readUInt16BE(p);
    while (fl.length < all) { const k = g[p++]; fl.push(k); if (k & 8) for (let r = g[p++]; r--;) fl.push(k); }
    const axis = (short, same) => { let v = 0; return fl.map((k) => { if (k & short) v += k & same ? g[p++] : -g[p++]; else if (!(k & same)) { v += g.readInt16BE(p); p += 2; } return v; }); };
    const xs = axis(2, 16), ys = axis(4, 32); let s = 0;
    return ends.map((e) => { const c = []; for (; s <= e; s++) c.push([xs[s], ys[s], fl[s] & 1]); return c; });
  }
}

// 轮廓 → 路径。TrueType 用二次曲线，相邻两个线外点中间藏着一个线上点
function draw(contours, x, y, k, d) {
  const X = (v) => f(x + v * k, d), Y = (v) => f(y - v * k, d); let out = '';
  for (const c of contours) {
    const pts = []; for (let i = 0; i < c.length; i += 3) pts.push([c[i], c[i + 1], c[i + 2]]);
    const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1]; let i0 = pts.findIndex((p) => p[2]), start = i0 < 0 ? mid(pts[0], pts[1]) : pts[i0]; if (i0 < 0) i0 = 0;
    out += `M${X(start[0])} ${Y(start[1])}`;
    for (let i = 1; i <= n; i++) {
      const a = pts[(i0 + i) % n]; if (a[2]) { if (i < n) out += `L${X(a[0])} ${Y(a[1])}`; continue; }
      const b = pts[(i0 + i + 1) % n], e = i === n ? start : b[2] ? b : mid(a, b); out += `Q${X(a[0])} ${Y(a[1])} ${X(e[0])} ${Y(e[1])}`; if (b[2]) i++;
    }
    out += 'Z';
  }
  return out;
}

const get = (face, ch) => {
  const g = bank[face].g[ch]; if (g) return g;
  if (!missing.has(face)) missing.set(face, new Set()); missing.get(face).add(ch); return [bank[face].em, []];
};
export const width = (face, str, size, track = 0) => [...str].reduce((w, ch) => w + get(face, ch)[0] * size / bank[face].em + track, -track);

// 颜色给 #rrggbb 就写死，给一个字母就是样式里的那一类（见 dye.mjs）
const tint = (c) => c[0] === '#' ? `fill="${c}"` : `class="${c}"`;

// 写一行字。y 是基线
export function write(face, str, { x = 0, y = 0, size = 12, fill, anchor = 0, track = 0 }) {
  const k = size / bank[face].em, d = face === 'px' ? 0 : size < 24 ? 2 : 1; let at = x - width(face, str, size, track) * anchor, out = '';
  if (face === 'px') at = Math.round(at);
  for (const ch of str) { const [adv, cs] = get(face, ch); out += draw(cs, at, y, k, d); at += adv * k + track; }
  return `<path ${tint(fill)} d="${out}"/>`;
}

// 竖着写：西文整个转过去，和经线一个方向
export const writeUp = (face, str, { x, y, ...o }) => `<g transform="translate(${f(x)} ${f(y)})rotate(-90)">${write(face, str, { ...o })}</g>`;

// 折行：中文随处可断，西文按词，标点不放行首
export function wrap(face, str, size, room) {
  const words = str.match(/[\x21-\x7e]+|\s|[^\x21-\x7e\s]/g) || [], lines = ['']; 
  for (const w of words) {
    const next = lines.at(-1) + w;
    if (width(face, next.trimEnd(), size) <= room || !lines.at(-1) || /^[，。、：；！？）」』]$/.test(w)) lines[lines.length - 1] = next; else lines.push(w.trimStart());
  }
  return lines.map((l) => l.trim());
}

// 标题的字拆成两半：绞丝旁由线来写，剩下的才是墨
export function heading(str, { x, y, size, fill, down = 0 }) {
  const k = size / bank.song.em, silk = []; let at = x, out = '';
  for (const ch of str) { const [adv, cs, box] = bank.song.g[ch]; if (box) at += size * .17; out += draw(cs, at, y, k, 1); if (box) silk.push({ x: at - size * .13, y: y - box[3] * k, w: size * .49, h: (box[3] - box[1]) * k }); if (down) { y += down; at = x; } else at += adv * k; }
  return { svg: `<path ${tint(fill)} d="${out}"/>`, silk, end: at };
}

// 缺字的时候补描。返回 true 就该重画一遍
export async function borrow() {
  if (!missing.size) return false;
  for (const [face, set] of missing) {
    const r = await fetch(FONTS + FACES[face]); if (!r.ok) throw new Error(`借不到字体 ${FACES[face]}：${r.status}`);
    const font = new Font(Buffer.from(await r.arrayBuffer())); bank[face].em = font.em;
    for (const ch of set) { const id = font.map.get(ch.codePointAt(0)); if (id == null) throw new Error(`字体里没有「${ch}」`); bank[face].g[ch] = [font.advance(id), font.outline(id).map((c) => c.flat())]; }
    console.log(`  描了 ${set.size} 个新字（${face}）`);
  }
  missing.clear(); save(); return true;
}
const save = () => { for (const k in bank) bank[k].g = Object.fromEntries(Object.entries(bank[k].g).sort(([a], [b]) => a < b ? -1 : 1)); writeFileSync(BANK, JSON.stringify(bank).replace(/("(?:[^"\\]|\\.)":\[\d)/g, '\n$1') + '\n'); };
