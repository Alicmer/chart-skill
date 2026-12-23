const META_KEYS = {
  title: "title",
  subtitle: "subtitle",
  source: "source",
  unit: "unit",
  type: "type",
  xlabel: "xlabel",
  ylabel: "ylabel",
  note: "note",
};

export function parseInput(raw, { filename = "" } = {}) {
  const text = String(raw ?? "")
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n");
  if (!text.trim()) {
    throw new Error("The input is empty. Pass a CSV file or a Markdown table.");
  }

  const extracted = extractMetaAndBody(text);
  const body = extracted.body.trim();
  if (!body) {
    throw new Error("The input has no table rows.");
  }

  const table = looksLikeMarkdownTable(body) ? parseMarkdownTable(body) : parseCsv(body);
  if (table.headers.length < 2) {
    throw new Error("Need at least two columns: a label column and one numeric column.");
  }
  if (!table.rows.length) {
    throw new Error("The table has headers but no data rows.");
  }

  const series = [];
  for (let col = 1; col < table.headers.length; col++) {
    const values = table.rows.map((row, rowIndex) => {
      const parsed = parseNumber(row[col]);
      if (parsed == null) {
        throw new Error(
          `Could not read a number in column "${table.headers[col]}" on data row ${rowIndex + 1}: ${JSON.stringify(row[col])}`
        );
      }
      return parsed;
    });
    series.push({ name: table.headers[col] || `Series ${col}`, values });
  }

  const labels = table.rows.map((row, index) => {
    const label = String(row[0] ?? "").trim();
    if (!label) throw new Error(`Row ${index + 1} is missing a label in the first column.`);
    return label;
  });

  const lang = detectLang(
    [extracted.meta.title, extracted.meta.subtitle, extracted.meta.source, ...table.headers, ...labels].join(" ")
  );

  const title =
    extracted.meta.title ||
    extracted.heading ||
    titleFromFilename(filename) ||
    (lang === "zh" ? table.headers[1] : table.headers[1]);

  return {
    title,
    subtitle: extracted.meta.subtitle || "",
    source: extracted.meta.source || extracted.meta.note || "",
    unit: extracted.meta.unit || inferUnit(table.headers, table.rows),
    xlabel: extracted.meta.xlabel || table.headers[0],
    ylabel: extracted.meta.ylabel || (series.length === 1 ? series[0].name : ""),
    requestedType: extracted.meta.type || "",
    headers: table.headers,
    labels,
    series,
    lang,
    rowCount: labels.length,
    seriesCount: series.length,
  };
}

export function detectLang(text) {
  const cjk = (String(text).match(/[\u3400-\u9fff]/g) || []).length;
  const latin = (String(text).match(/[A-Za-z]/g) || []).length;
  return cjk > latin * 0.3 ? "zh" : "en";
}

export function parseNumber(value) {
  if (value == null) return null;
  let text = String(value).trim();
  if (!text) return null;
  text = text
    .replace(/[,，]/g, "")
    .replace(/[%％]/g, "")
    .replace(/^[¥$€£￥]/, "")
    .replace(/[万亿千百十元块]$/u, "")
    .trim();
  if (!text) return null;
  if (!/^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?$/.test(text)) return null;
  const number = Number(text);
  return Number.isFinite(number) ? number : null;
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function extractMetaAndBody(text) {
  const meta = {};
  let heading = "";
  const kept = [];
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    const comment = trimmed.match(/^#\s*([A-Za-z]+)\s*[:：]\s*(.+)$/);
    if (comment && META_KEYS[comment[1].toLowerCase()]) {
      meta[META_KEYS[comment[1].toLowerCase()]] = comment[2].trim();
      continue;
    }
    if (trimmed.startsWith("#") && !trimmed.startsWith("#|") && !looksLikeMarkdownTable(trimmed)) {
      const headingText = trimmed.replace(/^#+\s*/, "").trim();
      if (headingText && !heading) heading = headingText;
      continue;
    }
    kept.push(line);
  }
  return { meta, heading, body: kept.join("\n") };
}

function looksLikeMarkdownTable(text) {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 2) return false;
  const pipeLines = lines.filter((line) => line.includes("|"));
  if (pipeLines.length < 2) return false;
  return lines.some((line) => /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line));
}

function parseMarkdownTable(text) {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && line.includes("|"));
  if (lines.length < 2) {
    throw new Error("The Markdown table needs a header row and at least one data row.");
  }
  const rows = lines
    .filter((line) => !/^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line))
    .map(splitMarkdownRow);
  if (rows.length < 2) {
    throw new Error("The Markdown table needs a header row and at least one data row.");
  }
  return normalizeTable(rows[0], rows.slice(1));
}

function splitMarkdownRow(line) {
  let text = line.trim();
  if (text.startsWith("|")) text = text.slice(1);
  if (text.endsWith("|")) text = text.slice(0, -1);
  return text.split("|").map((cell) => cell.trim());
}

function parseCsv(text) {
  const lines = text.split("\n").filter((line) => line.trim());
  if (!lines.length) throw new Error("The CSV has no rows.");
  const delimiter = detectDelimiter(lines[0]);
  const records = [];
  let current = "";
  for (const line of lines) {
    current = current ? `${current}\n${line}` : line;
    if (hasOpenQuote(current)) continue;
    records.push(parseCsvLine(current, delimiter));
    current = "";
  }
  if (current) records.push(parseCsvLine(current, delimiter));
  if (records.length < 2) {
    throw new Error("The CSV needs a header row and at least one data row.");
  }
  return normalizeTable(records[0], records.slice(1));
}

function detectDelimiter(headerLine) {
  const counts = [
    [",", countUnquoted(headerLine, ",")],
    ["\t", countUnquoted(headerLine, "\t")],
    [";", countUnquoted(headerLine, ";")],
  ];
  counts.sort((a, b) => b[1] - a[1]);
  return counts[0][1] > 0 ? counts[0][0] : ",";
}

function countUnquoted(line, delimiter) {
  let count = 0;
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (quoted && line[i + 1] === '"') i++;
      else quoted = !quoted;
    } else if (!quoted && char === delimiter) {
      count++;
    }
  }
  return count;
}

function hasOpenQuote(text) {
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '"') {
      if (quoted && text[i + 1] === '"') i++;
      else quoted = !quoted;
    }
  }
  return quoted;
}

function parseCsvLine(line, delimiter) {
  const cells = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (quoted) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        current += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === delimiter) {
      cells.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current.trim());
  return cells;
}

function normalizeTable(headers, rows) {
  const width = headers.length;
  const cleanHeaders = headers.map((header, index) => String(header || `Column ${index + 1}`).trim());
  const cleanRows = rows
    .map((row) => {
      const next = row.slice(0, width);
      while (next.length < width) next.push("");
      return next.map((cell) => String(cell ?? "").trim());
    })
    .filter((row) => row.some((cell) => cell));
  return { headers: cleanHeaders, rows: cleanRows };
}

function inferUnit(headers, rows) {
  const header = headers.slice(1).join(" ");
  const sample = rows[0]?.slice(1).join(" ") || "";
  if (/[%％]|percent|占比|比例/i.test(`${header} ${sample}`)) return "%";
  return "";
}

function titleFromFilename(filename) {
  if (!filename) return "";
  const base = String(filename).split(/[\\/]/).pop() || "";
  return base.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
}
