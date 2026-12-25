// 这一页上写的字都在这里。改完推上去，GitHub 会自己重新织一遍。
export const me = {
  login: 'rikkely',
  site: 'https://rikkely.com',

  hero: {
    hello: ['你好，我是汉堡特工。', '这一页是用一根线织的。'],
    dont: '别扯。',
    alt: 'rikkely。一根红线从头像那边牵过来，写成名字，剩下一截垂着，旁边写着：别扯。',
  },

  year: {
    title: '编年',
    line: ['一天织一针，', '写得越多越亮。'],
    less: '少', more: '多',
    sum: (n, date) => `过去一年 ${n} 次 · ${date} 织到这里`,
    alt: (n, date) => `过去一年的贡献织成一条围巾，一天一针，共 ${n} 次，织到 ${date}。一截线头在前面吃，一只羊在后面补。`,
  },

  // 每样东西配一块织片，织图在 knit/charts.mjs
  works: {
    title: '成绩',
    line: '织完的几样，晾在一根线上。',
    short: '织完的几样。',
    list: [
      { repo: 'loose-thread', name: '线头', line: '我的博客。首页是一只羊，可以一行一行拆开。', art: 'sheep' },
      { repo: 'mcd-mate', name: '麦门宇宙', line: '说个预算和心情，它替你想今天吃什么。', art: 'burger' },
      { repo: 'reno-3d-studio', name: '网页装修', line: '在浏览器里拖沙发、贴墙、换布料和地板。', art: 'sofa' },
      { repo: 'Nex-Code-Releases', name: 'Nex-Code', line: 'Windows 安装包，装好以后自己会更新。', art: 'prompt' },
      { repo: 'codex-cli-image-generation-skill', name: 'Codex 生图', line: '让 Codex CLI 会画画的 skill，没有依赖。', art: 'picture' },
      { repo: 'Desktop_Clock', name: '桌面时钟', line: '模仿斗鱼超级小桀的桌面时钟，改成了 PyQt。', art: 'clock' },
    ],
  },

  // 经是竖着的线，纬是横着的线
  weave: {
    title: '经纬',
    lines: ['在学的语言', '手边的工具'],
    warp: [['C++', '#3a56a5'], ['Python', '#f2a93b'], ['Java', '#cf4a34'], ['Shell', '#3b3f52'], ['HTML5', '#e57f45'], ['CSS3', '#74b9d4'], ['JavaScript', '#f3d264'], ['TypeScript', '#3667b5'], ['Node.js', '#8ea648'], ['Qt', '#4fa574']],
    weft: [['Linux', '#1f2b55'], ['Windows', '#a8d7e1'], ['Visual Studio', '#7b3f78'], ['VS Code', '#2f7fc4']],
  },

  links: {
    title: '联络',
    list: [
      { name: '线头', note: 'rikkely.com', url: 'https://rikkely.com' },
      { name: '哔哩哔哩', note: '我的个人空间', short: 'bilibili', url: 'https://b23.tv/DHp8tsO' },
    ],
  },
};
