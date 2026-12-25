// 编年。GitHub 的贡献图是 53 × 7 个格子，一条围巾也是：一天一针。
// 跑出来的那截线头成了精，在前面吃；羊跟在后面，一针一针补回去。

import { smooth, bend, rope, f } from './yarn.mjs';
import { sew, light, patch } from './cloth.mjs';
import { write, heading, width } from './type.mjs';
import { DYE, ink, thick } from './dye.mjs';

export const RAMP = ['gan', 'zi', 'qian', 'hong', 'su'];            // 没写，比平常少，和平常一样，比平常多，忙得多
const EDGE = ['#1a2450', '#0a1029', '#40518c'], GROUND = '#0b112c';

// 绞丝旁：线从上面来，折两折，再提一笔
export const silk = (b) => [[.58, .02], [.08, .36], [.8, .32], [.02, .7], [.88, .65], [.0, 1.04], [1.0, .86]].map(([x, y]) => [b.x + b.w * x, b.y + b.h * y]);

export function year({ W, small, enter, exit, year, words }) {
  const cw = small ? 10.6 : 14, ch = small ? 9.2 : 12, rows = 9, weeks = year.weeks.slice(-53), n = weeks.length, w = small ? 6 : 8, tw = thick(small);
  const hs = small ? 46 : 68, hx = W - hs * 2.17 - (small ? 2 : 12), hy = small ? 52 : 74, cut = small ? 112 : 94, top = cut + (small ? 30 : 36), gap = small ? ch * 5 : 0;
  const X0 = small ? 12 : 54, half = small ? Math.ceil(n / 2) : n;
  const bands = small ? [{ a: 0, b: half, x: X0, y: top }, { a: half, b: n, x: X0, y: top + rows * ch + gap }] : [{ a: 0, b: n, x: X0, y: top }];
  const last = bands.at(-1), bottom = last.y + rows * ch, foot = Math.ceil(bottom + (small ? 14 : 15)), H = foot + (small ? 34 : 40), rx = last.x + (last.b - last.a) * cw;
  const cell = (c, r) => { const b = bands.find((q) => c < q.b); return [b.x + (c - b.a) * cw, b.y + (r + 1) * ch]; };

  // 底下一整块暗的，上面一针一针。有东西的日子单独成一笔，才吃得掉
  let base = '', holes = ''; const eat = [], plain = [], rim = [];
  for (const b of bands) { base += patch(b.x, b.y, b.b - b.a, 9, cw, ch, -.3); for (let c = 0; c < b.b - b.a; c++) rim.push([b.x + c * cw, b.y], [b.x + c * cw, b.y + ch * 8]); }
  weeks.forEach((wk, c) => wk.forEach((d, r) => { const [x, y] = cell(c, r); if (d && !d.level) return plain.push([x, y]); if (!d) base += patch(x, y, 1, 1, cw, ch); else eat.push({ c, r, x: x + cw / 2, y: y + ch / 2, level: d.level }); }));

  // 蛇走的路：从左往右过一年，每个星期里有东西的日子都走到
  const nodes = [], R = Math.min(cw, ch) * .46; let s = 0;
  for (const b of bands) {
    const cols = []; for (let c = b.a; c < b.b; c++) { const rs = eat.filter((e) => e.c === c).map((e) => e.r); if (rs.length) cols.push([c, Math.min(...rs), Math.max(...rs)]); }
    // 每一列先去上头还是先去下头：动态规划，少走冤枉路
    let best = [[0, 3, []]];
    for (const [c, lo, hi] of cols) best = [[lo, hi], [hi, lo]].map(([p, q]) => best.map(([len, r, way]) => [len + Math.abs(r - p) + hi - lo, q, [...way, [c, p], [c, q]]]).sort((x, y) => x[0] - y[0])[0]);
    const way = best.sort((x, y) => x[0] - y[0])[0][2], at = (c, r) => { const [x, y] = cell(c, r); return [x + cw / 2, y + ch / 2]; }, m = small ? 40 : 64;
    const r = way.length ? way[0][1] : 3, pts = [[-m, at(b.a, r)[1]]];
    for (const [c, q] of way) { const [x, y] = at(c, q); if (pts.at(-1)[1] !== y && pts.at(-1)[0] !== x) pts.push([x, pts.at(-1)[1]]); pts.push([x, y]); }
    pts.push([W + m, pts.at(-1)[1]]);
    const uniq = pts.filter((q, i) => !i || q[0] !== pts[i - 1][0] || q[1] !== pts[i - 1][1]), p = uniq.filter((q, i, a) => { if (!i || i === a.length - 1) return true; const [u, v] = [a[i - 1], a[i + 1]]; return (u[0] - q[0]) * (v[1] - q[1]) - (u[1] - q[1]) * (v[0] - q[0]) !== 0 || (u[0] - q[0]) * (v[0] - q[0]) + (u[1] - q[1]) * (v[1] - q[1]) > 0; });
    let ang = 0, [x, y] = p[0]; nodes.push({ s, x, y, a: 0, jump: nodes.length > 0 });
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], [qx, qy] = p[i], L = Math.hypot(qx - px, qy - py), ux = (qx - px) / L, uy = (qy - py) / L, N = p[i + 1], M = N ? Math.hypot(N[0] - qx, N[1] - qy) : 0, k = N ? Math.min(R, L / 2, M / 2) : 0;
      const ex = qx - ux * k, ey = qy - uy * k; s += Math.hypot(ex - x, ey - y); x = ex; y = ey; nodes.push({ s, x, y, a: ang }); if (!k) continue;
      const vx = (N[0] - qx) / M, vy = (N[1] - qy) / M, turn = Math.sign(ux * vy - uy * vx); if (!turn) continue;
      const cx = ex + vx * k, cy = ey + vy * k; for (const t of [.5, 1]) { const o = t * Math.PI / 2; x = cx - vx * k * Math.cos(o) + ux * k * Math.sin(o); y = cy - vy * k * Math.cos(o) + uy * k * Math.sin(o); nodes.push({ s: s + k * o, x, y, a: ang + turn * 90 * t }); }
      s += k * Math.PI / 2; ang += turn * 90;
    }
  }
  const P = s, T = Math.max(15, Math.min(46, P / (small ? 62 : 92))), v = P / T, lag = Math.max(4, Math.min(7, T * .24));
  const near = (e) => { let hit = [1e9, 0]; for (let i = 1; i < nodes.length; i++) { const a = nodes[i - 1], b = nodes[i]; if (b.jump) continue; const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((e.x - a.x) * dx + (e.y - a.y) * dy) / l)), d = Math.hypot(a.x + dx * t - e.x, a.y + dy * t - e.y); if (d < hit[0] - .01) hit = [d, a.s + (b.s - a.s) * t]; } return hit[1]; };
  let food = '';
  for (const e of eat) {
    const x = e.x - cw / 2, y = e.y - ch / 2;
    holes += `M${f(x + 1)} ${f(y + ch * .34)}q${f(cw * .25)} ${f(-ch * .16)} ${f(cw * .5 - 1)} 0t${f(cw * .5 - 1)} 0M${f(x + 1)} ${f(y + ch * .86)}q${f(cw * .25)} ${f(ch * .16)} ${f(cw * .5 - 1)} 0t${f(cw * .5 - 1)} 0`;
    food += sew([[x, y]], cw, ch, `url(#y${e.level})`, ` class="f" style="animation-delay:${f(near(e) / v, 2)}s"`);
  }

  // 走路的关键帧
  const pc = (q) => f(q / P * 100, 3) + '%', run = nodes.map((q) => `${pc(q.s + (q.jump ? .02 : 0))}{transform:translate(${f(q.x)}px,${f(q.y)}px) rotate(${f(q.a)}deg)}`).join('');
  const seek = (d) => { let i = 1; while (i < nodes.length - 1 && (nodes[i].s < d || nodes[i].jump)) i++; const a = nodes[i - 1], b = nodes[i], t = Math.max(0, Math.min(1, (d - a.s) / (b.s - a.s || 1))); return [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.a + (b.a - a.a) * t]; };
  const starts = [...nodes.filter((q) => q.jump).map((q) => q.s), P]; let walk = '', from = 0;
  starts.forEach((end, i) => {
    const m = 26, pad = v * .5; for (let k = 0; k <= m; k++) { const d = from + (end - from) * k / m; let x = 0; for (let j = -4; j <= 4; j++) x += seek(Math.max(from + .1, Math.min(end - .1, d + pad * j / 4)))[0] / 9; if (!k) x = -60; if (k === m) x = W + 60; walk += `${pc(d + (!k && i ? .02 : 0))}{transform:translate(${f(x)}px,${f(bands[i].y + 1)}px)}`; }
    from = end;
  });

  // 线头：一股一股，全都沿着同一条路走，只差一点时间
  const pitch = w * .66, K = small ? 16 : 19, pose = Math.min(P * .36, starts[0] * .62), J = DYE.jiang;
  const seg = (k, body) => { const [x, y, a] = seek(pose - k * pitch); return `<g class="r" transform="translate(${f(x)} ${f(y)})rotate(${f(a)})" style="animation-delay:${f(k * pitch / v, 3)}s">${body}</g>`; };
  const thin = (k) => k > K - 4 ? 1 - (k - K + 4) * .17 : 1; let under = '', plies = '';
  for (let k = K - 1; k > 0; k--) {
    const q = thin(k), a = pitch * .74, b = w * .62 * q, u = pitch * .56, z = w * .245 * q, r = w * .27 * q, l = Math.hypot(u, z), ring = [105, 150, 210, 255].map((g) => { const o = g * Math.PI / 180, c = Math.cos(o) * r, e = Math.sin(o) * r; return [-u + (c * u - e * z) / l, -z + (c * z + e * u) / l]; });
    under += seg(k, `<path fill="${J[1]}" d="M${f(-a)} ${f(-b)}H${f(a)}V${f(b)}H${f(-a)}Z"/>`);
    plies += seg(k, `<path fill="${J[0]}" d="M${[...ring, ...ring.map(([x, y]) => [-x, -y])].map((c) => f(c[0]) + ' ' + f(c[1])).join('L')}Z"/><path fill="${J[2]}" fill-opacity=".85" d="M${f(-pitch * .36)} ${f(-w * .24 * q)}L${f(pitch * .34)} ${f(w * .03 * q)}l-.3 .9L${f(-pitch * .4)} ${f(-w * .1 * q)}Z"/>`);
  }
  const head = seg(0, `<path class="lick" fill="none" stroke="${J[0]}" stroke-width="${f(w * .15)}" stroke-linecap="round" d="M${f(w * .8)} 0H${f(w * 1.25)}L${f(w * 1.8)} ${f(-w * .3)}M${f(w * 1.25)} 0L${f(w * 1.8)} ${f(w * .3)}"/><path d="M${f(-w * .75)} ${f(-w * .55)}C${f(w * .1)} ${f(-w * .98)} ${f(w * 1.15)} ${f(-w * .75)} ${f(w * 1.15)} 0S${f(w * .1)} ${f(w * .98)} ${f(-w * .75)} ${f(w * .55)}Z" fill="${J[0]}" stroke="${J[1]}" stroke-width="${f(w * .14)}"/>`
    + `<path fill="#fff" d="${[-1, 1].map((q) => dot(w * .34, q * w * .35, w * .29)).join('')}"/><path fill="#0d1431" d="${[-1, 1].map((q) => dot(w * .44, q * w * .33, w * .15)).join('')}"/>`);

  // 羊
  const leg = (x, c) => `<path class="${c}" d="M${x - 1.5} -8h3V-.500a1 1 0 0 1 -1 1h-1a1 1 0 0 1 -1 -1Z" fill="${DYE.gan[0]}"/>`, G = DYE.gan, B = DYE.hong;
  const sheep = `<g class="w" transform="translate(${f(seek(pose - lag * v * .6)[0])} ${f(bands[0].y + 1)})" style="animation-delay:${f(lag, 2)}s"><g transform="scale(${small ? .76 : 1.05})">${leg(-9, 'l1')}${leg(-4, 'l2')}${leg(4, 'l1')}${leg(9, 'l2')}<g class="bob"><path d="M-15 -11a6 6 0 0 1 1 -9a6.500 6.500 0 0 1 9 -5a7 7 0 0 1 11 0a6.500 6.500 0 0 1 8 5a6 6 0 0 1 1 9a6 6 0 0 1 -8 5a7 7 0 0 1 -13 0a6 6 0 0 1 -9 -5Z" fill="${B[0]}" stroke="${B[1]}" stroke-width="1.200"/><path d="M-9 -17q2.500 -3 5 0M-3 -11q2.500 -3 5 0M-10 -10q2 -2.500 4 0" fill="none" stroke="${B[1]}" stroke-width="1" stroke-linecap="round"/><path d="M9 -24q-6 -1 -6 4q4 2 7 -1ZM8 -23c0 -5 13 -5 13 1c0 7 -3 13 -6.500 13S8 -16 8 -23Z" fill="${G[0]}" stroke="${G[1]}" stroke-width=".8"/><path d="M11 -20h4.200a2.100 2.100 0 0 1 -4.200 0ZM16 -20h4a2 2 0 0 1 -4 0Z" fill="#fff"/><path d="M13 -20.200h2.200v1.300h-2.200ZM18 -20.200h2v1.300h-2Z" fill="${G[1]}"/><path fill="${J[0]}" d="${dot(9.5, -28.5, 1.9)}${dot(12.7, -28.5, 1.9)}${dot(11.1, -30.6, 1.9)}${dot(11.1, -26.6, 1.9)}"/><path fill="${DYE.ti[0]}" d="${dot(11.1, -28.5, 1.5)}"/></g></g></g>`;

  // 标题和线：从上面来，写完绞丝旁，绕到右边，接在今天那一针上
  const h = heading(words.title, { x: hx, y: hy, size: hs, fill: ink.ink }), zig = bend([[enter, -14], [enter, 2], ...silk(h.silk[0])], small ? 3 : 4.4), end = zig.at(-1), y1 = bands[0].y + ch * 1.2;
  const line = [...zig, ...(small
    ? smooth([end, [end[0] + 6, end[1] + 5], [end[0] + 1, hy + 15], [end[0] + 30, hy + 22], [W - 16, hy + 25], [W - 7, hy + 46], [W - 10, y1 - 8], [bands[0].x + half * cw - 2, y1]])
    : smooth([end, [end[0] + 8, end[1] + 6], [end[0] + 2, hy + 15], [end[0] + 36, hy + 22], [W - 30, hy + 24], [W - 13, hy + 44], [W - 20, y1 - 14], [rx + 4, y1]])).slice(1)];
  const tail = small
    ? smooth([[X0 + 4, bottom - ch * .7], [X0 - 6, bottom + 8], [X0 - 3, bottom + 28], [exit - 22, bottom + 32], [exit - 2, bottom + 40], [exit, H + 8]])
    : smooth([[X0 - 13, bottom - ch * .7], [X0 - 21, bottom + 10], [X0 - 10, bottom + 30], [exit - 34, bottom + 35], [exit - 4, bottom + 43], [exit, H + 8]]);

  // 左边的穗子，右边的针
  let trim = ''; if (!small) { const col = (x) => Array.from({ length: rows }, (_, r) => [x, top + r * ch]); trim = `<path fill="${GROUND}" d="${patch(X0 - cw * 2, top, 2, rows, cw, ch, -.3)}"/>` + sew(col(X0 - cw), cw, ch, 'url(#y4)') + sew(col(X0 - cw * 2), cw, ch, 'url(#yr)'); for (let r = 0; r < rows; r++) { const y = top + r * ch; trim = rope(smooth([[X0 - cw * 2 + 5, y + ch * .55], [X0 - cw * 2 - 10, y + ch * .6 + (r % 3 - 1) * 1.5], [X0 - cw * 2 - 20 - (r * 7 % 4), y + ch * .9 + (r % 2) * 2.4]]), { w: 3.8, dye: r % 2 ? DYE.su : DYE.qian }) + trim; } }
  const live = weeks.at(-1), nx = rx + (small ? 3 : 4), arc = (y) => `M${f(rx - 3)} ${f(y - 2)}q${f(cw * .75)} ${f(-ch * .28)} ${f(cw * .75)} ${f(ch * .12)}t${f(-cw * .75)} ${f(ch * .3)}`;
  const loops = Array.from({ length: rows }, (_, i) => { const d = i && i < 8 ? live[i - 1] : { level: -1 }; if (!d) return ''; const c = d.level < 0 ? EDGE : DYE[RAMP[d.level]], p = arc(last.y + i * ch + ch * .5); return `<path d="${p}" stroke="${c[1]}" stroke-width="${f(cw * .32)}"/><path d="${p}" stroke="${c[0]}" stroke-width="${f(cw * .2)}"/>`; }).join('');
  const rod = small ? 2.4 : 3.1, needle = `<path fill="${DYE.ti[1]}" d="M${f(nx - rod)} ${f(last.y - 13)}h${rod * 2}V${f(bottom + 7)}L${f(nx)} ${f(bottom + 12)}L${f(nx - rod)} ${f(bottom + 7)}Z"/><path fill="${DYE.ti[0]}" d="M${f(nx - rod + 1)} ${f(last.y - 13)}h${f(rod * 2 - 2)}V${f(bottom + 7)}L${f(nx)} ${f(bottom + 10)}L${f(nx - rod + 1)} ${f(bottom + 7)}Z"/><circle cx="${f(nx)}" cy="${f(last.y - 14)}" r="${small ? 4.4 : 5.8}" fill="${J[0]}" stroke="${J[1]}" stroke-width="1.200"/>`;

  // 月份
  const months = bands.map(() => ''); let was = -9;
  weeks.forEach((wk, c) => { const m = +wk.find(Boolean).date.slice(5, 7), pm = c ? +weeks[c - 1].find(Boolean).date.slice(5, 7) : m, i = bands.findIndex((q) => c < q.b), b = bands[i], x = b.x + (c - b.a) * cw; if (m === pm || c - was < 3 || x > W - (small ? 26 : 70)) return; was = c; months[i] += write('px', m + '月', { x: x + 1, y: i === bands.length - 1 ? foot + (small ? 12 : 13) : Math.round(b.y + rows * ch + 17), size: 12, fill: ink.quiet }); });

  // 说明
  const date = year.until.replaceAll('-', '.'), tx = small ? 2 : 28, ny = small ? 78 : 69; let note = (small ? words.line.map((t, i) => [t, 28 + i * 24]) : [[words.line.join(''), 40]]).map(([t, y]) => write('fang', t, { x: tx, y, size: small ? 17 : 22, fill: ink.ink })).join(''), at = tx;
  const label = (t, more = 0) => { note += write('px', t, { x: at, y: ny, size: 12, fill: ink.quiet }); at += Math.ceil(width('px', t, 12)) + more; };
  label(words.less, 6); for (let i = 0; i < 5; i++) { note += `<path fill="${GROUND}" d="${patch(at, ny - 10, 1, 1, 11, 10, -.3)}"/>` + light('k' + i, 11, DYE[RAMP[i]], at) + sew([[at, ny - 10]], 11, 10, `url(#k${i})`); at += 13; } at += 6; label(words.more, 16);
  if (small) note += write('px', words.sum(year.total, date), { x: tx, y: ny + 20, size: 12, fill: ink.quiet }); else label(words.sum(year.total, date));
  const part = (a, b) => (q) => q.y > a - w && q.y < b + w;
  return [
    { name: 'year', W, y: 0, H: cut, alt: words.title, svg: `${note}${h.svg}${rope(line, { w: tw, dye: J, keep: part(0, cut) })}` },
    { name: 'scarf', W, y: cut, H: foot - cut, alt: words.alt, svg: `<style>
.r{animation:run ${f(T, 2)}s linear infinite backwards}.w{animation:walk ${f(T, 2)}s linear infinite backwards}
.f{transform-box:fill-box;transform-origin:center;animation:eat ${f(T, 2)}s linear infinite backwards}
.lick{animation:lick 1.7s linear infinite}.bob{animation:bob .44s ease-in-out infinite alternate}.l1,.l2{transform-box:fill-box;transform-origin:50% 0;animation:leg .44s ease-in-out infinite alternate}.l2{animation-direction:alternate-reverse}
@keyframes eat{0%{visibility:visible;transform:none}${f(16 / T, 2)}%{transform:translateY(-3px) scale(1.2)}${f(34 / T, 2)}%{visibility:hidden;transform:translateY(-5px) scale(.2)}${f(lag / T * 100, 2)}%{visibility:hidden;transform:translateY(-8px) scale(.3)}${f((lag + .02) / T * 100, 2)}%{visibility:visible}${f((lag + .22) / T * 100, 2)}%{transform:translateY(1px) scale(1.12)}${f((lag + .4) / T * 100, 2)}%{transform:none}to{visibility:visible;transform:none}}
@keyframes lick{0%,62%{transform:scaleX(0)}68%,74%{transform:none}78%{transform:scaleX(.5)}84%{transform:none}92%,to{transform:scaleX(0)}}@keyframes bob{to{transform:translateY(-1.400px)}}@keyframes leg{from{transform:rotate(24deg)}to{transform:rotate(-24deg)}}
@keyframes run{${run}}@keyframes walk{${walk}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<defs>${RAMP.map((c, i) => light('y' + i, cw, DYE[c], X0)).join('')}${light('ye', cw, EDGE, X0)}${light('yr', cw, J, X0)}</defs>${small ? months[0] : ''}${trim}<path fill="${GROUND}" fill-rule="evenodd" d="${base}"/><path d="${holes}" fill="none" stroke="${DYE.zi[0]}" stroke-width="${small ? 1 : 1.3}"/>${sew(plain, cw, ch, 'url(#y0)')}${sew(rim, cw, ch, 'url(#ye)')}${food}${needle}<g fill="none">${loops}</g>${rope(line, { w: tw, dye: J, keep: part(cut, foot) })}${rope(tail, { w: tw, dye: J, keep: part(cut, foot) })}
${under}${plies}${head}${sheep}` },
    { name: 'foot', W, y: foot, H: H - foot, alt: '', svg: `${months.at(-1)}${rope(tail, { w: tw, dye: J, keep: part(foot, H) })}` },
  ];
}
export const dot = (x, y, r) => `M${f(x - r, 2)} ${f(y, 2)}a${f(r, 2)} ${f(r, 2)} 0 1 0 ${f(r * 2, 2)} 0a${f(r, 2)} ${f(r, 2)} 0 1 0 ${f(-r * 2, 2)} 0Z`;
