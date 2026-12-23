export const STYLES = {
  editorial: {
    id: "editorial",
    label: "Editorial",
    summary: "Warm paper, serif headline, ink bars, magazine rules",
    bg: "#efe6d4",
    fg: "#1c1712",
    muted: "#6b5b48",
    accent: "#9c2f2f",
    highlight: "#9c2f2f",
    panel: "#e4d8c4",
    grid: "rgba(28,23,18,0.14)",
    axis: "#1c1712",
    series: ["#2a241c", "#9c2f2f", "#3d5c4a", "#8a6232", "#3a4d6b", "#6b3d52"],
    fontTitle: '"Noto Serif SC", "Newsreader", "Source Serif 4", serif',
    fontBody: '"Noto Sans SC", "Outfit", sans-serif',
    fontMono: '"IBM Plex Mono", "Noto Sans SC", monospace',
    titleWeight: 700,
    bodyWeight: 600,
    barRadius: 0,
    kickerZh: "数据札记",
    kickerEn: "DATA NOTE",
    dark: false,
    decor: "editorial",
  },
  ink: {
    id: "ink",
    label: "Ink",
    summary: "Print-shop black on warm stock, heavy bars, no gloss",
    bg: "#f4f0e6",
    fg: "#111111",
    muted: "#5c564c",
    accent: "#111111",
    highlight: "#9c2f2f",
    panel: "#e7e1d4",
    grid: "rgba(17,17,17,0.12)",
    axis: "#111111",
    series: ["#111111", "#4a453c", "#7a7368", "#2c2c2c", "#5a5348", "#8d8578"],
    fontTitle: '"Noto Serif SC", "Fraunces", serif',
    fontBody: '"Noto Sans SC", "Outfit", sans-serif',
    fontMono: '"IBM Plex Mono", "Noto Sans SC", monospace',
    titleWeight: 700,
    bodyWeight: 700,
    barRadius: 0,
    kickerZh: "墨稿",
    kickerEn: "INK PLATE",
    dark: false,
    decor: "ink",
  },
  terminal: {
    id: "terminal",
    label: "Terminal",
    summary: "Phosphor green on near-black, monospace labels, scan lines",
    bg: "#07140c",
    fg: "#d4ffd0",
    muted: "#7dbe78",
    accent: "#3dff7a",
    highlight: "#f0e27a",
    panel: "#0d2214",
    grid: "rgba(61,255,122,0.16)",
    axis: "#3dff7a",
    series: ["#3dff7a", "#c8f56a", "#7ad0c6", "#f0e27a", "#9ad0ff", "#f0a0c0"],
    fontTitle: '"IBM Plex Mono", "Noto Sans SC", monospace',
    fontBody: '"IBM Plex Mono", "Noto Sans SC", monospace',
    fontMono: '"IBM Plex Mono", "Noto Sans SC", monospace',
    titleWeight: 600,
    bodyWeight: 600,
    barRadius: 0,
    kickerZh: "终端读数",
    kickerEn: "TTY READOUT",
    dark: true,
    decor: "terminal",
  },
  swiss: {
    id: "swiss",
    label: "Swiss",
    summary: "White field, grotesque type, black bars, one red accent",
    bg: "#ffffff",
    fg: "#111111",
    muted: "#5a5a5a",
    accent: "#e10600",
    highlight: "#e10600",
    panel: "#f2f2f2",
    grid: "rgba(17,17,17,0.12)",
    axis: "#111111",
    series: ["#111111", "#e10600", "#4d4d4d", "#8a8a8a", "#2b2b2b", "#c44b45"],
    fontTitle: '"Outfit", "Noto Sans SC", sans-serif',
    fontBody: '"Outfit", "Noto Sans SC", sans-serif',
    fontMono: '"IBM Plex Mono", "Noto Sans SC", monospace',
    titleWeight: 600,
    bodyWeight: 600,
    barRadius: 0,
    kickerZh: "图表",
    kickerEn: "CHART",
    dark: false,
    decor: "swiss",
  },
  poster: {
    id: "poster",
    label: "Poster",
    summary: "Saturated field, huge type, chunky high-contrast bars",
    bg: "#f0b429",
    fg: "#16120a",
    muted: "#5a4310",
    accent: "#16120a",
    highlight: "#9c2f12",
    panel: "#f6c85a",
    grid: "rgba(22,18,10,0.16)",
    axis: "#16120a",
    series: ["#16120a", "#9c2f12", "#1f4d3a", "#1d3557", "#6b2d5b", "#3d2b1f"],
    fontTitle: '"Noto Sans SC", "Outfit", sans-serif',
    fontBody: '"Noto Sans SC", "Outfit", sans-serif',
    fontMono: '"IBM Plex Mono", "Noto Sans SC", monospace',
    titleWeight: 700,
    bodyWeight: 700,
    barRadius: 0,
    kickerZh: "海报图",
    kickerEn: "POSTER",
    dark: false,
    decor: "poster",
  },
  night: {
    id: "night",
    label: "Night",
    summary: "Deep navy, cream type, gold marks, quiet grid",
    bg: "#101826",
    fg: "#f3ead6",
    muted: "#9aadc4",
    accent: "#e2b15a",
    highlight: "#e2b15a",
    panel: "#182334",
    grid: "rgba(243,234,214,0.12)",
    axis: "#e2b15a",
    series: ["#e2b15a", "#7ad0c6", "#f0d7a2", "#8fb4e8", "#e08a6a", "#c9b48a"],
    fontTitle: '"Noto Serif SC", "Newsreader", serif',
    fontBody: '"Noto Sans SC", "Outfit", sans-serif',
    fontMono: '"IBM Plex Mono", "Noto Sans SC", monospace',
    titleWeight: 700,
    bodyWeight: 600,
    barRadius: 2,
    kickerZh: "夜刊",
    kickerEn: "NIGHT EDITION",
    dark: true,
    decor: "night",
  },
};

