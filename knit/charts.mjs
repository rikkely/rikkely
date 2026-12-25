// 织图：17 针 × 15 行，一个字母一针。颜色见 KEY。想加一块新的，照着画就行。
import { DYE } from './dye.mjs';
export const KEY = { p: DYE.hong, r: DYE.jiang, o: DYE.ti, g: DYE.lv, b: DYE.piao, z: DYE.zi, q: DYE.qian, n: DYE.gan, w: DYE.su };

export const CHARTS = {
  sheep: `
pppprppppppwppppp
ppprorppppwowpppp
pppprppppppwppppp
pppppnnnnnnnppppp
ppppnnnnnnnnnpppp
nnpnnnnnnnnnnnpnn
pnnnwwwnnnwwwnnnp
ppnnwnwnnnwnwnnpp
pppnnnnnnnnnnnppp
pppnnnnnnnnnnnppp
ppppnnnpnpnnnpppp
ppppnnnnpnnnnpppp
pppppnnnpnnnppppp
ppppppnnnnnpppppp
ppppppppppppppppp`,
  burger: `
rrrrrrrrrrrrrrrrr
rrrrrrrrrrrrrrrrr
rrrrrooooooorrrrr
rrroowooooowoorrr
rroooooowooooowrr
rrooooooooooooorr
rgggggggggggggggr
rrgnngnnngnnngnrr
rrnnnnnnnnnnnnnrr
rrwwwwwwwwwwwwwrr
rrooooooooooooorr
rrrooooooooooorrr
rrrrrrrrrrrrrrrrr
rrrrrrrrrrrrrrrrr
rrrrrrrrrrrrrrrrr`,
  sofa: `
bbbbbbbbbbbbbbbbb
bbbbbbwwwwwbbbbbb
bbbbbbwgogwbbbbbb
bbbbbbwwwwwbbbbbb
bbbbbbbbbbbbbbbbb
bbbqqqqqnqqqqqbbb
bbbqqqqqnqqqqqbbb
bqqqqqqqnqqqqqqqb
bqqpppppnpppppqqb
bqqpppppnpppppqqb
bqqqqqqqqqqqqqqqb
bqqqqqqqqqqqqqqqb
oonooooooooooonoo
ooooooooooooooooo
ooooooooooooooooo`,
  prompt: `
nnnnnnnnnnnnnnnnn
nrnongnnnnnnnnnnn
nnnnnnnnnnnnnnnnn
nnnnnnnnnnnnnnnnn
nnngnnnnnnnnnnnnn
nnnggnnnnnnnnnnnn
nnnnggnnnnnnnnnnn
nnnnnggnnnnnnnnnn
nnnnggnnnnnnnnnnn
nnnggnnnnnnnnnnnn
nnngnnnnwwwwwwnnn
nnnnnnnnnnnnnnnnn
nnnnnnnnnnnnnnnnn
nnnnnnnnnnnnnnnnn
nnnnnnnnnnnnnnnnn`,
  picture: `
wwwwwwwwwwwwwwwww
wbbbbbbbbbbbbbbbw
wbbbbbbbbbbooobbw
wbbbbbbbbbbooobbw
wbbbbwbbbbbooobbw
wbbbwwwbbbbbbbbbw
wbbzzwzzbbbbbbbbw
wbzzzzzzzbbgbbbbw
wzzzzzzzzzgggbbbw
wzzzzzzzzgggggbbw
wzzzzzzzgggggggbw
wggggggggggggggqw
wgggqgggggggggggw
wggggggggqggggggw
wwwwwwwwwwwwwwwww`,
  clock: `
zzzzzzzzzzzzzzzzz
zzzzzzwwwwwzzzzzz
zzzzwwwwnwwwwzzzz
zzzwwwwwwwwwwwzzz
zzzwwwwwnwwwwwzzz
zzwwwwwwnwwwwwwzz
zzwwwwwwnwwwwwwzz
zzwnwwwwrnnnwnwzz
zzwwwwwwwwwwwwwzz
zzwwwwwwwwwwwwwzz
zzzwwwwwwwwwwwzzz
zzzwwwwwwwwwwwzzz
zzzzwwwwnwwwwzzzz
zzzzzzwwwwwzzzzzz
zzzzzzzzzzzzzzzzz`,
};
export const chart = (name) => { const r = CHARTS[name]?.trim().split('\n'); if (!r || r.length !== 15 || r.some((l) => l.length !== 17 || [...l].some((c) => !KEY[c]))) throw new Error(`织图「${name}」不是 17 × 15，或者用了没有的颜色`); return r; };
