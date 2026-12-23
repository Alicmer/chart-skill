![chart-skill gallery of chart types and styles](docs/gallery/contact-sheet.png)

# chart-skill

Turn a CSV file, or a small Markdown table, into a designed chart image. Each render writes a PNG and an SVG.

chart-skill is an Agent Skill plus a local CLI. Rendering uses HTML, SVG, bundled fonts, and headless Chrome or Chromium. There is no paid API, and render time stays offline.

## Install

Install the agent skill:

```bash
npx skills add Alicmer/chart-skill
```

Clone the renderer and install its local dependency:

```bash
git clone https://github.com/Alicmer/chart-skill.git
cd chart-skill
npm install
```

## Requirements

- Node.js 18+
- A local Chrome or Chromium. If the browser is not on the default path, set `CHROME_PATH`.

## Usage

Render a CSV:

```bash
node bin/chart-skill.js render examples/zh-sales.csv --style editorial --size landscape --out out/
node bin/chart-skill.js render examples/en-trend.csv --type line --style night --size square --out out/trend
```

A Markdown table works the same way:

```bash
node bin/chart-skill.js render examples/zh-table.md --style swiss --size landscape --out out/table
```

If you omit `--type`, the renderer chooses bar, horizontal bar, line, grouped bar, donut, or stacked share from the table. `--style all` renders every style into `out/<style>/`.

Each output folder contains `chart.png`, `chart.svg`, and `manifest.json`.

List styles, sizes, and types:

```bash
node bin/chart-skill.js list
```

Generate the examples:

```bash
npm run demo
```

Check parsing, chart-type choice, and a real render:

```bash
npm test
npm run check
```

Rebuild the README gallery:

```bash
npm run gallery
```

## Chart types

- `bar` — vertical bars for a short category list
- `hbar` — horizontal bars when labels are long
- `line` — a trend across months, weeks, quarters, or dates
- `grouped` — two or more series side by side
- `donut` — one series as a share of a whole
- `stacked` — each row as a 100% stacked share
- `auto` — pick from the data (default)

## Styles

Six visual styles, each a full-canvas graphic:

- `editorial` — warm paper, serif headline, ink bars, magazine rules
- `ink` — print-shop black on warm stock, heavy bars
- `terminal` — phosphor green on near-black, monospace labels
- `swiss` — white field, grotesque type, black bars, one red accent
- `poster` — saturated field, huge type, chunky bars
- `night` — deep navy, cream type, gold marks

## Sizes

- `landscape` — 1600×900
- `square` — 1080×1080
- `vertical` — 1080×1440

Chinese and English titles, axis labels, legends, and source notes use the bundled fonts.

## Gallery

![chart types and styles contact sheet](docs/gallery/contact-sheet.png)

## Input

See [references/input-format.md](references/input-format.md). Keep the table to at most 24 rows and 6 numeric columns. Callouts use only numbers that are already in the table.

## Agent skill

`SKILL.md` tells Claude Code, Codex, Cursor, and other Agent Skills clients when to use the skill and how to render a chart.

## Related projects

