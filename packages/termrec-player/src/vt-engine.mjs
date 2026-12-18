// VT100/xterm ANSI emulator, SGR color resolver, and stateful cast playback engine
import { clampInt, rgbToHex, resolveTheme, resolveColor256, escapeHtml } from "./themes.mjs";
import { parseCast, castDuration, parseResizePayload } from "./parser.mjs";
import { extractMarkers, findActiveMarkerIndex, resolveMarkerTarget, findNextMarker, findPrevMarker } from "./markers.mjs";

function isZeroWidthCodepoint(cp) {
  return (
    (cp >= 0x0300 && cp <= 0x036f) || (cp >= 0x1160 && cp <= 0x11ff) ||
    (cp >= 0x1ab0 && cp <= 0x1aff) || (cp >= 0x1dc0 && cp <= 0x1dff) ||
    (cp >= 0x200b && cp <= 0x200f) || (cp >= 0x202a && cp <= 0x202e) ||
    (cp >= 0x2060 && cp <= 0x206f) || (cp >= 0x20d0 && cp <= 0x20ff) ||
    cp === 0x3099 || cp === 0x309a || (cp >= 0xd7b0 && cp <= 0xd7ff) ||
    (cp >= 0xfe00 && cp <= 0xfe0f) || (cp >= 0xfe20 && cp <= 0xfe2f) ||
    cp === 0xfeff || (cp >= 0x1f3fb && cp <= 0x1f3ff) || (cp >= 0xe0100 && cp <= 0xe01ef)
  );
}

function isWideCodepoint(cp) {
  return (
    (cp >= 0x1100 && cp <= 0x115f) || cp === 0x231a || cp === 0x231b ||
    cp === 0x2329 || cp === 0x232a || (cp >= 0x23e9 && cp <= 0x23f3) ||
    (cp >= 0x23f8 && cp <= 0x23fa) || cp === 0x26a1 || cp === 0x2705 ||
    cp === 0x2728 || cp === 0x274c || cp === 0x274e ||
    (cp >= 0x2e80 && cp <= 0x303e) || (cp >= 0x3040 && cp <= 0x3247) ||
    (cp >= 0x3250 && cp <= 0x4dbf) || (cp >= 0x4e00 && cp <= 0xa4cf) ||
    (cp >= 0xa960 && cp <= 0xa97f) || (cp >= 0xac00 && cp <= 0xd7a3) ||
    (cp >= 0xf900 && cp <= 0xfaff) || (cp >= 0xfe10 && cp <= 0xfe19) ||
    (cp >= 0xfe30 && cp <= 0xfe6f) || (cp >= 0xff01 && cp <= 0xff60) ||
    (cp >= 0xffe0 && cp <= 0xffe6) || (cp >= 0x1f1e6 && cp <= 0x1f1ff) ||
    (cp >= 0x1f300 && cp <= 0x1faff) || (cp >= 0x20000 && cp <= 0x3fffd)
  );
}

