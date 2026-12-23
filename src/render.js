import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import puppeteer from "puppeteer-core";
import { findChrome } from "./chrome.js";
import { pathToFileUrl } from "./fonts.js";
import { renderChartHtml, renderContactHtml, wrapStandaloneSvg } from "./html.js";
import { buildCallout, chooseChartType } from "./infer.js";
import { parseInput } from "./parse.js";
import { pngSize } from "./png.js";
import { resolveSize, resolveStyle, STYLE_IDS, STYLES } from "./styles.js";

export async function renderChart(options) {
  const raw = options.text ?? fs.readFileSync(options.input, "utf8");
  const filename = options.input || options.filename || "";
  const table = parseInput(raw, { filename });
  if (options.title) table.title = options.title;
  if (options.source) table.source = options.source;
  if (options.unit) table.unit = options.unit;
  const type = chooseChartType(table, options.type);
  const styleId = resolveStyle(options.style);
  const size = resolveSize(options.size);

  if (styleId === "all") {
    const root = path.resolve(options.out || "out");
    fs.mkdirSync(root, { recursive: true });
    const results = [];
    for (const id of STYLE_IDS) {
      results.push(
        await renderOne({
          table,
          type,
          styleId: id,
          size,
          outDir: path.join(root, id),
        })
      );
    }
    return { style: "all", size, type, results, outDir: root };
  }

  return renderOne({
    table,
    type,
    styleId,
    size,
    outDir: path.resolve(options.out || path.join("out", styleId)),
  });
}

async function renderOne({ table, type, styleId, size, outDir }) {
  fs.mkdirSync(outDir, { recursive: true });
  const callout = buildCallout(table, type);
  const spec = {
    width: size.width,
    height: size.height,
    size: size.id,
    type,
    style: STYLES[styleId],
    table,
    callout,
  };

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "chart-skill-"));
  const htmlPath = path.join(tmp, "chart.html");
  fs.writeFileSync(htmlPath, renderChartHtml({ spec }));

  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: size.width, height: size.height, deviceScaleFactor: 1 });
    await page.goto(pathToFileUrl(htmlPath), { waitUntil: "load" });
    await page.waitForFunction(() => document.documentElement.dataset.ready === "1", { timeout: 20000 });

    const pngPath = path.join(outDir, "chart.png");
    await page.screenshot({
      path: pngPath,
      type: "png",
      clip: { x: 0, y: 0, width: size.width, height: size.height },
    });

    const svgMarkup = await page.evaluate(() => window.__CHART_SVG__);
    const overflow = await page.evaluate(() => window.__CHART_OVERFLOW__ || []);
    const svgPath = path.join(outDir, "chart.svg");
    fs.writeFileSync(svgPath, wrapStandaloneSvg(svgMarkup, styleId));

    const png = pngSize(pngPath);
    if (png.width !== size.width || png.height !== size.height) {
      throw new Error(`PNG is ${png.width}x${png.height}, expected ${size.width}x${size.height}`);
    }

    const manifest = {
      title: table.title,
      lang: table.lang,
      type,
      style: styleId,
      size: size.id,
      width: size.width,
      height: size.height,
      rows: table.rowCount,
      series: table.series.map((item) => item.name),
      callout: callout ? callout.text : null,
      overflow,
      files: {
        png: "chart.png",
        svg: "chart.svg",
      },
    };
    fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2));
    return {
      outDir,
      png: pngPath,
      svg: svgPath,
      manifest,
      table,
      type,
      callout,
      overflow,
    };
  } finally {
    await browser.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

export async function writeContactSheet({ title, posters, outPath }) {
  const cards = posters.map((item) => ({
    src: pathToFileUrl(item.png),
    label: item.label,
  }));
  const cols = cards.length > 6 ? 3 : 3;
  const thumbW = 420;
  const width = 40 * 2 + cols * thumbW + (cols - 1) * 18;
  const rows = Math.ceil(cards.length / cols);
  const height = 36 + 28 + 22 + rows * (250 + 44) + (rows - 1) * 18 + 28;
  const html = renderContactHtml({ title, cards, width, height, cols });
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const htmlPath = path.join(path.dirname(outPath), ".contact.html");
    fs.writeFileSync(htmlPath, html);
    await page.setViewport({ width, height, deviceScaleFactor: 1 });
    await page.goto(pathToFileUrl(htmlPath), { waitUntil: "load" });
    await page.waitForFunction(() => document.documentElement.dataset.ready === "1", { timeout: 20000 });
    await page.screenshot({ path: outPath, type: "png", clip: { x: 0, y: 0, width, height } });
    fs.rmSync(htmlPath, { force: true });
  } finally {
    await browser.close();
  }
}

async function launchBrowser() {
  return puppeteer.launch({
    executablePath: findChrome(),
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-gpu",
      "--hide-scrollbars",
      "--font-render-hinting=none",
      "--allow-file-access-from-files",
    ],
  });
}
