// node knit/index.mjs            从 GitHub 取数，织到 dist/
// node knit/index.mjs data.json  用存好的数据织
import { mkdirSync, writeFileSync } from 'node:fs';
import { lettering } from './dye.mjs';
import { borrow } from './type.mjs';
import { hero } from './hero.mjs';
import { year } from './scarf.mjs';
import { title, card, spare } from './works.mjs';
import { weave } from './weave.mjs';
import { links } from './links.mjs';
import { me } from '../me.mjs';
import { gather } from './data.mjs';
import { readme } from './readme.mjs';

const data = await gather(me, process.argv[2]), out = new URL(process.env.OUT ? `file://${process.env.OUT}/` : '../dist/', import.meta.url);
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const alts = {}, slots = Math.ceil(me.works.list.length / 3) * 3;
function all() {
  const files = {};
  // 电脑上分深浅两张；手机上一张，深浅都在里面
  for (const theme of ['light', 'dark', 'auto']) {
    const small = theme === 'auto', c = { W: small ? 310 : 846, small }, x = small ? { hero: 262, scarf: 74, weave: 74 } : { hero: 724, scarf: 128, weave: 128 }, list = me.works.list, odd = slots / 3 % 2;
    const put = (name, s) => { alts[name] = esc(s.alt); files[`${name}-${small ? 's' : theme}.svg`] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${s.y || 0} ${s.W} ${s.H}" width="${s.W}" height="${s.H}" role="img" aria-label="${alts[name]}"><style>${lettering(theme)}</style>${s.svg.replace(/\n/g, '')}</svg>\n`; };
    put('hero', hero({ ...c, exit: x.hero, words: me.hero }));
    for (const s of year({ ...c, enter: x.hero, exit: x.scarf, year: data.year, words: me.year })) put(s.name, s);
    put('works', title({ ...c, enter: x.scarf, words: me.works }));
    for (let i = 0; i < slots; i++) { const s = list[i] ? card(list[i], i, slots, { ...c, repo: data.repos[list[i].repo] }) : spare(i, slots, c); put(s.name, s); }
    put('weave', weave({ ...c, enter: odd ? c.W - (small ? 5 : 9) : small ? 5 : 9, exit: x.weave, words: me.weave }));
    for (const s of links({ ...c, enter: x.weave, words: me.links })) put(s.name, s);
  }
  return files;
}
let files = all(); if (await borrow()) files = all();
mkdirSync(out, { recursive: true }); let sum = 0;
for (const [n, s] of Object.entries(files)) { writeFileSync(new URL(n, out), s); sum += s.length; }
if (!process.env.OUT) writeFileSync(new URL('../README.md', import.meta.url), readme(me, alts, slots));
console.log(`织好 ${Object.keys(files).length} 张，共 ${(sum / 1024).toFixed(0)} KB；过去一年 ${data.year.total} 次`);
