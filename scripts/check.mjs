import fs from "node:fs";
import { fromRoot } from "../src/paths.js";
import { pngSize } from "../src/png.js";
import { renderChart } from "../src/render.js";
import { SIZES } from "../src/styles.js";

const jobs = [
  { file: "examples/zh-sales.csv", style: "editorial", size: "landscape", type: "bar" },
  { file: "examples/en-trend.csv", style: "night", size: "square", type: "line" },
  { file: "examples/zh-share.csv", style: "poster", size: "vertical", type: "donut" },
  { file: "examples/en-grouped.csv", style: "swiss", size: "landscape", type: "grouped" },
];

let failed = 0;

for (const job of jobs) {
  const size = SIZES[job.size];
  const out = fromRoot("out/check", `${job.style}-${job.size}`);
  try {
    const result = await renderChart({
      input: fromRoot(job.file),
      style: job.style,
      size: job.size,
      type: job.type,
      out,
    });
    if (!fs.existsSync(result.png) || fs.statSync(result.png).size < 2000) {
      throw new Error("missing or tiny PNG");
    }
    const png = pngSize(result.png);
    if (png.width !== size.width || png.height !== size.height) {
      throw new Error(`PNG is ${png.width}x${png.height}`);
    }
    if (result.overflow && result.overflow.length) {
      throw new Error(`labels overflow: ${result.overflow.join(" | ")}`);
    }
    console.log(`ok  ${job.type} ${job.style} ${job.size}  ${size.width}x${size.height}`);
  } catch (error) {
    failed++;
    console.error(`fail  ${job.type} ${job.style} ${job.size}  ${error.message}`);
  }
}

if (failed) {
  console.error(`${failed} render check(s) failed`);
  process.exit(1);
}

console.log("render checks passed");
