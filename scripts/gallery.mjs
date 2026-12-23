import fs from "node:fs";
import path from "node:path";
import { fromRoot } from "../src/paths.js";
import { renderChart, writeContactSheet } from "../src/render.js";

const galleryDir = fromRoot("docs/gallery");
fs.mkdirSync(galleryDir, { recursive: true });

const jobs = [
  { file: "examples/zh-sales.csv", style: "editorial", size: "landscape", label: "bar · editorial · zh" },
  { file: "examples/en-revenue.csv", style: "swiss", size: "square", label: "bar · swiss · en" },
  { file: "examples/zh-regions.csv", style: "ink", size: "vertical", type: "hbar", label: "hbar · ink · zh" },
  { file: "examples/en-trend.csv", style: "night", size: "landscape", label: "line · night · en" },
  { file: "examples/zh-trend.csv", style: "terminal", size: "square", label: "line · terminal · zh" },
  { file: "examples/en-grouped.csv", style: "editorial", size: "landscape", label: "grouped · editorial · en" },
  { file: "examples/zh-share.csv", style: "poster", size: "square", label: "donut · poster · zh" },
  { file: "examples/en-stacked.csv", style: "night", size: "vertical", label: "stacked · night · en" },
  { file: "examples/zh-table.md", style: "swiss", size: "landscape", label: "grouped · swiss · zh" },
];

const posters = [];
for (const job of jobs) {
  const result = await renderChart({
    input: fromRoot(job.file),
    style: job.style,
    size: job.size,
    type: job.type,
    out: fromRoot("out/gallery", job.label.replace(/[^\w]+/g, "-")),
  });
  posters.push({ png: result.png, label: job.label });
  console.log(`gallery  ${job.label}  ${result.type}`);
}

await writeContactSheet({
  title: "chart-skill  ·  types and styles",
  posters,
  outPath: path.join(galleryDir, "contact-sheet.png"),
});

console.log("wrote docs/gallery/contact-sheet.png");
