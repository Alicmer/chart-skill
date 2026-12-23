import { resolveType } from "./styles.js";

const MONTHS = new Set(
  [
    "jan",
    "january",
    "feb",
    "february",
    "mar",
    "march",
    "apr",
    "april",
    "may",
    "jun",
    "june",
    "jul",
    "july",
    "aug",
    "august",
    "sep",
    "sept",
    "september",
    "oct",
    "october",
    "nov",
    "november",
    "dec",
    "december",
    "一月",
    "二月",
    "三月",
    "四月",
    "五月",
    "六月",
    "七月",
    "八月",
    "九月",
    "十月",
    "十一月",
    "十二月",
    "1月",
    "2月",
    "3月",
    "4月",
    "5月",
    "6月",
    "7月",
    "8月",
    "9月",
    "10月",
    "11月",
    "12月",
  ].map((item) => item.toLowerCase())
);

export function chooseChartType(table, requested) {
  const explicit = resolveType(requested || table.requestedType || "auto");
  if (explicit !== "auto") {
    assertTypeFits(table, explicit);
    return explicit;
  }
  return inferChartType(table);
}

export function inferChartType(table) {
  const seriesCount = table.seriesCount;
  const n = table.rowCount;
  const labels = table.labels;

  if (seriesCount >= 2) {
    return looksLikeComposition(table) ? "stacked" : "grouped";
  }

  if (looksLikeShare(table)) return "donut";
  if (labelsLookTemporal(labels) && n >= 3) return "line";
  if (labelsAreLong(labels) || n > 8) return "hbar";
  return "bar";
}

export function buildCallout(table, type) {
  if (!table.rowCount) return null;

  if (type === "donut" || type === "stacked") {
    const shares = compositionShares(table);
    if (!shares.length) return null;
    const top = shares.reduce((best, item) => (item.share > best.share ? item : best), shares[0]);
    const pct = formatShare(top.share);
    const text =
      table.lang === "zh"
        ? `${top.label} 占 ${pct}`
        : `${top.label} is ${pct} of the total`;
    return { kind: "share", index: top.index, label: top.label, value: top.value, share: top.share, text };
  }

  if (type === "line") {
    const values = table.series[0].values;
    if (values.length < 2) return null;
    const first = values[0];
    const last = values[values.length - 1];
    const delta = last - first;
    if (delta === 0) {
      const peak = maxIndex(values);
      const text =
        table.lang === "zh"
          ? `峰值 ${table.labels[peak]} ${formatNumber(values[peak])}`
          : `Peak ${table.labels[peak]} ${formatNumber(values[peak])}`;
      return { kind: "peak", index: peak, label: table.labels[peak], value: values[peak], text };
    }
    const directionZh = delta > 0 ? "上升" : "下降";
    const directionEn = delta > 0 ? "up" : "down";
    const text =
      table.lang === "zh"
        ? `从 ${table.labels[0]} ${formatNumber(first)} 到 ${table.labels[values.length - 1]} ${formatNumber(last)}，${directionZh} ${formatNumber(Math.abs(delta))}`
        : `From ${table.labels[0]} ${formatNumber(first)} to ${table.labels[values.length - 1]} ${formatNumber(last)}, ${directionEn} ${formatNumber(Math.abs(delta))}`;
    return {
      kind: "change",
      index: values.length - 1,
      label: table.labels[values.length - 1],
      value: last,
      delta,
      text,
    };
  }

  if (type === "grouped") {
    let best = { series: 0, row: 0, value: table.series[0].values[0] };
    table.series.forEach((series, seriesIndex) => {
      series.values.forEach((value, rowIndex) => {
        if (value > best.value) best = { series: seriesIndex, row: rowIndex, value };
      });
    });
    const seriesName = table.series[best.series].name;
    const label = table.labels[best.row];
    const text =
      table.lang === "zh"
        ? `最高 ${label} · ${seriesName} ${formatNumber(best.value)}`
        : `Highest ${label} · ${seriesName} ${formatNumber(best.value)}`;
    return { kind: "max", index: best.row, series: best.series, label, value: best.value, text };
  }

  const values = table.series[0].values;
  const index = maxIndex(values);
  const label = table.labels[index];
  const value = values[index];
  const text =
    table.lang === "zh"
      ? `最高 ${label} ${formatNumber(value)}${table.unit ? ` ${table.unit}` : ""}`
      : `Highest ${label} ${formatNumber(value)}${table.unit ? ` ${table.unit}` : ""}`;
  return { kind: "max", index, label, value, text };
}

export function labelsLookTemporal(labels) {
  if (!labels.length) return false;
  const hits = labels.filter((label) => isTemporalLabel(label)).length;
  return hits >= Math.ceil(labels.length * 0.7);
}

