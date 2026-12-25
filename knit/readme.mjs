// README 也是生成的：一张接一张，中间一个空格都不能有，不然线就断了。
// 会变的数字（次数、星星）只写在图里，不写进这里，免得每次重织都多一个提交。
//
// 每张图三个样子：手机一张，电脑深浅各一张。手机那条必须排在最前面，而且不能提到深浅：
// 读者在 GitHub 里指定了主题时，GitHub 会改写提到深浅的 <source>，连宽度条件一起抹掉，手机就会拿到电脑那一张。
// 就算深浅选错了也不要紧，图里的字会自己换颜色，见 dye.mjs。
const RAW = (login) => `https://raw.githubusercontent.com/${login}/${login}/output/`;

export function readme(me, shots, n) {
  const at = RAW(me.login), src = `https://github.com/${me.login}/${me.login}/blob/main/knit/`;
  const pic = (name, wide = '100%') => `<picture><source media="(max-width: 1011px)" srcset="${at}${name}-s.svg"><source media="(prefers-color-scheme: light)" srcset="${at}${name}-light.svg"><img src="${at}${name}-dark.svg" width="${wide}" align="top" alt="${shots[name]}"></picture>`;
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
