import fs from "node:fs";
import path from "node:path";
import { fromRoot } from "./paths.js";

const FACES = [
  ["Noto Sans SC", "NotoSansSC-Regular.woff2", 400],
  ["Noto Sans SC", "NotoSansSC-Bold.woff2", 700],
  ["Noto Serif SC", "NotoSerifSC-Regular.woff2", 400],
  ["Noto Serif SC", "NotoSerifSC-Bold.woff2", 700],
  ["LXGW WenKai", "LXGWWenKai-Regular.woff2", 400],
  ["Newsreader", "Newsreader-Regular.woff2", 400],
  ["Newsreader", "Newsreader-SemiBold.woff2", 600],
  ["Outfit", "Outfit-Regular.woff2", 400],
  ["Outfit", "Outfit-SemiBold.woff2", 600],
  ["IBM Plex Mono", "IBMPlexMono-Regular.woff2", 400],
  ["IBM Plex Mono", "IBMPlexMono-SemiBold.woff2", 600],
  ["Fraunces", "Fraunces-SemiBold.woff2", 600],
  ["Source Serif 4", "SourceSerif4-SemiBold.woff2", 600],
];

const STYLE_FAMILIES = {
  editorial: ["Noto Serif SC", "Newsreader", "Source Serif 4", "Noto Sans SC", "Outfit", "IBM Plex Mono"],
  ink: ["Noto Serif SC", "Fraunces", "Noto Sans SC", "Outfit", "IBM Plex Mono"],
  terminal: ["IBM Plex Mono", "Noto Sans SC"],
  swiss: ["Outfit", "Noto Sans SC", "IBM Plex Mono"],
  poster: ["Noto Sans SC", "Outfit", "IBM Plex Mono"],
  night: ["Noto Serif SC", "Newsreader", "Noto Sans SC", "Outfit", "IBM Plex Mono"],
};

export function fontFaceCss({ embed = false, styleId = "" } = {}) {
  const allow = styleId && STYLE_FAMILIES[styleId] ? new Set(STYLE_FAMILIES[styleId]) : null;
  return FACES.filter(([family]) => !allow || allow.has(family))
    .map(([family, file, weight]) => {
      const href = embed ? fontDataUrl(file) : pathToFileUrl(fromRoot("fonts", file));
      return `@font-face{font-family:"${family}";src:url("${href}") format("woff2");font-weight:${weight};font-style:normal;font-display:block;}`;
    })
    .join("\n");
}

export function fontDataUrl(file) {
  const buf = fs.readFileSync(fromRoot("fonts", file));
  return `data:font/woff2;base64,${buf.toString("base64")}`;
}

export function pathToFileUrl(absPath) {
  const resolved = path.resolve(absPath).replace(/\\/g, "/");
  return encodeURI(`file://${resolved.startsWith("/") ? "" : "/"}${resolved}`);
}