export function isTemporalLabel(label) {
  const text = String(label).trim();
  const lower = text.toLowerCase();
  if (MONTHS.has(lower)) return true;
  if (/^(?:q[1-4]|[1-4]季度|第[一二三四1-4]季度)$/i.test(text)) return true;
  if (/^(?:19|20)\d{2}$/.test(text)) return true;
  if (/^(?:19|20)\d{2}[-/.年](?:0?[1-9]|1[0-2])(?:[-/.月](?:0?[1-9]|[12]\d|3[01])日?)?$/.test(text)) return true;
  if (/^(?:0?[1-9]|1[0-2])[-/](?:0?[1-9]|[12]\d|3[01])$/.test(text)) return true;
  if (/^(?:week|wk|w)\s*\d{1,2}$/i.test(text)) return true;
  if (/^第?\d{1,2}周$/.test(text)) return true;
  return false;
}

function looksLikeShare(table) {
  const values = table.series[0].values;
  if (values.length < 2 || values.length > 8) return false;
  if (values.some((value) => value < 0)) return false;
  const sum = values.reduce((total, value) => total + value, 0);
  const headerText = `${table.headers.join(" ")} ${table.unit} ${table.ylabel} ${table.title}`;
  const namedShare = /share|percent|%|％|占比|比例|份额|构成/i.test(headerText);
  if (Math.abs(sum - 100) <= 1.5) return true;
  if (Math.abs(sum - 1) <= 0.02) return true;
  if (namedShare && sum > 0 && values.every((value) => value <= 100)) return true;
  return false;
}

function looksLikeComposition(table) {
  const headerText = `${table.headers.join(" ")} ${table.unit} ${table.title}`;
  const namedShare = /share|percent|%|％|占比|比例|份额|构成/i.test(headerText);
  const rowSums = table.labels.map((_, rowIndex) =>
    table.series.reduce((total, series) => total + series.values[rowIndex], 0)
  );
  const allNear100 = rowSums.every((sum) => Math.abs(sum - 100) <= 1.5);
  const allNear1 = rowSums.every((sum) => Math.abs(sum - 1) <= 0.02);
  if (allNear100 || allNear1) return true;
  if (namedShare && table.series.every((series) => series.values.every((value) => value >= 0))) return true;
  return false;
}

function compositionShares(table) {
  if (table.seriesCount === 1) {
    const values = table.series[0].values;
    const sum = values.reduce((total, value) => total + value, 0);
    if (sum <= 0) return [];
    return table.labels.map((label, index) => ({
      index,
      label,
      value: values[index],
      share: values[index] / sum,
    }));
  }
  const totals = table.series.map((series) => ({
    name: series.name,
    value: series.values.reduce((total, value) => total + value, 0),
  }));
  const sum = totals.reduce((total, item) => total + item.value, 0);
  if (sum <= 0) return [];
  return totals.map((item, index) => ({
    index,
    label: item.name,
    value: item.value,
    share: item.value / sum,
  }));
}

function labelsAreLong(labels) {
  return labels.some((label) => {
    const chars = [...label];
    const cjk = chars.filter((char) => /[\u3400-\u9fff]/.test(char)).length;
    if (cjk >= 6) return true;
    return chars.length > 12;
  });
}

function maxIndex(values) {
  let index = 0;
  for (let i = 1; i < values.length; i++) {
    if (values[i] > values[index]) index = i;
  }
  return index;
}

function formatNumber(value) {
  if (Number.isInteger(value)) return String(value);
  return String(Math.round(value * 100) / 100);
}

function formatShare(share) {
  const pct = share * 100;
  const rounded = Math.abs(pct - Math.round(pct)) < 0.05 ? String(Math.round(pct)) : pct.toFixed(1);
  return `${rounded}%`;
}

function assertTypeFits(table, type) {
  if ((type === "grouped" || type === "stacked") && table.seriesCount < 2) {
    throw new Error(`Chart type "${type}" needs at least two numeric columns.`);
  }
  if ((type === "donut" || type === "bar" || type === "hbar" || type === "line") && table.seriesCount > 1 && type !== "line") {
    if (type === "donut") {
      throw new Error('Chart type "donut" needs one numeric column. Use grouped or stacked for several series.');
    }
  }
  if (type === "donut" && table.series[0].values.some((value) => value < 0)) {
    throw new Error("A donut chart needs non-negative values.");
  }
  if (table.rowCount > 24) {
    throw new Error("Keep the table to at most 24 rows so labels stay readable.");
  }
  if (table.seriesCount > 6) {
    throw new Error("Keep the table to at most 6 numeric columns.");
  }
}