- [cover-skill](https://github.com/Alicmer/cover-skill) — single Chinese covers and posters for Xiaohongshu, Douyin, Bilibili, and WeChat.
- [carousel-skill](https://github.com/Alicmer/carousel-skill) — vertical Xiaohongshu slide sets from an outline or short article.
- [deck-skill](https://github.com/Alicmer/deck-skill) — 16:9 slide decks from an outline, talk notes, or a short article.
- [recap-skill](https://github.com/Alicmer/recap-skill) — year-in-review pages, long share images, and social cards.
- [kinetic-skill](https://github.com/Alicmer/kinetic-skill) — looping kinetic-typography clips from one short line.
- [repo-launch-kit](https://github.com/Alicmer/repo-launch-kit) — README banners, social preview cards, and launch drafts.

## License

Code is MIT. Fonts stay under the SIL Open Font License 1.1.

---

![chart-skill 图表类型与风格画廊](docs/gallery/contact-sheet.png)

# chart-skill

把 CSV 文件，或一张小的 Markdown 表，做成设计过的图表。每次渲染会写出 PNG 和 SVG。

chart-skill 是 Agent Skill 加本地命令行。渲染使用 HTML、SVG、内置字体，以及本机 Chrome 或 Chromium。不调用付费 API，渲染时也不访问网络。

## 安装

安装 Agent Skill：

```bash
npx skills add Alicmer/chart-skill
```

克隆渲染器并安装本地依赖：

```bash
git clone https://github.com/Alicmer/chart-skill.git
cd chart-skill
npm install
```

## 环境要求

- Node.js 18+
- 本机 Chrome 或 Chromium。如果浏览器不在默认路径，请设置 `CHROME_PATH`。

## 用法

渲染一份 CSV：

```bash
node bin/chart-skill.js render examples/zh-sales.csv --style editorial --size landscape --out out/
node bin/chart-skill.js render examples/en-trend.csv --type line --style night --size square --out out/trend
```

Markdown 表也可以直接渲染：

```bash
node bin/chart-skill.js render examples/zh-table.md --style swiss --size landscape --out out/table
```

如果不写 `--type`，渲染器会根据表格选择柱状图、条形图、折线图、分组柱状图、环形图或堆叠占比图。`--style all` 会把每一种风格写到 `out/<style>/`。

每个输出目录包含 `chart.png`、`chart.svg` 和 `manifest.json`。

列出风格、尺寸和图表类型：

```bash
node bin/chart-skill.js list
```

生成示例：

```bash
npm run demo
```

检查解析、图表类型选择和一次真实渲染：

```bash
npm test
npm run check
```

重新生成 README 画廊：

```bash
npm run gallery
```

## 图表类型

- `bar` — 类别不多时的竖向柱状图
- `hbar` — 标签较长时的横向条形图
- `line` — 月份、周、季度或日期上的趋势
- `grouped` — 两组及以上数据并排比较
- `donut` — 一组数据的占比
- `stacked` — 每一行做成 100% 堆叠占比
- `auto` — 根据数据自动选择（默认）

## 风格

六种视觉风格都会铺满画布：

- `editorial` — 暖色纸面、衬线标题、墨色柱、杂志分割线
- `ink` — 印刷黑与暖色纸，粗柱
- `terminal` — 近黑底与磷光绿，等宽标签
- `swiss` — 白底、无衬线、黑柱、一点红
- `poster` — 高饱和底色、大字、粗柱
- `night` — 深蓝底、米色字、金色标记

## 尺寸

- `landscape` — 1600×900
- `square` — 1080×1080
- `vertical` — 1080×1440

中文和英文的标题、坐标、图例和来源说明都使用内置字体。

## 画廊

![图表类型与风格联系表](docs/gallery/contact-sheet.png)

## 输入

详见 [references/input-format.md](references/input-format.md)。最多 24 行、6 个数值列。标注只使用表里已有的数字。

## Agent Skill

`SKILL.md` 告诉 Claude Code、Codex、Cursor 以及其他 Agent Skills 客户端何时使用这个技能，以及如何渲染图表。

## 相关项目

- [cover-skill](https://github.com/Alicmer/cover-skill) — 小红书、抖音、B 站和微信的单张中文封面与海报。
- [carousel-skill](https://github.com/Alicmer/carousel-skill) — 把提纲或短文做成竖版小红书图文。
- [deck-skill](https://github.com/Alicmer/deck-skill) — 把提纲、演讲笔记或短文做成 16:9 幻灯片。
- [recap-skill](https://github.com/Alicmer/recap-skill) — 年度回顾页面、长图和社交卡片。
- [kinetic-skill](https://github.com/Alicmer/kinetic-skill) — 把一句短文字做成循环动态字体动画。
- [repo-launch-kit](https://github.com/Alicmer/repo-launch-kit) — README 横幅、社交预览卡片和发布草稿。

## 许可证

代码使用 MIT。字体仍遵循 SIL Open Font License 1.1。
