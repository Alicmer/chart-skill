import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { buildCallout, chooseChartType, inferChartType, labelsLookTemporal } from "../src/infer.js";
import { fromRoot } from "../src/paths.js";
import { parseInput } from "../src/parse.js";

function load(name) {
  return parseInput(fs.readFileSync(fromRoot("examples", name), "utf8"), { filename: name });
}

test("short category sales choose a vertical bar", () => {
  assert.equal(inferChartType(load("zh-sales.csv")), "bar");
  assert.equal(inferChartType(load("en-revenue.csv")), "bar");
});

test("month and week labels choose a line", () => {
  assert.equal(inferChartType(load("zh-trend.csv")), "line");
  assert.equal(inferChartType(load("en-trend.csv")), "line");
  assert.equal(labelsLookTemporal(["1月", "2月", "3月", "4月"]), true);
  assert.equal(labelsLookTemporal(["Retail", "Online", "Export"]), false);
});

test("share tables choose a donut", () => {
  assert.equal(inferChartType(load("zh-share.csv")), "donut");
  assert.equal(inferChartType(load("en-share.csv")), "donut");
});

test("two or more numeric columns choose grouped or stacked", () => {
  assert.equal(inferChartType(load("en-grouped.csv")), "grouped");
  assert.equal(inferChartType(load("zh-grouped.csv")), "grouped");
  assert.equal(inferChartType(load("zh-table.md")), "grouped");
  assert.equal(inferChartType(load("en-stacked.csv")), "stacked");
});

test("long labels choose a horizontal bar", () => {
  const table = parseInput("name,value\nNorth America wholesale,12\nLatin America retail,9\n", {
    filename: "long.csv",
  });
  assert.equal(inferChartType(table), "hbar");
});

test("--type overrides the automatic choice", () => {
  const table = load("zh-sales.csv");
  assert.equal(chooseChartType(table, "hbar"), "hbar");
  assert.equal(chooseChartType(table, "line"), "line");
  assert.equal(chooseChartType(table, "auto"), "bar");
});

test("grouped type needs two numeric columns", () => {
  assert.throws(() => chooseChartType(load("zh-sales.csv"), "grouped"), /two numeric columns/);
});

test("callouts use only numbers from the table", () => {
  const sales = load("zh-sales.csv");
  const bar = buildCallout(sales, "bar");
  assert.match(bar.text, /电商/);
  assert.match(bar.text, /242/);
  assert.equal(bar.value, 242);

  const trend = load("en-trend.csv");
  const line = buildCallout(trend, "line");
  assert.match(line.text, /120/);
  assert.match(line.text, /261/);
  assert.equal(line.delta, 141);

  const share = load("zh-share.csv");
  const donut = buildCallout(share, "donut");
  assert.match(donut.text, /搜索/);
  assert.match(donut.text, /46%/);
});
