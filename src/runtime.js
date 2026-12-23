/* Browser runtime: draws one designed chart into #chart. */
(function () {
  const spec = window.CHART_SPEC;
  const svg = document.getElementById("chart");
  const NS = "http://www.w3.org/2000/svg";
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  const W = spec.width;
  const H = spec.height;
  const style = spec.style;
  const table = spec.table;
  const type = spec.type;
  const callout = spec.callout;

  function el(name, attrs, parent) {
    const node = document.createElementNS(NS, name);
    if (attrs) {
      for (const [key, value] of Object.entries(attrs)) {
        if (value != null) node.setAttribute(key, String(value));
      }
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function addText(parent, content, attrs) {
    const node = el("text", attrs, parent);
    node.textContent = content == null ? "" : String(content);
    return node;
  }

  function fontCss(family, weight, size) {
    return `${weight} ${size}px ${family}`;
  }

  function measure(text, family, weight, size) {
    ctx.font = fontCss(family, weight, size);
    return ctx.measureText(String(text)).width;
  }

  function isCjk(char) {
    return /[\u3400-\u9fff]/.test(char);
  }

  function wrapLabel(text, family, weight, size, maxWidth, maxLines) {
    const source = String(text);
    if (measure(source, family, weight, size) <= maxWidth) return [source];
    const chars = [...source];
    const lines = [];
    let current = "";
    const tokens = tokenize(source);
    for (const token of tokens) {
      const next = current + token;
      if (current && measure(next, family, weight, size) > maxWidth) {
        lines.push(current.trim());
        current = token.trimStart();
        if (lines.length === maxLines - 1) break;
      } else {
        current = next;
      }
    }
    const used = lines.join("").length;
    let rest = current;
    if (lines.length === maxLines - 1) {
      rest = tokens.join("").slice(lines.join("").replace(/\s+/g, "").length ? used : 0);
      rest = source.slice(lines.reduce((n, line) => n + line.length, 0)).trim();
    }
    if (rest) {
      if (measure(rest, family, weight, size) <= maxWidth) lines.push(rest);
      else {
        let clipped = rest;
        while (clipped && measure(clipped + "…", family, weight, size) > maxWidth) {
          clipped = [...clipped].slice(0, -1).join("");
        }
        lines.push((clipped || rest.slice(0, 1)) + (clipped.length < rest.length ? "…" : ""));
      }
    }
    return lines.filter(Boolean).slice(0, maxLines);
  }

  function tokenize(text) {
    const tokens = [];
    const re = /[\u3400-\u9fff]|[A-Za-z0-9]+(?:[.'’-][A-Za-z0-9]+)*|\s+|./gu;
    let match;
    while ((match = re.exec(String(text)))) tokens.push(match[0]);
    return tokens;
  }

  function formatNumber(value) {
    const abs = Math.abs(value);
    if (abs >= 10000 && Number.isInteger(value)) return value.toLocaleString("en-US");
    if (Number.isInteger(value)) return String(value);
    const rounded = Math.round(value * 100) / 100;
    return String(rounded);
  }

  function niceMax(max) {
    if (!(max > 0)) return 1;
    const padded = max * 1.08;
    const exp = Math.floor(Math.log10(padded));
    const base = 10 ** exp;
    const f = padded / base;
    const steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
    for (const step of steps) {
      if (f <= step + 1e-9) return step * base;
    }
    return 10 * base;
  }

  function ticksFor(max) {
    const top = niceMax(max);
    const divisions = top % 5 === 0 ? 5 : 4;
    const step = top / divisions;
    const ticks = [];
    for (let i = 0; i <= divisions; i++) ticks.push(step * i);
    return { top, ticks };
  }

  function seriesMax() {
    let max = 0;
    for (const series of table.series) {
      for (const value of series.values) max = Math.max(max, value);
    }
    return max;
  }

  function stackedMax() {
    let max = 0;
    for (let i = 0; i < table.labels.length; i++) {
      let sum = 0;
      for (const series of table.series) sum += Math.max(0, series.values[i]);
      max = Math.max(max, sum);
    }
    return max;
  }

  function drawDecor(root) {
    el("rect", { x: 0, y: 0, width: W, height: H, fill: style.bg }, root);
    if (style.decor === "editorial") {
      el("rect", { x: 0, y: 0, width: 14, height: H, fill: style.accent }, root);
      el("rect", { x: 48, y: 36, width: 72, height: 6, fill: style.accent }, root);
    } else if (style.decor === "ink") {
      el("rect", {
        x: 22,
        y: 22,
        width: W - 44,
        height: H - 44,
        fill: "none",
        stroke: style.fg,
        "stroke-width": 4,
      }, root);
      el("rect", { x: 36, y: 36, width: W - 72, height: H - 72, fill: "none", stroke: style.fg, "stroke-width": 1 }, root);
    } else if (style.decor === "terminal") {
      for (let y = 0; y < H; y += 4) {
        el("rect", { x: 0, y, width: W, height: 1, fill: "rgba(61,255,122,0.035)" }, root);
      }
      const m = 28;
      const arm = 28;
      const corners = [
        [m, m, 1, 1],
        [W - m, m, -1, 1],
        [m, H - m, 1, -1],
        [W - m, H - m, -1, -1],
      ];
      for (const [x, y, sx, sy] of corners) {
        el("path", {
          d: `M ${x} ${y + sy * arm} L ${x} ${y} L ${x + sx * arm} ${y}`,
          fill: "none",
          stroke: style.accent,
          "stroke-width": 3,
        }, root);
      }
    } else if (style.decor === "swiss") {
      el("rect", { x: 0, y: 0, width: W, height: 16, fill: style.fg }, root);
      el("rect", { x: 48, y: 40, width: 28, height: 28, fill: style.accent }, root);
    } else if (style.decor === "poster") {
      el("rect", { x: 0, y: 0, width: W, height: 22, fill: style.fg }, root);
      el("rect", { x: 0, y: H - 22, width: W, height: 22, fill: style.fg }, root);
    } else if (style.decor === "night") {
      el("rect", { x: 48, y: 40, width: 88, height: 3, fill: style.accent }, root);
      el("circle", { cx: W - 64, cy: 56, r: 7, fill: style.accent }, root);
    }
  }

  function layoutChrome() {
    const landscape = W > H;
    const padX = style.decor === "ink" ? 64 : landscape ? 72 : 56;
    const padTop = style.decor === "swiss" ? 56 : style.decor === "poster" ? 52 : 52;
    const padBottom = style.decor === "poster" ? 52 : 44;
    const kickerSize = landscape ? 22 : 20;
    const titleMax = landscape ? 58 : 50;
    const titleMin = landscape ? 40 : 36;
    const bodySize = landscape ? 24 : 22;
    const sourceSize = landscape ? 20 : 18;
    const kicker = table.lang === "zh" ? style.kickerZh : style.kickerEn;

    let titleSize = titleMax;
    let titleLines = wrapLabel(table.title, style.fontTitle, style.titleWeight, titleSize, W - padX * 2, 2);
    while (
      titleSize > titleMin &&
      titleLines.some((line) => measure(line, style.fontTitle, style.titleWeight, titleSize) > W - padX * 2)
    ) {
      titleSize -= 2;
      titleLines = wrapLabel(table.title, style.fontTitle, style.titleWeight, titleSize, W - padX * 2, 2);
    }

    let y = padTop + (style.decor === "swiss" ? 28 : 18);
    const kickerY = y;
    y += kickerSize + 18;
    const titleY = y + titleSize * 0.82;
    y += titleLines.length * Math.round(titleSize * 1.12) + 8;

    let subtitleLines = [];
    if (table.subtitle) {
      subtitleLines = wrapLabel(table.subtitle, style.fontBody, style.bodyWeight, bodySize, W - padX * 2, 2);
      y += subtitleLines.length * Math.round(bodySize * 1.25) + 6;
    }

    let calloutLines = [];
    if (callout && callout.text) {
      calloutLines = wrapLabel(callout.text, style.fontBody, style.bodyWeight, bodySize, W - padX * 2 - 28, 2);
      y += calloutLines.length * Math.round(bodySize * 1.3) + 18;
    }

    const footerTop = H - padBottom - sourceSize - 8;
    const plotTop = y + 10;
    const plotBottom = footerTop - 18;
    return {
      padX,
      padTop,
      padBottom,
      kicker,
      kickerSize,
      kickerY,
      titleSize,
      titleLines,
      titleY,
      bodySize,
      sourceSize,
      subtitleLines,
      calloutLines,
      headerBottom: y,
      plotTop,
      plotBottom,
      footerTop,
      plotHeight: plotBottom - plotTop,
    };
  }

  function drawHeader(root, layout) {
    addText(root, layout.kicker, {
      x: layout.padX,
      y: layout.kickerY,
      fill: style.muted,
      "font-family": style.fontBody,
      "font-weight": style.bodyWeight,
      "font-size": layout.kickerSize,
      "letter-spacing": table.lang === "zh" ? "0.18em" : "0.22em",
    });

    layout.titleLines.forEach((line, index) => {
      addText(root, line, {
        x: layout.padX,
        y: layout.titleY + index * Math.round(layout.titleSize * 1.12),
        fill: style.fg,
        "font-family": style.fontTitle,
        "font-weight": style.titleWeight,
        "font-size": layout.titleSize,
      });
    });

    let y =
      layout.titleY +
      (layout.titleLines.length - 1) * Math.round(layout.titleSize * 1.12) +
      Math.round(layout.bodySize * 1.35);
    layout.subtitleLines.forEach((line) => {
      addText(root, line, {
        x: layout.padX,
        y,
        fill: style.muted,
        "font-family": style.fontBody,
        "font-weight": style.bodyWeight,
        "font-size": layout.bodySize,
      });
      y += Math.round(layout.bodySize * 1.25);
    });

    if (layout.calloutLines.length) {
      const boxH = layout.calloutLines.length * Math.round(layout.bodySize * 1.3) + 14;
      const boxW = Math.min(
        W - layout.padX * 2,
        Math.max(...layout.calloutLines.map((line) => measure(line, style.fontBody, style.bodyWeight, layout.bodySize))) + 28
      );
      el("rect", {
        x: layout.padX,
        y: y - layout.bodySize + 2,
        width: boxW,
        height: boxH,
        fill: style.panel,
      }, root);
      el("rect", {
        x: layout.padX,
        y: y - layout.bodySize + 2,
        width: 6,
        height: boxH,
        fill: style.highlight,
      }, root);
      layout.calloutLines.forEach((line, index) => {
        addText(root, line, {
          x: layout.padX + 18,
          y: y + 8 + index * Math.round(layout.bodySize * 1.3),
          fill: style.fg,
          "font-family": style.fontBody,
          "font-weight": style.bodyWeight,
          "font-size": layout.bodySize,
        });
      });
    }

    const source = table.source || (table.lang === "zh" ? "来源未注明" : "Source not given");
    const unit = table.unit ? (table.lang === "zh" ? `单位 ${table.unit}` : `Unit ${table.unit}`) : table.ylabel || "";
    addText(root, source, {
      x: layout.padX,
      y: H - layout.padBottom,
      fill: style.muted,
      "font-family": style.fontBody,
      "font-weight": style.bodyWeight,
      "font-size": layout.sourceSize,
    });
    if (unit) {
      addText(root, unit, {
        x: W - layout.padX,
        y: H - layout.padBottom,
        fill: style.muted,
        "font-family": style.fontBody,
        "font-weight": style.bodyWeight,
        "font-size": layout.sourceSize,
        "text-anchor": "end",
      });
    }
  }

  function drawBar(root, layout) {
    const values = table.series[0].values;
    const labels = table.labels;
    const { top, ticks } = ticksFor(Math.max(...values, 0));
    const axisSize = layout.bodySize;
    const yLabelW = Math.max(
      ...ticks.map((tick) => measure(formatNumber(tick), style.fontBody, style.bodyWeight, axisSize))
    );
    const left = layout.padX + yLabelW + 18;
    const right = W - layout.padX;
    const labelBand = 78;
    const valueBand = 36;
    const topY = layout.plotTop + valueBand;
    const bottom = layout.plotBottom - labelBand;
    const plotW = right - left;
    const plotH = bottom - topY;
    const n = labels.length;
    const slot = plotW / n;
    const barW = Math.max(18, Math.min(slot * 0.62, 120));

    ticks.forEach((tick) => {
      const y = bottom - (tick / top) * plotH;
      el("line", { x1: left, y1: y, x2: right, y2: y, stroke: style.grid, "stroke-width": 1 }, root);
      addText(root, formatNumber(tick), {
        x: left - 12,
        y: y + axisSize * 0.35,
        fill: style.muted,
        "font-family": style.fontBody,
        "font-weight": style.bodyWeight,
        "font-size": axisSize,
        "text-anchor": "end",
      });
    });
    el("line", { x1: left, y1: bottom, x2: right, y2: bottom, stroke: style.axis, "stroke-width": 2 }, root);

    labels.forEach((label, index) => {
      const value = values[index];
      const h = top === 0 ? 0 : (Math.max(0, value) / top) * plotH;
      const x = left + slot * index + (slot - barW) / 2;
      const y = bottom - h;
      const highlight = callout && callout.kind === "max" && callout.index === index;
      el("rect", {
        x,
        y,
        width: barW,
        height: Math.max(h, 0),
        fill: highlight ? style.highlight : style.series[0],
        rx: style.barRadius,
      }, root);
      addText(root, formatNumber(value), {
        x: x + barW / 2,
        y: y - 10,
        fill: style.fg,
        "font-family": style.fontBody,
        "font-weight": style.bodyWeight,
        "font-size": axisSize,
        "text-anchor": "middle",
      });
      const lines = wrapLabel(label, style.fontBody, style.bodyWeight, axisSize, slot - 8, 2);
      lines.forEach((line, lineIndex) => {
        addText(root, line, {
          x: left + slot * index + slot / 2,
          y: bottom + 28 + lineIndex * Math.round(axisSize * 1.15),
          fill: style.fg,
          "font-family": style.fontBody,
          "font-weight": style.bodyWeight,
          "font-size": axisSize,
          "text-anchor": "middle",
        });
      });
    });
  }

  function drawHBar(root, layout) {
    const values = table.series[0].values;
    const labels = table.labels;
    const axisSize = layout.bodySize;
    const maxLabel = Math.min(
      Math.round(W * 0.34),
      Math.max(...labels.map((label) => measure(label, style.fontBody, style.bodyWeight, axisSize)))
    );
    const left = layout.padX + Math.min(Math.max(maxLabel, 80), Math.round(W * 0.34)) + 16;
    const right = W - layout.padX - 72;
    const topY = layout.plotTop + 8;
    const bottom = layout.plotBottom - 8;
    const plotW = right - left;
    const plotH = bottom - topY;
    const n = labels.length;
    const slot = plotH / n;
    const barH = Math.max(16, Math.min(slot * 0.58, 64));
    const max = Math.max(...values, 0);
    const top = niceMax(max);

    [0, 0.5, 1].forEach((part) => {
      const x = left + plotW * part;
      el("line", { x1: x, y1: topY, x2: x, y2: bottom, stroke: style.grid, "stroke-width": 1 }, root);
    });

    labels.forEach((label, index) => {
      const value = values[index];
      const w = top === 0 ? 0 : (Math.max(0, value) / top) * plotW;
      const y = topY + slot * index + (slot - barH) / 2;
      const highlight = callout && callout.kind === "max" && callout.index === index;
      const lines = wrapLabel(label, style.fontBody, style.bodyWeight, axisSize, left - layout.padX - 16, 2);
      const labelY = y + barH / 2 + axisSize * 0.35 - ((lines.length - 1) * axisSize * 1.1) / 2;
      lines.forEach((line, lineIndex) => {
        addText(root, line, {
          x: left - 14,
          y: labelY + lineIndex * Math.round(axisSize * 1.1),
          fill: style.fg,
          "font-family": style.fontBody,
          "font-weight": style.bodyWeight,
          "font-size": axisSize,
          "text-anchor": "end",
        });
      });
      el("rect", {
        x: left,
        y,
        width: Math.max(w, 0),
        height: barH,
        fill: highlight ? style.highlight : style.series[0],
        rx: style.barRadius,
      }, root);
      addText(root, formatNumber(value), {
        x: left + w + 10,
        y: y + barH / 2 + axisSize * 0.35,
        fill: style.fg,
        "font-family": style.fontBody,
        "font-weight": style.bodyWeight,
        "font-size": axisSize,
      });
    });
  }

  function drawLine(root, layout) {
    const axisSize = layout.bodySize;
    const allValues = table.series.flatMap((series) => series.values);
    const minVal = Math.min(0, ...allValues);
    const maxVal = Math.max(...allValues, 0);
    const { top, ticks } = ticksFor(maxVal - Math.min(0, minVal) || 1);
    const yMax = minVal < 0 ? niceMax(Math.max(Math.abs(minVal), maxVal)) : top;
    const yMin = minVal < 0 ? -yMax : 0;
    const yTicks = minVal < 0 ? [-yMax, -yMax / 2, 0, yMax / 2, yMax] : ticks;
    const yLabelW = Math.max(
      ...yTicks.map((tick) => measure(formatNumber(tick), style.fontBody, style.bodyWeight, axisSize))
    );
    const left = layout.padX + yLabelW + 18;
    const right = W - layout.padX - 12;
    const legendH = table.seriesCount > 1 ? 36 : 0;
    const labelBand = 56;
    const topY = layout.plotTop + 16 + legendH;
    const bottom = layout.plotBottom - labelBand;
    const plotW = right - left;
    const plotH = bottom - topY;
    const n = table.labels.length;

    yTicks.forEach((tick) => {
      const y = bottom - ((tick - yMin) / (yMax - yMin)) * plotH;
      el("line", { x1: left, y1: y, x2: right, y2: y, stroke: style.grid, "stroke-width": 1 }, root);
      addText(root, formatNumber(tick), {
        x: left - 12,
        y: y + axisSize * 0.35,
        fill: style.muted,
        "font-family": style.fontBody,
        "font-weight": style.bodyWeight,
        "font-size": axisSize,
        "text-anchor": "end",
      });
    });
    el("line", { x1: left, y1: bottom, x2: right, y2: bottom, stroke: style.axis, "stroke-width": 2 }, root);

    const xAt = (index) => (n === 1 ? left + plotW / 2 : left + (plotW * index) / (n - 1));
    const yAt = (value) => bottom - ((value - yMin) / (yMax - yMin)) * plotH;

    table.series.forEach((series, seriesIndex) => {
      const color = style.series[seriesIndex % style.series.length];
      const points = series.values.map((value, index) => `${xAt(index)},${yAt(value)}`).join(" ");
      if (table.seriesCount === 1) {
        const area = `${left},${bottom} ${points} ${xAt(n - 1)},${bottom}`;
        el("polygon", { points: area, fill: color, opacity: style.dark ? 0.22 : 0.14 }, root);
      }
      el("polyline", {
        points,
        fill: "none",
        stroke: color,
        "stroke-width": 5,
        "stroke-linejoin": "round",
        "stroke-linecap": "round",
      }, root);
      series.values.forEach((value, index) => {
        el("circle", {
          cx: xAt(index),
          cy: yAt(value),
          r: 7,
          fill: style.bg,
          stroke: color,
          "stroke-width": 4,
        }, root);
        if (table.seriesCount === 1 && n <= 8) {
          const anchor = index === 0 ? "start" : index === n - 1 ? "end" : "middle";
          const dx = index === 0 ? 10 : index === n - 1 ? -10 : 0;
          addText(root, formatNumber(value), {
            x: xAt(index) + dx,
            y: yAt(value) - 16,
            fill: callout && callout.index === index ? style.highlight : style.fg,
            "font-family": style.fontBody,
            "font-weight": style.bodyWeight,
            "font-size": axisSize,
            "text-anchor": anchor,
          });
        }
      });
    });

    const showEvery = n > 10 ? Math.ceil(n / 8) : 1;
    table.labels.forEach((label, index) => {
      if (index !== 0 && index !== n - 1 && index % showEvery !== 0) return;
      addText(root, label, {
        x: xAt(index),
        y: bottom + 32,
        fill: style.fg,
        "font-family": style.fontBody,
        "font-weight": style.bodyWeight,
        "font-size": axisSize,
        "text-anchor": index === 0 ? "start" : index === n - 1 ? "end" : "middle",
      });
    });

    if (table.seriesCount > 1) {
      drawLegend(root, layout, layout.plotTop + 4);
    }

  }

  function drawGrouped(root, layout) {
    const axisSize = layout.bodySize;
    const { top, ticks } = ticksFor(seriesMax());
    const yLabelW = Math.max(
      ...ticks.map((tick) => measure(formatNumber(tick), style.fontBody, style.bodyWeight, axisSize))
    );
    const left = layout.padX + yLabelW + 18;
    const right = W - layout.padX;
    const legendH = 40;
    const labelBand = 72;
    const topY = layout.plotTop + legendH + 12;
    const bottom = layout.plotBottom - labelBand;
    const plotW = right - left;
    const plotH = bottom - topY;
    const groups = table.labels.length;
    const seriesN = table.seriesCount;
    const slot = plotW / groups;
    const gap = 6;
    const barW = Math.max(10, Math.min((slot * 0.72 - gap * (seriesN - 1)) / seriesN, 54));
    const groupW = barW * seriesN + gap * (seriesN - 1);

    ticks.forEach((tick) => {
      const y = bottom - (tick / top) * plotH;
      el("line", { x1: left, y1: y, x2: right, y2: y, stroke: style.grid, "stroke-width": 1 }, root);
      addText(root, formatNumber(tick), {
        x: left - 12,
        y: y + axisSize * 0.35,
        fill: style.muted,
        "font-family": style.fontBody,
        "font-weight": style.bodyWeight,
        "font-size": axisSize,
        "text-anchor": "end",
      });
    });
    el("line", { x1: left, y1: bottom, x2: right, y2: bottom, stroke: style.axis, "stroke-width": 2 }, root);

    table.labels.forEach((label, groupIndex) => {
      const groupX = left + slot * groupIndex + (slot - groupW) / 2;
      table.series.forEach((series, seriesIndex) => {
        const value = series.values[groupIndex];
        const h = top === 0 ? 0 : (Math.max(0, value) / top) * plotH;
        const x = groupX + seriesIndex * (barW + gap);
        const y = bottom - h;
        el("rect", {
          x,
          y,
          width: barW,
          height: Math.max(h, 0),
          fill: style.series[seriesIndex % style.series.length],
          rx: style.barRadius,
        }, root);
        if (barW >= 28) {
          addText(root, formatNumber(value), {
            x: x + barW / 2,
            y: y - 8,
            fill: style.fg,
            "font-family": style.fontBody,
            "font-weight": style.bodyWeight,
            "font-size": Math.max(16, axisSize - 4),
            "text-anchor": "middle",
          });
        }
      });
      const lines = wrapLabel(label, style.fontBody, style.bodyWeight, axisSize, slot - 8, 2);
      lines.forEach((line, lineIndex) => {
        addText(root, line, {
          x: left + slot * groupIndex + slot / 2,
          y: bottom + 28 + lineIndex * Math.round(axisSize * 1.15),
          fill: style.fg,
          "font-family": style.fontBody,
          "font-weight": style.bodyWeight,
          "font-size": axisSize,
          "text-anchor": "middle",
        });
      });
    });

    drawLegend(root, layout, layout.plotTop + 2);
  }

  function legendText(label, value, share) {
    const alreadyPercent = table.unit === "%" || /%|％|占比|比例|份额/.test(`${table.headers.join(" ")} ${table.unit}`);
    if (alreadyPercent) return `${label}   ${formatShare(share)}`;
    return `${label}   ${formatNumber(value)}   ${formatShare(share)}`;
  }

  function drawDonut(root, layout) {
    const values = table.series[0].values.map((value) => Math.max(0, value));
    const sum = values.reduce((total, value) => total + value, 0) || 1;
    const axisSize = Math.max(layout.bodySize, W > H ? 28 : 26);
    const landscape = W > H;
    const plotH = layout.plotHeight;
    const legendItems = table.labels.map((label, index) => legendText(label, values[index], values[index] / sum));
    const legendW = Math.max(...legendItems.map((text) => measure(text, style.fontBody, style.bodyWeight, axisSize))) + 40;
    const twoCol = !landscape && table.labels.length >= 4;
    const colW = twoCol ? Math.floor((W - layout.padX * 2) / 2) : W - layout.padX * 2;

    let cx;
    let cy;
    let radius;
    let legendX;
    let legendY;
    let legendStep;

    if (landscape) {
      radius = Math.min(plotH * 0.48, (W - layout.padX * 2 - legendW - 72) * 0.5);
      const groupW = radius * 2 + 72 + legendW;
      const startX = Math.max(layout.padX, (W - groupW) / 2);
      cx = startX + radius;
      cy = layout.plotTop + plotH / 2;
      legendX = cx + radius + 72;
      legendStep = Math.min(58, Math.max(40, (plotH - 24) / table.labels.length));
      legendY = cy - ((table.labels.length - 1) * legendStep) / 2;
    } else {
      const rows = twoCol ? Math.ceil(table.labels.length / 2) : table.labels.length;
      legendStep = 46;
      const legendBlock = rows * legendStep + 16;
      radius = Math.min(W * 0.42, (plotH - legendBlock) * 0.48);
      cx = W / 2;
      cy = layout.plotTop + radius + 12;
      legendX = layout.padX;
      legendY = cy + radius + 40;
    }

    const inner = radius * 0.58;
    let angle = -Math.PI / 2;
    values.forEach((value, index) => {
      const sweep = (value / sum) * Math.PI * 2;
      const next = angle + sweep;
      const large = sweep > Math.PI ? 1 : 0;
      const x1 = cx + Math.cos(angle) * radius;
      const y1 = cy + Math.sin(angle) * radius;
      const x2 = cx + Math.cos(next) * radius;
      const y2 = cy + Math.sin(next) * radius;
      const ix1 = cx + Math.cos(next) * inner;
      const iy1 = cy + Math.sin(next) * inner;
      const ix2 = cx + Math.cos(angle) * inner;
      const iy2 = cy + Math.sin(angle) * inner;
      const d = [
        `M ${x1} ${y1}`,
        `A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2}`,
        `L ${ix1} ${iy1}`,
        `A ${inner} ${inner} 0 ${large} 0 ${ix2} ${iy2}`,
        "Z",
      ].join(" ");
      el("path", {
        d,
        fill: style.series[index % style.series.length],
        stroke: style.bg,
        "stroke-width": 4,
      }, root);
      angle = next;
    });

    const top = callout && callout.kind === "share" ? callout : null;
    if (top) {
      addText(root, formatShare(top.share), {
        x: cx,
        y: cy - 2,
        fill: style.fg,
        "font-family": style.fontTitle,
        "font-weight": style.titleWeight,
        "font-size": Math.round(Math.max(36, radius * 0.3)),
        "text-anchor": "middle",
      });
      const centerLines = wrapLabel(top.label, style.fontBody, style.bodyWeight, axisSize, inner * 1.55, 2);
      centerLines.forEach((line, index) => {
        addText(root, line, {
          x: cx,
          y: cy + 32 + index * Math.round(axisSize * 1.15),
          fill: style.muted,
          "font-family": style.fontBody,
          "font-weight": style.bodyWeight,
          "font-size": axisSize,
          "text-anchor": "middle",
        });
      });
    }

    table.labels.forEach((label, index) => {
      const color = style.series[index % style.series.length];
      const col = twoCol ? index % 2 : 0;
      const row = twoCol ? Math.floor(index / 2) : index;
      const x = legendX + col * colW;
      const y = legendY + row * legendStep;
      el("rect", { x, y: y - 16, width: 24, height: 24, fill: color }, root);
      addText(root, legendItems[index], {
        x: x + 36,
        y: y + 4,
        fill: style.fg,
        "font-family": style.fontBody,
        "font-weight": style.bodyWeight,
        "font-size": axisSize,
      });
    });
  }

  function drawStacked(root, layout) {
    const axisSize = layout.bodySize;
    const labels = table.labels;
    const maxLabel = Math.min(
      Math.round(W * 0.3),
      Math.max(...labels.map((label) => measure(label, style.fontBody, style.bodyWeight, axisSize)))
    );
    const left = layout.padX + Math.min(Math.max(maxLabel, 72), Math.round(W * 0.3)) + 16;
    const right = W - layout.padX;
    const legendH = 40;
    const topY = layout.plotTop + legendH + 8;
    const bottom = layout.plotBottom - 8;
    const plotW = right - left;
    const n = labels.length;
    const slot = (bottom - topY) / n;
    const barH = Math.max(18, Math.min(slot * 0.58, 62));

    labels.forEach((label, rowIndex) => {
      const rowSum = table.series.reduce((total, series) => total + Math.max(0, series.values[rowIndex]), 0) || 1;
      const y = topY + slot * rowIndex + (slot - barH) / 2;
      const lines = wrapLabel(label, style.fontBody, style.bodyWeight, axisSize, left - layout.padX - 16, 2);
      const labelY = y + barH / 2 + axisSize * 0.35 - ((lines.length - 1) * axisSize * 1.1) / 2;
      lines.forEach((line, lineIndex) => {
        addText(root, line, {
          x: left - 14,
          y: labelY + lineIndex * Math.round(axisSize * 1.1),
          fill: style.fg,
          "font-family": style.fontBody,
          "font-weight": style.bodyWeight,
          "font-size": axisSize,
          "text-anchor": "end",
        });
      });
      let x = left;
      table.series.forEach((series, seriesIndex) => {
        const value = Math.max(0, series.values[rowIndex]);
        const w = (value / rowSum) * plotW;
        el("rect", {
          x,
          y,
          width: Math.max(w, 0),
          height: barH,
          fill: style.series[seriesIndex % style.series.length],
        }, root);
        if (w > 36) {
          addText(root, formatShare(value / rowSum), {
            x: x + w / 2,
            y: y + barH / 2 + axisSize * 0.32,
            fill: contrastOn(style.series[seriesIndex % style.series.length]),
            "font-family": style.fontBody,
            "font-weight": style.bodyWeight,
            "font-size": w > 54 ? Math.max(16, axisSize - 2) : 16,
            "text-anchor": "middle",
          });
        }
        x += w;
      });
    });

    drawLegend(root, layout, layout.plotTop + 2);
  }

  function drawLegend(root, layout, y) {
    const axisSize = layout.bodySize;
    let x = layout.padX;
    table.series.forEach((series, index) => {
      const color = style.series[index % style.series.length];
      el("rect", { x, y: y - 14, width: 18, height: 18, fill: color }, root);
      addText(root, series.name, {
        x: x + 26,
        y: y + 2,
        fill: style.fg,
        "font-family": style.fontBody,
        "font-weight": style.bodyWeight,
        "font-size": axisSize,
      });
      x += 26 + measure(series.name, style.fontBody, style.bodyWeight, axisSize) + 28;
    });
  }

  function formatShare(share) {
    const pct = share * 100;
    const rounded = Math.abs(pct - Math.round(pct)) < 0.05 ? String(Math.round(pct)) : pct.toFixed(1);
    return `${rounded}%`;
  }

  function contrastOn(hex) {
    const raw = hex.replace("#", "");
    const r = parseInt(raw.slice(0, 2), 16);
    const g = parseInt(raw.slice(2, 4), 16);
    const b = parseInt(raw.slice(4, 6), 16);
    const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    return luma > 0.62 ? "#16120a" : "#f7f4ee";
  }

  function checkOverflow() {
    const texts = [...svg.querySelectorAll("text")];
    const problems = [];
    for (const node of texts) {
      const box = node.getBBox();
      if (box.x < 8 || box.y < 4 || box.x + box.width > W - 8 || box.y + box.height > H - 4) {
        problems.push(node.textContent);
      }
    }
    return problems;
  }

  function draw() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("width", String(W));
    svg.setAttribute("height", String(H));
    const root = el("g", {}, svg);
    drawDecor(root);
    const layout = layoutChrome();
    drawHeader(root, layout);
    if (type === "hbar") drawHBar(root, layout);
    else if (type === "line") drawLine(root, layout);
    else if (type === "grouped") drawGrouped(root, layout);
    else if (type === "donut") drawDonut(root, layout);
    else if (type === "stacked") drawStacked(root, layout);
    else drawBar(root, layout);
    const overflow = checkOverflow();
    window.__CHART_OVERFLOW__ = overflow;
    window.__CHART_SVG__ = svg.outerHTML;
  }

  document.fonts.ready.then(() => {
    draw();
    document.documentElement.dataset.ready = "1";
  });
})();
