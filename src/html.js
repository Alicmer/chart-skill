import fs from "node:fs";
import { fontFaceCss } from "./fonts.js";
import { fromRoot } from "./paths.js";
import { escapeHtml } from "./parse.js";

const RUNTIME = fs.readFileSync(fromRoot("src/runtime.js"), "utf8");

export function renderChartHtml({ spec }) {
  const json = JSON.stringify(spec).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="${spec.table.lang === "zh" ? "zh-CN" : "en"}">
<head>
  <meta charset="utf-8">
  <style>
    ${fontFaceCss()}
    html, body { margin: 0; width: ${spec.width}px; height: ${spec.height}px; overflow: hidden; background: ${spec.style.bg}; }
    #chart { display: block; width: ${spec.width}px; height: ${spec.height}px; }
  </style>
</head>
<body>
  <svg id="chart" xmlns="http://www.w3.org/2000/svg" width="${spec.width}" height="${spec.height}"></svg>
  <script>window.CHART_SPEC = ${json};</script>
  <script>${RUNTIME}</script>
</body>
</html>`;
}

export function renderContactHtml({ title, cards, width, height, cols }) {
  const items = cards
    .map(
      (card) => `<figure>
        <img src="${escapeHtml(card.src)}" alt="${escapeHtml(card.label)}">
        <figcaption>${escapeHtml(card.label)}</figcaption>
      </figure>`
    )
    .join("\n");
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    ${fontFaceCss()}
    html, body { margin: 0; background: #14110e; color: #f4ead6; font-family: "Noto Sans SC", Outfit, sans-serif; }
    .sheet { width: ${width}px; height: ${height}px; padding: 36px 40px 28px; box-sizing: border-box; }
    h1 { margin: 0 0 22px; font-size: 28px; letter-spacing: 0.06em; font-weight: 700; }
    .grid { display: grid; grid-template-columns: repeat(${cols}, 1fr); gap: 18px; }
    figure { margin: 0; background: #1d1914; }
    img { display: block; width: 100%; height: 250px; object-fit: contain; background: #0d0c0a; }
    figcaption { padding: 10px 12px 12px; font-size: 18px; letter-spacing: 0.04em; }
  </style>
</head>
<body>
  <div class="sheet">
    <h1>${escapeHtml(title)}</h1>
    <div class="grid">${items}</div>
  </div>
  <script>document.fonts.ready.then(() => { document.documentElement.dataset.ready = "1"; });</script>
</body>
</html>`;
}

export function wrapStandaloneSvg(svgMarkup, styleId) {
  const style = `<style>${fontFaceCss({ embed: true, styleId })}</style>`;
  if (svgMarkup.includes("<style>")) return svgMarkup;
  return svgMarkup.replace(/<svg([^>]*)>/, `<svg$1>${style}`);
}