export function parseSgrIntoState(paramStr, state, theme) {
  if (!paramStr || paramStr.trim() === "") {
    state.fg = ""; state.bg = ""; state.attr = 0;
    return;
  }
  const parts = paramStr.split(";");
  for (let i = 0; i < parts.length; i += 1) {
    const raw = parts[i].trim();
    if (raw.includes(":")) {
      const sub = raw.split(":").map((s) => parseInt(s.trim(), 10) || 0);
      if ((sub[0] === 38 || sub[0] === 48) && sub[1] === 5 && sub.length >= 3) {
        const c = resolveColor256(sub[2], theme);
        if (sub[0] === 38) state.fg = c; else state.bg = c;
      } else if ((sub[0] === 38 || sub[0] === 48) && sub[1] === 2 && sub.length >= 5) {
        const off = sub.length >= 6 ? 3 : 2;
        const c = rgbToHex(sub[off], sub[off + 1], sub[off + 2]);
        if (sub[0] === 38) state.fg = c; else state.bg = c;
      }
      continue;
    }
    const code = raw === "" ? 0 : parseInt(raw, 10);
    if (!Number.isFinite(code)) continue;
    if (code === 0) { state.fg = ""; state.bg = ""; state.attr = 0; }
    else if (code === 1) state.attr |= 1;
    else if (code === 2) state.attr |= 2;
    else if (code === 3) state.attr |= 4;
    else if (code === 4) state.attr |= 8;
    else if (code === 7) state.attr |= 16;
    else if (code === 9) state.attr |= 32;
    else if (code === 22) state.attr &= ~3;
    else if (code === 23) state.attr &= ~4;
    else if (code === 24) state.attr &= ~8;
    else if (code === 27) state.attr &= ~16;
    else if (code === 29) state.attr &= ~32;
    else if (code >= 30 && code <= 37) state.fg = resolveColor256(code - 30, theme);
    else if (code === 39) state.fg = "";
    else if (code >= 40 && code <= 47) state.bg = resolveColor256(code - 40, theme);
    else if (code === 49) state.bg = "";
    else if (code >= 90 && code <= 97) state.fg = resolveColor256(code - 90 + 8, theme);
    else if (code >= 100 && code <= 107) state.bg = resolveColor256(code - 100 + 8, theme);
    else if ((code === 38 || code === 48) && i + 2 < parts.length && parts[i + 1].trim() === "5") {
      const c = resolveColor256(parseInt(parts[i + 2].trim(), 10) || 0, theme);
      if (code === 38) state.fg = c; else state.bg = c;
      i += 2;
    } else if ((code === 38 || code === 48) && i + 4 < parts.length && parts[i + 1].trim() === "2") {
      const c = rgbToHex(parseInt(parts[i + 2], 10) || 0, parseInt(parts[i + 3], 10) || 0, parseInt(parts[i + 4], 10) || 0);
      if (code === 38) state.fg = c; else state.bg = c;
      i += 4;
    }
  }
}

export function buildStyleString(fg, bg, attr, theme) {
  let effFg = fg;
  let effBg = bg;
  if ((attr & 16) !== 0) {
    effFg = bg || theme.bg;
    effBg = fg || theme.fg;
  }
  const parts = [];
  if (effFg) parts.push(`color:${effFg}`);
  if (effBg) parts.push(`background-color:${effBg}`);
  if ((attr & 1) !== 0) parts.push("font-weight:700");
  if ((attr & 2) !== 0) parts.push("opacity:0.65");
  if ((attr & 4) !== 0) parts.push("font-style:italic");
  if ((attr & 8) !== 0 && (attr & 32) !== 0) parts.push("text-decoration:underline line-through");
  else if ((attr & 8) !== 0) parts.push("text-decoration:underline");
  else if ((attr & 32) !== 0) parts.push("text-decoration:line-through");
  return parts.join(";");
}

export function renderAnsiToHtml(text, options = {}) {
  if (typeof text !== "string" || text.length === 0) return "";
  const theme = resolveTheme(options.theme || "minimal-dark");
  const state = { fg: "", bg: "", attr: 0 };
  let out = "";
  let buf = "";
  const flush = () => {
    if (!buf) return;
    const style = buildStyleString(state.fg, state.bg, state.attr, theme);
    out += style ? `<span style="${style}">${escapeHtml(buf)}</span>` : escapeHtml(buf);
    buf = "";
  };
  let i = 0;
  while (i < text.length) {
    const code = text.charCodeAt(i);
    if (code === 27 && i + 1 < text.length) {
      const next = text.charCodeAt(i + 1);
      if (next === 91) {
        let j = i + 2;
        while (j < text.length && (text.charCodeAt(j) < 64 || text.charCodeAt(j) > 126)) j += 1;
        if (j < text.length) {
          if (text.charCodeAt(j) === 109) { flush(); parseSgrIntoState(text.slice(i + 2, j), state, theme); }
          i = j + 1; continue;
        }
        break;
      }
      if (next === 93) {
        let j = i + 2;
        while (j < text.length) {
          if (text.charCodeAt(j) === 7) { j += 1; break; }
          if (text.charCodeAt(j) === 27 && text.charCodeAt(j + 1) === 92) { j += 2; break; }
          j += 1;
        }
        i = j; continue;
      }
      i += next >= 40 && next <= 43 ? 3 : 2;
      continue;
    }
    buf += text[i];
    i += 1;
  }
  flush();
  return out;
}

