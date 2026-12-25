// README 也是生成的：一张接一张，中间一个空格都不能有，不然线就断了。
// 会变的数字（次数、星星）只写在图里，不写进这里，免得每次重织都多一个提交。
//
// 每张图有四个样子：深浅 × 大小。GitHub 会按读者选的主题改写 <source>，而且改写时会把宽度条件一起抹掉：
// 选了深色的人，标着 light 的都会被关掉，标着 dark 的都会被打开。所以只标 light，深色的靠剩下的两条按宽度挑，
// 手机上才不会拿到电脑那一张。
const RAW = (login) => `https://raw.githubusercontent.com/${login}/${login}/output/`;

export function readme(me, shots, n) {
  const at = RAW(me.login), src = `https://github.com/${me.login}/${me.login}/blob/main/knit/`;
  const pic = (name, wide = '100%') => `<picture><source media="(prefers-color-scheme: light) and (min-width: 1012px)" srcset="${at}${name}-light.svg"><source media="(prefers-color-scheme: light)" srcset="${at}${name}-light-s.svg"><source media="(max-width: 1011px)" srcset="${at}${name}-dark-s.svg"><img src="${at}${name}-dark.svg" width="${wide}" align="top" alt="${shots[name]}"></picture>`;
  const a = (href, ...pics) => `<a href="${href}">${pics.join('')}</a>`, list = me.works.list;
  const cards = Array.from({ length: n }, (_, i) => a(list[i] ? `https://github.com/${me.login}/${list[i].repo}` : src + 'works.mjs', pic('work-' + (i + 1), '33.33%')));
  return `<!--
  这一页是织出来的。想改字，改 me.mjs；想看怎么织的，看 knit/。
  图在 output 分支，每六个小时重织一次。这个文件也是生成的，直接改会被盖掉。
-->
<p align="center">${[
    a(me.site, pic('hero')), a(src + 'scarf.mjs', pic('year'), pic('scarf'), pic('foot')), a(`https://github.com/${me.login}?tab=repositories`, pic('works')), ...cards,
    a(src + 'weave.mjs', pic('weave')), a(src + 'yarn.mjs', pic('links', '33.33%')), ...me.links.list.map((l, i) => a(l.url, pic('link-' + (i + 1), '33.33%'))),
  ].join('')}</p>
`;
}
