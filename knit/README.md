# 这一页是怎么织的

[主页](https://github.com/rikkely)上的所有图，都是这个文件夹里的脚本画的 SVG。没有依赖，也不用任何第三方的统计服务。

**一根线走到底。** 线从头像那边牵过来，先写成名字。往下每遇到一个带绞丝旁的字（**编**年、成**绩**、**经纬**、联**络**），那个「纟」就由这根线自己弯出来。写完「编」，它织进围巾；从围巾另一头出来，写完「绩」，变成晾东西的绳子；再当两趟纬线织进格子布；最后挂上两个吊牌，打个结。

**一天一针。** GitHub 的贡献图是 53 × 7 个格子，一条围巾也是。跑出来的那截线头在前面吃，羊跟在后面，隔几秒把它吃掉的一针一针补回去，所以永远吃不完，也永远织得完。颜色是和平常的一天比出来的：比平常少、和平常一样、比平常多、忙得多。

| | |
|---|---|
| [`../me.mjs`](../me.mjs) | 页面上所有的字、项目和链接。**改这个就够了** |
| [`charts.mjs`](charts.mjs) | 项目的织图，17 × 15，一个字母一针 |
| [`yarn.mjs`](yarn.mjs) | 线：怎么弯、怎么捻、自己压过自己时谁在上面 |
| [`cloth.mjs`](cloth.mjs) | 布：一针是一笔画完的 |
| [`scarf.mjs`](scarf.mjs) | 围巾、线头和羊 |
| [`weave.mjs`](weave.mjs) | 格子布 |
| [`dye.mjs`](dye.mjs) | 颜色：字会自己跟着页面的深浅换，猜错了也读得出来 |
| [`type.mjs`](type.mjs) | 字：图里带不了字体，所以都描成轮廓 |
| [`readme.mjs`](readme.mjs) | 拼成一页，中间一个空格都不能有，不然线就断了 |

每六个小时，[GitHub Actions](../.github/workflows/knit.yml) 取一次数，重新织好放进 [`output`](https://github.com/rikkely/rikkely/tree/output) 分支。想在自己电脑上看：

```sh
GITHUB_TOKEN=$(gh auth token) node knit/index.mjs   # Node 20 以上，图在 dist/
```

字体：[朱雀仿宋](https://github.com/TrionesType/zhuque)、[缝合像素字体](https://github.com/TakWolf/fusion-pixel-font)、[思源宋体](https://github.com/adobe-fonts/source-han-serif)，都是 SIL OFL 1.1。`glyphs.json` 里只有用到的那些字的轮廓。

---

Every picture on [the profile](https://github.com/rikkely) is an SVG drawn by the scripts in this folder: no dependencies, no third-party stat services. One red thread runs down the whole page. It writes the name, then becomes the silk radical (纟) of each heading, is knitted into a scarf of the year's contributions (one day, one stitch), turns into the washing line for the projects, is woven into a tartan of languages and tools, and ends in a knot. The loose thread eats the scarf; the sheep follows and knits it back.