export function createTerminalEmulator(cols = 80, rows = 24, options = {}) {
  let theme = resolveTheme(options.theme || "minimal-dark");
  let width = clampInt(cols, 1, 1000);
  let height = clampInt(rows, 1, 1000);
  let curRow = 0, curCol = 0, savedRow = 0, savedCol = 0;
  let savedFg = "", savedBg = "", savedAttr = 0, cursorVisible = true;
  let scrollTop = 0, scrollBottom = height - 1;
  let sgr = { fg: "", bg: "", attr: 0 };
  let glyphs = [], fgs = [], bgs = [], attrs = [];
  let inAltScreen = false, altBuffer = null;
  let pState = 0, escBuf = "", hasLastGlyph = false, lastRow = 0, lastCol = 0;

  const allocGrid = (c, r) => {
    const t = c * r;
    glyphs = new Array(t).fill(" "); fgs = new Array(t).fill("");
    bgs = new Array(t).fill(""); attrs = new Array(t).fill(0);
  };
  const resetLastGlyph = () => { hasLastGlyph = false; };
  const clearWideConflict = (r, c) => {
    if (r < 0 || r >= height || c < 0 || c >= width) return;
    const idx = r * width + c;
    if (glyphs[idx] === "") { glyphs[idx] = " "; if (c > 0) glyphs[idx - 1] = " "; }
    else if (c + 1 < width && glyphs[idx + 1] === "") { glyphs[idx] = " "; glyphs[idx + 1] = " "; }
  };
  const clearRange = (s0, e0) => {
    const tot = width * height, s = clampInt(s0, 0, tot), e = clampInt(e0, 0, tot);
    if (s < e) {
      if (s < tot && glyphs[s] === "" && s % width > 0) glyphs[s - 1] = " ";
      if (e < tot && glyphs[e] === "") glyphs[e] = " ";
    }
    for (let i = s; i < e; i += 1) { glyphs[i] = " "; fgs[i] = ""; bgs[i] = sgr.bg; attrs[i] = 0; }
  };
  const copyRow = (sr, dr) => {
    const sb = sr * width, db = dr * width;
    for (let c = 0; c < width; c += 1) {
      glyphs[db + c] = glyphs[sb + c]; fgs[db + c] = fgs[sb + c];
      bgs[db + c] = bgs[sb + c]; attrs[db + c] = attrs[sb + c];
    }
  };
  const scrollUp = () => {
    const top = clampInt(scrollTop, 0, height - 1), bot = clampInt(scrollBottom, top, height - 1);
    for (let r = top; r < bot; r += 1) copyRow(r + 1, r);
    clearRange(bot * width, (bot + 1) * width);
    if (hasLastGlyph && lastRow >= top && lastRow <= bot) { lastRow -= 1; if (lastRow < top) resetLastGlyph(); }
  };
  const scrollDown = () => {
    const top = clampInt(scrollTop, 0, height - 1), bot = clampInt(scrollBottom, top, height - 1);
    for (let r = bot; r > top; r -= 1) copyRow(r - 1, r);
    clearRange(top * width, (top + 1) * width);
    if (hasLastGlyph && lastRow >= top && lastRow <= bot) { lastRow += 1; if (lastRow > bot) resetLastGlyph(); }
  };
  const lineFeed = () => {
    if (curRow === scrollBottom) scrollUp();
    else if (curRow + 1 < height) curRow += 1;
  };
  const insertLines = (n) => {
    if (curRow < scrollTop || curRow > scrollBottom) return;
    for (let r = scrollBottom; r >= curRow + n; r -= 1) copyRow(r - n, r);
    clearRange(curRow * width, Math.min(curRow + n, scrollBottom + 1) * width);
    curCol = 0; resetLastGlyph();
  };
  const deleteLines = (n) => {
    if (curRow < scrollTop || curRow > scrollBottom) return;
    for (let r = curRow; r <= scrollBottom - n; r += 1) copyRow(r + n, r);
    clearRange(Math.max(curRow, scrollBottom + 1 - n) * width, (scrollBottom + 1) * width);
    curCol = 0; resetLastGlyph();
  };
  const deleteChars = (n) => {
    const col = clampInt(curCol, 0, width - 1), base = curRow * width;
    clearWideConflict(curRow, col);
    if (col + n < width) clearWideConflict(curRow, col + n);
    if (n >= width - col) { clearRange(base + col, base + width); resetLastGlyph(); return; }
    for (let i = col; i < width - n; i += 1) {
      glyphs[base + i] = glyphs[base + i + n]; fgs[base + i] = fgs[base + i + n];
      bgs[base + i] = bgs[base + i + n]; attrs[base + i] = attrs[base + i + n];
    }
    clearRange(base + width - n, base + width); resetLastGlyph();
  };
  const insertChars = (n) => {
    const col = clampInt(curCol, 0, width - 1), base = curRow * width;
    clearWideConflict(curRow, col);
    if (n >= width - col) { clearRange(base + col, base + width); resetLastGlyph(); return; }
    for (let i = width - 1; i >= col + n; i -= 1) {
      glyphs[base + i] = glyphs[base + i - n]; fgs[base + i] = fgs[base + i - n];
      bgs[base + i] = bgs[base + i - n]; attrs[base + i] = attrs[base + i - n];
    }
    clearRange(base + col, base + col + n); resetLastGlyph();
  };
  const enterAltScreen = () => {
    if (inAltScreen) return;
    altBuffer = { glyphs: glyphs.slice(), fgs: fgs.slice(), bgs: bgs.slice(), attrs: attrs.slice(), row: curRow, col: curCol };
    inAltScreen = true; scrollTop = 0; scrollBottom = height - 1;
    clearRange(0, width * height); curRow = 0; curCol = 0; resetLastGlyph();
  };
  const leaveAltScreen = () => {
    if (!inAltScreen || !altBuffer) return;
    glyphs = altBuffer.glyphs; fgs = altBuffer.fgs; bgs = altBuffer.bgs; attrs = altBuffer.attrs;
    curRow = clampInt(altBuffer.row, 0, height - 1); curCol = clampInt(altBuffer.col, 0, width - 1);
    inAltScreen = false; altBuffer = null; scrollTop = 0; scrollBottom = height - 1; resetLastGlyph();
  };
  const putGlyph = (ch, wide) => {
    if (curCol >= width) { curCol = 0; lineFeed(); }
    if (wide && curCol + 1 >= width && width > 1) {
      clearWideConflict(curRow, curCol); glyphs[curRow * width + curCol] = " "; curCol = 0; lineFeed();
    }
    clearWideConflict(curRow, curCol);
    if (wide && curCol + 1 < width) clearWideConflict(curRow, curCol + 1);
    const idx = curRow * width + curCol;
    glyphs[idx] = ch; fgs[idx] = sgr.fg; bgs[idx] = sgr.bg; attrs[idx] = sgr.attr;
    hasLastGlyph = true; lastRow = curRow; lastCol = curCol; curCol += 1;
    if (wide && curCol < width) {
      const idx2 = curRow * width + curCol;
      glyphs[idx2] = ""; fgs[idx2] = sgr.fg; bgs[idx2] = sgr.bg; attrs[idx2] = sgr.attr; curCol += 1;
    }
  };

  function handleCsi(body, fin) {
    const isPriv = body.startsWith("?");
    const clean = isPriv ? body.slice(1) : body;
    if (isPriv && (fin === 104 || fin === 108)) {
      const en = fin === 104;
      for (const p of clean.split(";")) {
        const m = parseInt(p.trim(), 10);
        if (m === 25) cursorVisible = en;
        else if (m === 1049 || m === 1047 || m === 47) en ? enterAltScreen() : leaveAltScreen();
      }
      return;
    }
    if (fin === 109) { parseSgrIntoState(clean, sgr, theme); return; }
    if (fin === 72 || fin === 102) {
      const ps = clean ? clean.split(";") : [];
      curRow = clampInt((parseInt(ps[0], 10) || 1) - 1, 0, height - 1);
      curCol = clampInt((parseInt(ps[1], 10) || 1) - 1, 0, width - 1);
      resetLastGlyph(); return;
    }
    const n = Math.max(1, parseInt(clean, 10) || 1);
    if (fin === 65) { curRow = clampInt(curRow - n, 0, height - 1); resetLastGlyph(); }
    else if (fin === 66) { curRow = clampInt(curRow + n, 0, height - 1); resetLastGlyph(); }
    else if (fin === 67) { curCol = clampInt(curCol + n, 0, width - 1); resetLastGlyph(); }
    else if (fin === 68) { curCol = clampInt(curCol - n, 0, width - 1); resetLastGlyph(); }
    else if (fin === 71 || fin === 96) { curCol = clampInt(n - 1, 0, width - 1); resetLastGlyph(); }
    else if (fin === 100) { curRow = clampInt(n - 1, 0, height - 1); resetLastGlyph(); }
    else if (fin === 69) { curRow = clampInt(curRow + n, 0, height - 1); curCol = 0; resetLastGlyph(); }
    else if (fin === 70) { curRow = clampInt(curRow - n, 0, height - 1); curCol = 0; resetLastGlyph(); }
    else if (fin === 80) deleteChars(n);
    else if (fin === 64) insertChars(n);
    else if (fin === 88) { clearRange(curRow * width + clampInt(curCol, 0, width - 1), curRow * width + Math.min(width, curCol + n)); resetLastGlyph(); }
    else if (fin === 76) insertLines(n);
    else if (fin === 77) deleteLines(n);
    else if (fin === 83) { for (let k = 0; k < n; k += 1) scrollUp(); }
    else if (fin === 84) { for (let k = 0; k < n; k += 1) scrollDown(); }
    else if (fin === 74) {
      const m = parseInt(clean, 10) || 0, cur = curRow * width + clampInt(curCol, 0, width - 1);
      clearRange(m === 0 ? cur : 0, m === 1 ? cur + 1 : width * height); resetLastGlyph();
    } else if (fin === 75) {
      const m = parseInt(clean, 10) || 0, ls = curRow * width, cur = ls + clampInt(curCol, 0, width - 1);
      clearRange(m === 0 ? cur : ls, m === 1 ? cur + 1 : ls + width); resetLastGlyph();
    } else if (fin === 114 && !isPriv) {
      const ps = clean ? clean.split(";") : [];
      const t = clampInt((parseInt(ps[0], 10) || 1) - 1, 0, height - 1);
      const b = clampInt((parseInt(ps[1], 10) || height) - 1, 0, height - 1);
      if (t < b) { scrollTop = t; scrollBottom = b; } else { scrollTop = 0; scrollBottom = height - 1; }
      curRow = 0; curCol = 0; resetLastGlyph();
    } else if (fin === 115) { savedRow = curRow; savedCol = curCol; savedFg = sgr.fg; savedBg = sgr.bg; savedAttr = sgr.attr; }
    else if (fin === 117) { curRow = clampInt(savedRow, 0, height - 1); curCol = clampInt(savedCol, 0, width - 1); sgr = { fg: savedFg, bg: savedBg, attr: savedAttr }; resetLastGlyph(); }
  }

  function reset(nc = width, nr = height) {
    width = clampInt(nc, 1, 1000); height = clampInt(nr, 1, 1000);
    curRow = 0; curCol = 0; savedRow = 0; savedCol = 0; savedFg = ""; savedBg = ""; savedAttr = 0;
    cursorVisible = true; sgr = { fg: "", bg: "", attr: 0 }; inAltScreen = false; altBuffer = null;
    scrollTop = 0; scrollBottom = height - 1; pState = 0; escBuf = ""; resetLastGlyph(); allocGrid(width, height);
  }

  function resize(newCols, newRows) {
    const nc = clampInt(newCols, 1, 1000), nr = clampInt(newRows, 1, 1000);
    if (nc === width && nr === height) return;
    const tot = nc * nr, ng = new Array(tot).fill(" "), nf = new Array(tot).fill(""), nb = new Array(tot).fill(""), na = new Array(tot).fill(0);
    const cR = Math.min(height, nr), cC = Math.min(width, nc);
    for (let r = 0; r < cR; r += 1) {
      for (let c = 0; c < cC; c += 1) {
        const s = r * width + c, d = r * nc + c;
        ng[d] = glyphs[s]; nf[d] = fgs[s]; nb[d] = bgs[s]; na[d] = attrs[s];
      }
      if (cC < width && cC > 0 && glyphs[r * width + cC] === "") ng[r * nc + cC - 1] = " ";
    }
    width = nc; height = nr; glyphs = ng; fgs = nf; bgs = nb; attrs = na;
    curRow = clampInt(curRow, 0, nr - 1); curCol = clampInt(curCol, 0, nc - 1);
    scrollTop = 0; scrollBottom = nr - 1; resetLastGlyph();
  }

  function feed(chunk) {
    if (typeof chunk !== "string" || !chunk) return;
    for (let i = 0; i < chunk.length; ) {
      const code = chunk.charCodeAt(i);
      if (pState === 0) {
        if (code === 27) { pState = 1; escBuf = ""; i += 1; continue; }
        if (code === 13) { curCol = 0; resetLastGlyph(); i += 1; continue; }
        if (code === 10) { lineFeed(); resetLastGlyph(); i += 1; continue; }
        if (code === 8) { if (curCol > 0) curCol -= 1; resetLastGlyph(); i += 1; continue; }
        if (code === 9) { curCol = Math.min(width - 1, (Math.floor(curCol / 8) + 1) * 8); resetLastGlyph(); i += 1; continue; }
        if (code < 32 || code === 127) { i += 1; continue; }
        const cp = chunk.codePointAt(i), step = cp > 0xffff ? 2 : 1, ch = chunk.slice(i, i + step);
        if (isZeroWidthCodepoint(cp)) {
          if (hasLastGlyph && lastRow >= 0 && lastRow < height && lastCol >= 0 && lastCol < width) {
            const idx = lastRow * width + lastCol;
            if (glyphs[idx] && glyphs[idx] !== " ") glyphs[idx] += ch;
          }
        } else putGlyph(ch, isWideCodepoint(cp));
        i += step; continue;
      }
      if (pState === 1) {
        if (code === 91) { pState = 2; escBuf = ""; }
        else if (code === 93) { pState = 3; escBuf = ""; }
        else if (code >= 40 && code <= 43) pState = 5;
        else if (code === 55) { savedRow = curRow; savedCol = curCol; savedFg = sgr.fg; savedBg = sgr.bg; savedAttr = sgr.attr; pState = 0; }
        else if (code === 56) { curRow = clampInt(savedRow, 0, height - 1); curCol = clampInt(savedCol, 0, width - 1); sgr = { fg: savedFg, bg: savedBg, attr: savedAttr }; resetLastGlyph(); pState = 0; }
        else if (code === 77) { if (curRow === scrollTop) scrollDown(); else if (curRow > 0) curRow -= 1; resetLastGlyph(); pState = 0; }
        else if (code === 99) reset(width, height);
        else pState = 0;
        i += 1; continue;
      }
      if (pState === 2) {
        if (code >= 64 && code <= 126) { handleCsi(escBuf, code); pState = 0; escBuf = ""; }
        else escBuf += chunk[i];
        i += 1; continue;
      }
      if (pState === 3) { pState = code === 7 ? 0 : code === 27 ? 4 : 3; i += 1; continue; }
      pState = 0; i += 1;
    }
  }

  function getLines() {
    const out = [];
    for (let r = 0; r < height; r += 1) {
      let line = "";
      const base = r * width;
      for (let c = 0; c < width; c += 1) { if (glyphs[base + c] !== "") line += glyphs[base + c]; }
      out.push(line.replace(/\s+$/, ""));
    }
    return out;
  }

  function getPlainText() {
    const lines = getLines();
    let end = lines.length;
    while (end > 0 && lines[end - 1] === "") end -= 1;
    return lines.slice(0, end).join("\n");
  }

  function toHtml(renderOptions = {}) {
    const showCursor = renderOptions.showCursor !== false && cursorVisible;
    const snapCol = clampInt(curCol, 0, width - 1);
    const rowsHtml = [];
    for (let r = 0; r < height; r += 1) {
      const base = r * width;
      let last = -1;
      for (let c = width - 1; c >= 0; c -= 1) {
        const idx = base + c;
        if (glyphs[idx] !== " " || bgs[idx] !== "" || (attrs[idx] & 16) !== 0 || (showCursor && r === curRow && c === snapCol)) { last = c; break; }
      }
      if (last < 0) { rowsHtml.push(""); continue; }
      let row = "", run = "", rKey = "", rStyle = "";
      const flush = () => { if (!run) return; row += rStyle ? `<span style="${rStyle}">${escapeHtml(run)}</span>` : escapeHtml(run); run = ""; };
      for (let c = 0; c <= last; c += 1) {
        const idx = base + c, g = glyphs[idx];
        if (g === "") continue;
        if (showCursor && r === curRow && c === snapCol) { flush(); row += `<span class="trp-cursor">${escapeHtml(g)}</span>`; rKey = ""; rStyle = ""; continue; }
        const key = `${fgs[idx]}|${bgs[idx]}|${attrs[idx]}`;
        if (key !== rKey) { flush(); rKey = key; rStyle = buildStyleString(fgs[idx], bgs[idx], attrs[idx], theme); }
        run += g;
      }
      flush(); rowsHtml.push(row);
    }
    return rowsHtml.join("\n");
  }

  allocGrid(width, height);
  return {
    feed, resize, reset,
    setTheme(nextTheme) { theme = resolveTheme(nextTheme); },
    getLines, getPlainText, toHtml,
    getCells() { return { cols: width, rows: height, glyphs, fgs, bgs, attrs, curRow, curCol: clampInt(curCol, 0, width - 1), cursorVisible }; },
    getState() { return { cols: width, rows: height, cursorRow: curRow, cursorCol: clampInt(curCol, 0, width - 1), cursorVisible, inAltScreen }; },
  };
}

