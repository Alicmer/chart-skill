import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { fromRoot } from "../src/paths.js";
import { pngSize } from "../src/png.js";
import { renderChart } from "../src/render.js";
import { SIZES } from "../src/styles.js";

test("render writes a PNG at the requested size", async () => {
  const size = SIZES.landscape;
  const out = fromRoot("out/test-render");
  const result = await renderChart({
    input: fromRoot("examples/zh-sales.csv"),
    style: "editorial",
    size: "landscape",
    out,
  });
  assert.equal(result.type, "bar");
  assert.ok(fs.existsSync(result.png));
  assert.ok(fs.statSync(result.png).size > 2000);
  const png = pngSize(result.png);
  assert.equal(png.width, size.width);
  assert.equal(png.height, size.height);
  assert.ok(fs.existsSync(result.svg));
  const svg = fs.readFileSync(result.svg, "utf8");
  assert.match(svg, /<svg/);
  assert.match(svg, /电商/);
});
