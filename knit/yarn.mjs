// 线：这一页只有一根线，这里管它怎么弯、怎么捻。

export const f = (n, d = 1) => String(+n.toFixed(d)).replace(/^(-?)0\./, '$1.');
const mix = (a, b, t) => a + (b - a) * t;

// 平滑地穿过每一个点（向心 Catmull–Rom）
export function smooth(pts, step = 1.4) {
  const P = [pts[0].map((v, i) => 2 * v - pts[1][i]), ...pts, pts.at(-1).map((v, i) => 2 * v - pts.at(-2)[i])], out = [];
  for (let i = 1; i < P.length - 2; i++) {
    const [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]], gap = (p, q) => Math.max(1e-4, Math.hypot(q[0] - p[0], q[1] - p[1]) ** .5);
    const t1 = gap(a, b), t2 = t1 + gap(b, c), t3 = t2 + gap(c, d), n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < n; k++) {
      const t = mix(t1, t2, k / n), at = (p, q, x, y) => [0, 1].map((j) => ((y - t) * p[j] + (t - x) * q[j]) / (y - x));
      const A = at(a, b, 0, t1), B = at(b, c, t1, t2), C = at(c, d, t2, t3);
      out.push(at(at0(A, B, 0, t2, t), at0(B, C, t1, t3, t), t1, t2));
    }
  }
  return [...out, pts.at(-1)];
}
const at0 = (p, q, x, y, t) => [0, 1].map((j) => ((y - t) * p[j] + (t - x) * q[j]) / (y - x));

// 折线，拐角磨圆
export function bend(pts, r, step = 1.4) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]], u = Math.hypot(a[0] - b[0], a[1] - b[1]), v = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, u / 2, v / 2);
    const p = [mix(b[0], a[0], k / u), mix(b[1], a[1], k / u)], q = [mix(b[0], c[0], k / v), mix(b[1], c[1], k / v)], n = Math.max(3, Math.ceil(k * 1.6 / step));
    for (let s = 0; s <= n; s++) { const t = s / n; out.push([0, 1].map((j) => (1 - t) ** 2 * p[j] + 2 * t * (1 - t) * b[j] + t * t * q[j])); }
  }
  return [...out, pts.at(-1)];
}

// 沿着线走：给一段长度，告诉你在哪、朝哪
export function measure(pts) {
  const p = pts.filter((q, i) => !i || Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) > 1e-3), s = [0];
  for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const len = s.at(-1);
  const at = (d) => {
    d = Math.max(0, Math.min(len, d)); let a = 0, b = s.length - 1;
    while (b - a > 1) { const m = a + b >> 1; if (s[m] <= d) a = m; else b = m; }
    const t = (d - s[a]) / (s[b] - s[a] || 1), dx = p[b][0] - p[a][0], dy = p[b][1] - p[a][1], l = Math.hypot(dx, dy) || 1;
    return { x: mix(p[a][0], p[b][0], t), y: mix(p[a][1], p[b][1], t), tx: dx / l, ty: dy / l };
  };
  return { p, s, len, at };
}

export const trace = (pts, d = 1) => 'M' + pts.map((q) => f(q[0], d) + ' ' + f(q[1], d)).join('L');

// 自己压过自己的地方，后来的在上面：在两次经过之间把线剪成段，按先后画。剪口挑直的地方
function cuts(m) {
  const hits = [], { p, s } = m, side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let i = 0; i < p.length - 1; i++) for (let j = i + 6; j < p.length - 1; j++) {
    const [a, b, c, d] = [p[i], p[i + 1], p[j], p[j + 1]];
    if (Math.abs(a[0] - c[0]) > 6 || Math.abs(a[1] - c[1]) > 6) continue;
    if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) hits.push([s[i], s[j]]);
  }
  const all = hits.flat(), out = [], turn = (d) => { const a = m.at(d - 7), b = m.at(d + 7); return 1 - (a.tx * b.tx + a.ty * b.ty); };
  for (const [a, b] of hits.sort((x, y) => x[1] - y[1])) {
    if (out.some((c) => c > a + 4 && c < b - 4)) continue;
    let best = (a + b) / 2, top = -1e9;
    for (let k = 1; k < 40; k++) { const c = mix(a, b, k / 40), v = Math.min(14, ...all.map((h) => Math.abs(h - c))) - turn(c) * 60; if (v > top) { top = v; best = c; } }
    out.push(best);
  }
  return out.sort((x, y) => x - y);
}

// 捻好的线：底下一道暗的，上面一股一股斜着绕，最上面是光。全是小多边形，画起来比描边省得多。
// w 可以是一个数，也可以是 (离起点多远, 总长) => 粗细；keep 决定哪几截看得见
export function rope(pts, { w = 9, dye, keep = () => true }) {
  const m = measure(pts), wide = typeof w === 'function' ? (d) => w(d, m.len) : () => w, marks = [0, ...cuts(m), m.len];
  const poly = (P) => { let o = '', x = 0, y = 0; for (const [i, e] of P.entries()) { const a = +f(e[0]), b = +f(e[1]); o += i ? 'l' + `${f(a - x)} ${f(b - y)}`.replace(' -', '-') : `M${f(a)} ${f(b)}`; x = a; y = b; } return o + 'z'; };
  let svg = '', d = 0;
  for (let i = 1; i < marks.length; i++) {
    const [a, b] = [marks[i - 1], marks[i]]; let under = '', ply = '', glow = '', L = [], R = [];
    const close = () => { if (L.length > 1) under += poly([...L, ...R.reverse()]); L = []; R = []; };
    for (let e = a; e < b + 2.4; e += 2.4) { const q = m.at(Math.min(e, b)), h = wide(Math.min(e, b)) * .6; if (!keep(q)) { close(); continue; } L.push([q.x - q.ty * h, q.y + q.tx * h]); R.push([q.x + q.ty * h, q.y - q.tx * h]); }
    close();
    while (true) {
      const t = wide(d), pitch = t * .66, c = d + pitch / 2; if (c >= b) break; d += pitch; const q = m.at(c); if (!keep(q)) continue;
      const u = pitch * .56, v = t * .245, l = Math.hypot(u, v), r = t * .27, to = ([x, y]) => [q.x + q.tx * x - q.ty * y, q.y + q.ty * x + q.tx * y];
      const half = [105, 150, 210, 255].map((g) => { const o = g * Math.PI / 180, x = Math.cos(o) * r, y = Math.sin(o) * r; return [-u + (x * u - y * v) / l, -v + (x * v + y * u) / l]; });
      ply += poly([...half, ...half.map(([x, y]) => [-x, -y])].map(to));
      const e = .62, z = t * .085; glow += poly([[-u * e, -v * e], [v / l * z, -u / l * z], [u * e, v * e], [-v / l * z, u / l * z]].map(to).map((p) => [p[0] - .055 * t, p[1] - .083 * t]));
    }
    if (under) svg += `<path fill="${dye[1]}" d="${under}"/><path fill="${dye[0]}" d="${ply}"/><path fill="${dye[2]}" fill-opacity=".8" d="${glow}"/>`;
  }
  return svg;
}
