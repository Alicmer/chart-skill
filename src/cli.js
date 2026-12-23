import path from "node:path";
import { renderChart } from "./render.js";
import { CHART_TYPES, SIZE_IDS, SIZES, STYLE_IDS, STYLES } from "./styles.js";

export async function main(argv) {
  const [command, ...rest] = argv;
  if (!command || command === "-h" || command === "--help") {
    printHelp();
    return;
  }
  if (command === "list" || command === "styles") {
    for (const id of STYLE_IDS) {
      console.log(`${id.padEnd(12)} ${STYLES[id].summary}`);
    }
    console.log("");
    for (const id of SIZE_IDS) {
      console.log(`${id.padEnd(12)} ${SIZES[id].label}`);
    }
    console.log("");
    console.log(`types        ${CHART_TYPES.join(", ")}, auto`);
    return;
  }
  if (command !== "render") {
    throw new Error(`Unknown command "${command}". Use render, list, or styles.`);
  }

  const options = parseArgs(rest);
  if (!options.input) {
    throw new Error(
      "Pass a CSV or Markdown table: chart-skill render examples/zh-sales.csv --style editorial --size landscape --out out/"
    );
  }

  const result = await renderChart(options);
  if (result.style === "all") {
    for (const item of result.results) printResult(item);
    return;
  }
  printResult(result);
}

export function parseArgs(argv) {
  const options = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--out" || arg === "-o") options.out = argv[++i];
    else if (arg === "--style" || arg === "-s") options.style = argv[++i];
    else if (arg === "--size") options.size = argv[++i];
    else if (arg === "--type" || arg === "-t") options.type = argv[++i];
    else if (arg === "--title") options.title = argv[++i];
    else if (arg === "--source") options.source = argv[++i];
    else if (arg === "--unit") options.unit = argv[++i];
    else if (arg.startsWith("-")) throw new Error(`Unknown option ${arg}`);
    else if (!options.input) options.input = path.resolve(arg);
    else throw new Error(`Unexpected argument ${arg}`);
  }
  return options;
}

function printResult(result) {
  console.log(`Wrote ${result.manifest.type} ${result.manifest.style} ${result.manifest.size} to ${result.outDir}`);
  console.log(`PNG    ${result.png}`);
  console.log(`SVG    ${result.svg}`);
  if (result.overflow && result.overflow.length) {
    console.error(`Warning: ${result.overflow.length} label(s) sit close to the canvas edge.`);
  }
}

function printHelp() {
  console.log(`chart-skill — designed charts from a CSV or a small Markdown table

Usage:
  node bin/chart-skill.js render examples/zh-sales.csv --style editorial --size landscape --out out/
  node bin/chart-skill.js render examples/en-trend.csv --type line --style night --size square --out out/trend
  node bin/chart-skill.js render examples/zh-share.csv --style poster --size vertical --out out/share
  node bin/chart-skill.js list

Styles:
  ${STYLE_IDS.join(", ")}, all

Sizes:
  ${SIZE_IDS.join(", ")}

Types:
  ${CHART_TYPES.join(", ")}, auto
`);
}
