// 染缸。[本色, 暗处, 亮处]，和博客「线头」是同一缸。
export const DYE = {
  hong: ['#f6b0c1', '#a9566f', '#ffe3ea'],
  jiang: ['#dc3532', '#74121a', '#ff9d8a'],
  ti: ['#f2a93b', '#935a10', '#ffdf9c'],
  lv: ['#8ea648', '#465818', '#cfe08f'],
  piao: ['#a8d7e1', '#4f8796', '#e6f7fa'],
  zi: ['#7b3f78', '#3a1539', '#bd83b9'],
  qian: ['#c4557c', '#64203a', '#f09cb8'],
  gan: ['#27356b', '#0d1431', '#5b6fb0'],
  su: ['#fbf3e8', '#a8967f', '#ffffff'],
};
// 字的颜色。i 是正文，q 是小字，k 是星星。
// 页面是深是浅，光看系统设置猜不准：有人让 GitHub 跟随系统，却把白天的主题也选成深色。所以颜色写在图里面，自己看：
//   Chrome、Firefox：图里问到的深浅就是页面的深浅，照着换就行。
//   Safari 和老浏览器：问到的是系统的深浅，可能和页面对不上。所以给字描一圈底色的边，对上了看不见，对不上也读得出来；
//   系统是浅色时，小字改用中间色，它在黑底和白底上一样清楚，不用描边。
const css = ([i, q, k]) => `.i{fill:${i}}.q{fill:${q}}.k{fill:${k}}`;
const INK = { light: css(['#1f2b55', '#5a6485', '#a8660c']), dark: css(['#eceaf0', '#adb5cf', '#f2a93b']) };
const SAFE = { light: css(['#1f2b55', '#6d789d', '#ac6a11']) + '.i{stroke:#fff}.q,.k{stroke:none}', dark: INK.dark + '.i,.q,.k{stroke:#0d1117}' };

export const ink = { ink: 'i', quiet: 'q', star: 'k' };
export function lettering(theme) {
  const when = (t, body) => `@media (prefers-color-scheme:${t}){${body}}`;
  return `.i,.q,.k{paint-order:stroke;stroke-width:3px;stroke-linejoin:round}${theme === 'light' ? SAFE.light : SAFE.dark}${theme === 'auto' ? when('light', SAFE.light) : ''}`
    + `@supports (color:color-mix(in srgb,red,red)) and (not (font:-apple-system-body)){.i,.q,.k{stroke:none}${INK.dark}${when('light', '.i,.q,.k{stroke:none}' + INK.light)}}`;
}

// 线的粗细：名字用粗的，往下慢慢变细，之后一直是这么细
export const thick = (small) => small ? 4.8 : 6.4;
