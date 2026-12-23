import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { parseArgs } from "../src/cli.js";
import { fromRoot } from "../src/paths.js";
import { detectLang, parseInput, parseNumber } from "../src/parse.js";
import { CHART_TYPES, SIZE_IDS, STYLE_IDS } from "../src/styles.js";

test("bundled styles, sizes, and chart types cover the brief", () => {
  for (const id of ["editorial", "ink", "terminal", "swiss", "poster", "night"]) {
    assert.ok(STYLE_IDS.includes(id), id);
  }
  assert.ok(STYLE_IDS.length >= 6);
  assert.deepEqual(SIZE_IDS, ["landscape", "square", "vertical"]);
  for (const id of ["bar", "hbar", "line", "grouped", "donut"]) {
    assert.ok(CHART_TYPES.includes(id), id);
  }
});

test("parse a Chinese CSV with metadata comments", () => {
  const table = parseInput(fs.readFileSync(fromRoot("examples/zh-sales.csv"), "utf8"), {
    filename: "zh-sales.csv",
  });
  assert.equal(table.lang, "zh");
  assert.equal(table.title, "2026 上半年各渠道销售额");
  assert.equal(table.unit, "万元");
  assert.deepEqual(table.labels, ["直营店", "电商", "经销商", "企业客户", "海外"]);
  assert.equal(table.series[0].name, "销售额");
  assert.deepEqual(table.series[0].values, [186, 242, 128, 97, 64]);
  assert.match(table.source, /示例数据/);
});

test("parse an English CSV and quoted fields", () => {
  const table = parseInput(
    `# title: Quoted cities\nCity,Sales\n"Portland, OR",12\n"Austin",9\n`,
    { filename: "quoted.csv" }
  );
  assert.equal(table.lang, "en");
  assert.equal(table.labels[0], "Portland, OR");
  assert.deepEqual(table.series[0].values, [12, 9]);
});

test("parse a Markdown table and a heading title", () => {
  const table = parseInput(fs.readFileSync(fromRoot("examples/zh-table.md"), "utf8"), {
    filename: "zh-table.md",
  });
  assert.equal(table.title, "门店周末客流");
  assert.equal(table.seriesCount, 2);
  assert.equal(table.labels[2], "高铁站");
  assert.deepEqual(table.series[1].values, [910, 690, 1020, 455]);
});

test("parse numbers with commas, percents, and currency marks", () => {
  assert.equal(parseNumber("1,234"), 1234);
  assert.equal(parseNumber("12.5%"), 12.5);
  assert.equal(parseNumber("¥186"), 186);
  assert.equal(parseNumber("not-a-number"), null);
});

test("reject empty input, a single column, and a bad number", () => {
  assert.throws(() => parseInput("   "), /empty/);
  assert.throws(() => parseInput("only\nlabels\n"), /two columns/);
  assert.throws(() => parseInput("name,value\nA,nope\n"), /Could not read a number/);
});

test("detect language from mixed copy", () => {
  assert.equal(detectLang("渠道销售额"), "zh");
  assert.equal(detectLang("Revenue by channel"), "en");
});

test("CLI accepts a file, style, size, and type", () => {
  const options = parseArgs([
    "examples/zh-sales.csv",
    "--style",
    "editorial",
    "--size",
    "landscape",
    "--type",
    "bar",
    "--out",
    "out/",
  ]);
  assert.equal(options.style, "editorial");
  assert.equal(options.size, "landscape");
  assert.equal(options.type, "bar");
  assert.ok(options.input.endsWith("examples/zh-sales.csv"));
});
