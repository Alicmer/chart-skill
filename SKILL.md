---
name: chart-skill
description: Turn a CSV file or a small Markdown table into a designed chart image. Renders a PNG and an SVG locally at landscape, square, or vertical sizes, with Chinese or English labels. Use when the user wants a bar, line, grouped, donut, or share chart for a social post, a README, or a short report.
license: MIT
compatibility: Requires Node.js 18+ and a local Chrome or Chromium. Rendering stays offline and does not call a paid API.
metadata:
  author: Alicmer
  version: "1.0.0"
---

# Chart Skill

Build one designed chart from a CSV file or a small Markdown table. The output is a PNG and an SVG.

This is a chart graphic, not a slide deck, a cover, a carousel, or a kinetic-typography clip.

The skill root is the directory that contains this `SKILL.md`.

## When to use

Use this skill when the user asks for:

- a chart, graph, or plot from a CSV or a small table
- a social image of sales, trends, shares, or grouped comparisons
- Chinese or English labels on a designed bar, line, donut, or stacked chart

Do not use this skill for slide decks, Xiaohongshu carousels, single covers, recap pages, or looping type animations.

## Steps

1. Read the table. Keep the original language. Prefer a short CSV or a small Markdown table.
2. Choose a style, a size, and a chart type. If the user does not name a type, let the renderer choose.
3. Render from the skill root:

```bash
npm install
node bin/chart-skill.js render examples/zh-sales.csv --style editorial --size landscape --out out/
```

`npm install` is only needed once. Rendering itself stays local and does not call a network API.

4. Open `chart.png`. Render again if the plot looks sparse, cramped, overflowing, low-contrast, or mislabeled.
5. Return `chart.png`, `chart.svg`, and the type, style, and size you used.

## Styles

- `editorial`: warm paper, serif headline, ink bars, magazine rules
- `ink`: print-shop black on warm stock, heavy bars
- `terminal`: phosphor green on near-black, monospace labels
- `swiss`: white field, grotesque type, black bars, one red accent
- `poster`: saturated field, huge type, chunky bars
- `night`: deep navy, cream type, gold marks

`--style all` renders every style.

## Sizes

- `landscape`: 1600×900
- `square`: 1080×1080
- `vertical`: 1080×1440

## Chart types

- `bar`, `hbar`, `line`, `grouped`, `donut`, `stacked`, or `auto`

## Rules

- Do not invent a paid chart or image API.
- Do not invent numbers. Titles, labels, and callouts must come from the table.
- Do not use logos, trademarks, or copyrighted artwork.
- Keep sample or generated copy original.
- If Chrome is missing, ask the user to install Chrome or Chromium, or to set `CHROME_PATH`.
- Chinese and English are both supported. Prefer the bundled fonts; rare characters fall back to installed CJK fonts.
- Keep the table short: at most 24 rows and 6 numeric columns.

## Demo

```bash
npm run demo
```

This renders Chinese and English examples under `out/demo/`.
