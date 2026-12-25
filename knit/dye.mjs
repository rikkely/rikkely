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
// 白天和晚上。底色由 GitHub 决定，这里只管字。
export const INK = {
  light: { ink: '#1f2b55', quiet: '#5a6485', star: '#a8660c', page: '#ffffff' },
  dark: { ink: '#eceaf0', quiet: '#99a2bd', star: '#f2a93b', page: '#0d1117' },
};

// 线的粗细：名字用粗的，往下慢慢变细，之后一直是这么细
export const thick = (small) => small ? 4.8 : 6.4;