export function castFrameAt(castInput, timeSec, options = {}) {
  const rec = typeof castInput === "string" ? parseCast(castInput, options) : castInput;
  const target = Math.max(0, Number.isFinite(timeSec) ? timeSec : 0);
  const theme = resolveTheme(options.theme || rec.header.theme || "minimal-dark");
  const emu = createTerminalEmulator(rec.header.width, rec.header.height, { theme });
  for (let i = 0; i < rec.events.length; i += 1) {
    const ev = rec.events[i];
    if (ev.time > target) break;
    if (ev.code === "o") emu.feed(ev.data);
    else if (ev.code === "r") { const d = parseResizePayload(ev.data); if (d) emu.resize(d.cols, d.rows); }
  }
  const st = emu.getState();
  return { time: Math.min(target, rec.duration), cols: st.cols, rows: st.rows, lines: emu.getLines(), text: emu.getPlainText(), html: emu.toHtml({ showCursor: options.showCursor }), cursorRow: st.cursorRow, cursorCol: st.cursorCol, cursorVisible: st.cursorVisible };
}

export function createCastPlayerEngine(castInput, options = {}) {
  const recording = typeof castInput === "string" ? parseCast(castInput, options) : castInput;
  let theme = resolveTheme(options.theme || recording.header.theme || "minimal-dark");
  let speed = typeof options.speed === "number" && options.speed > 0 ? options.speed : 1;
  const loop = Boolean(options.loop);
  let currentTime = 0, eventIndex = 0, playing = false;
  const duration = castDuration(recording);
  const markers = extractMarkers(recording);
  let emu = createTerminalEmulator(recording.header.width, recording.header.height, { theme });

  const applyEv = (ev) => {
    if (ev.code === "o") emu.feed(ev.data);
    else if (ev.code === "r") { const d = parseResizePayload(ev.data); if (d) emu.resize(d.cols, d.rows); }
  };
  const consumeUpTo = (t) => { while (eventIndex < recording.events.length && recording.events[eventIndex].time <= t) { applyEv(recording.events[eventIndex]); eventIndex += 1; } };
  const isFinished = () => eventIndex >= recording.events.length && currentTime >= duration;
  const reset = () => { currentTime = 0; eventIndex = 0; playing = false; emu = createTerminalEmulator(recording.header.width, recording.header.height, { theme }); };
  const seek = (timeSec) => {
    const clamped = Math.max(0, Math.min(Number.isFinite(timeSec) ? timeSec : 0, duration));
    if (clamped < currentTime) { eventIndex = 0; emu = createTerminalEmulator(recording.header.width, recording.header.height, { theme }); }
    currentTime = clamped; consumeUpTo(clamped); return getFrame();
  };
  const play = () => { if (isFinished()) reset(); playing = true; };
  const pause = () => { playing = false; };
  const toggle = () => { if (playing) pause(); else play(); return playing; };
  const step = (deltaSec) => {
    const dt = Number.isFinite(deltaSec) && deltaSec > 0 ? deltaSec : 0;
    if (dt > 0) currentTime = Math.min(duration, currentTime + dt * speed);
    consumeUpTo(currentTime);
    if (isFinished()) {
      if (loop && duration > 0) { currentTime = 0; eventIndex = 0; emu = createTerminalEmulator(recording.header.width, recording.header.height, { theme }); consumeUpTo(0); }
      else playing = false;
    }
    return getFrame();
  };
  const setSpeed = (s) => { if (typeof s !== "number" || !Number.isFinite(s) || s <= 0) throw new Error("Playback speed must be a positive number"); speed = s; };
  const setTheme = (t) => { theme = resolveTheme(t); const saved = currentTime, was = playing; eventIndex = 0; emu = createTerminalEmulator(recording.header.width, recording.header.height, { theme }); currentTime = 0; seek(saved); playing = was; };
  const getMarkers = () => markers.slice();
  const getActiveMarkerIndex = () => findActiveMarkerIndex(markers, currentTime);
  const seekToMarker = (id) => { const mk = resolveMarkerTarget(markers, id); if (!mk) return null; seek(mk.time); return mk; };
  const nextMarker = () => { const mk = findNextMarker(markers, currentTime); if (!mk) return null; seek(mk.time); return mk; };
  const prevMarker = () => { const mk = findPrevMarker(markers, currentTime); if (!mk) return null; seek(mk.time); return mk; };
  const getState = () => { const st = emu.getState(); return { time: currentTime, duration, playing, speed, theme: theme.name, mode: theme.mode, cols: st.cols, rows: st.rows, finished: isFinished(), markers: getMarkers(), activeMarkerIndex: getActiveMarkerIndex() }; };
  const getFrame = (opts = {}) => { const st = emu.getState(); return { time: currentTime, duration, cols: st.cols, rows: st.rows, lines: emu.getLines(), text: emu.getPlainText(), html: emu.toHtml({ showCursor: opts.showCursor }), cells: emu.getCells(), cursorRow: st.cursorRow, cursorCol: st.cursorCol, cursorVisible: st.cursorVisible, playing, speed, theme }; };

  return { recording, play, pause, toggle, seek, step, reset, setSpeed, setTheme, isFinished, getMarkers, getActiveMarkerIndex, seekToMarker, nextMarker, prevMarker, getState, getFrame };
}