export const STYLE_IDS = Object.keys(STYLES);

export const SIZES = {
  landscape: { id: "landscape", width: 1600, height: 900, label: "1600×900" },
  square: { id: "square", width: 1080, height: 1080, label: "1080×1080" },
  vertical: { id: "vertical", width: 1080, height: 1440, label: "1080×1440" },
};

export const SIZE_IDS = Object.keys(SIZES);

export const CHART_TYPES = ["bar", "hbar", "line", "grouped", "donut", "stacked"];

export const TYPE_ALIASES = {
  bar: "bar",
  column: "bar",
  columns: "bar",
  hbar: "hbar",
  horizontal: "hbar",
  "horizontal-bar": "hbar",
  barh: "hbar",
  line: "line",
  grouped: "grouped",
  "grouped-bar": "grouped",
  group: "grouped",
  donut: "donut",
  doughnut: "donut",
  pie: "donut",
  stacked: "stacked",
  share: "stacked",
  "stacked-share": "stacked",
};

export function resolveStyle(name) {
  const id = String(name || "editorial").trim().toLowerCase();
  if (id === "all") return "all";
  if (!STYLES[id]) {
    throw new Error(`Unknown style "${name}". Use one of: ${STYLE_IDS.join(", ")}, all`);
  }
  return id;
}

export function resolveSize(name) {
  const id = String(name || "landscape").trim().toLowerCase();
  if (!SIZES[id]) {
    throw new Error(`Unknown size "${name}". Use one of: ${SIZE_IDS.join(", ")}`);
  }
  return SIZES[id];
}

export function resolveType(name) {
  if (name == null || name === "" || name === "auto") return "auto";
  const id = TYPE_ALIASES[String(name).trim().toLowerCase()];
  if (!id) {
    throw new Error(`Unknown chart type "${name}". Use one of: ${CHART_TYPES.join(", ")}, auto`);
  }
  return id;
}
