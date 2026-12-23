import path from "node:path";
import { fromRoot } from "../src/paths.js";
import { renderChart } from "../src/render.js";

const jobs = [
  { file: "examples/zh-sales.csv", style: "editorial", size: "landscape", name: "zh-editorial-landscape" },
  { file: "examples/en-trend.csv", style: "night", size: "square", name: "en-night-square" },
  { file: "examples/zh-share.csv", style: "poster", size: "vertical", name: "zh-poster-vertical" },
  { file: "examples/en-grouped.csv", style: "swiss", size: "landscape", name: "en-swiss-landscape" },
  { file: "examples/zh-regions.csv", style: "ink", size: "vertical", type: "hbar", name: "zh-ink-vertical" },
  { file: "examples/en-stacked.csv", style: "terminal", size: "square", name: "en-terminal-square" },
];

for (const job of jobs) {
  const result = await renderChart({
    input: fromRoot(job.file),
    style: job.style,
    size: job.size,
    type: job.type,
    out: fromRoot("out/demo", job.name),
  });
  console.log(`${job.name} -> ${path.relative(fromRoot(), result.outDir)}  ${result.type}`);
}
