# Input format

chart-skill takes a CSV file or a small Markdown table. The first column is the category label. Each later column is a numeric series.

## CSV

```csv
# title: 2026 上半年各渠道销售额
# source: 示例数据，不是真实经营数字
# unit: 万元
渠道,销售额
直营店,186
电商,242
经销商,128
```

```bash
node bin/chart-skill.js render examples/zh-sales.csv --style editorial --size landscape --out out/
```

Comment lines may set `title`, `subtitle`, `source`, `unit`, `type`, `xlabel`, and `ylabel`.

Quoted fields are allowed: `"Portland, OR",12`.

## Markdown table

```markdown
# 门店周末客流

| 门店 | 周六 | 周日 |
| --- | ---: | ---: |
| 湖滨店 | 860 | 910 |
| 大学城 | 740 | 690 |
```

A leading `#` heading becomes the title when no `# title:` comment is present.

## Chart type

If you omit `--type`, the renderer chooses:

- `donut` when one series looks like a share of a whole
- `line` when labels look like months, weeks, quarters, or dates
- `stacked` when several series look like a composition
- `grouped` when there are two or more numeric columns
- `hbar` when labels are long or there are many rows
- `bar` otherwise

`--type` accepts `bar`, `hbar`, `line`, `grouped`, `donut`, `stacked`, or `auto`.

## Limits

- At most 24 rows
- At most 6 numeric columns
- Every series cell must be a number

## Styles

`editorial`, `ink`, `terminal`, `swiss`, `poster`, `night`, or `all`.

## Sizes

| Id | Pixels |
| --- | --- |
| `landscape` | 1600×900 |
| `square` | 1080×1080 |
| `vertical` | 1080×1440 |

## Outputs

Each render writes:

- `chart.png` — the designed image
- `chart.svg` — the same graphic as SVG, with fonts embedded
- `manifest.json` — type, style, size, and the callout text
