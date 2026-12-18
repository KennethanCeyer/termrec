"use strict";

const UPLIGHT_DARK = {"id":"uplight-dark","name":"UpLight Dark","mode":"dark","tagline":"Charcoal dark canvas with sky blue keywords and pastel syntax.","ui":{"bgChrome":"#06070A","bgCanvas":"#0A0C10","bgSubtle":"#101217","bgElevated":"#161920","bgActive":"#1F242D","bgSelection":"#1A3252","borderHairline":"#1C2028","borderFocus":"#3A4E6E","textPrimary":"#F2F5FA","textSecondary":"#AAB4C4","textMuted":"#7A8496","accent":"#6EB8FF","accentSoft":"#162942","cursor":"#6EB8FF"},"syntax":{"keyword":"#6EB8FF","type":"#7BE5C2","func":"#7FE5F2","string":"#A6E89F","number":"#F9C48C","property":"#C5DCFA","decorator":"#F7A6BE","operator":"#9BA7B8","comment":"#7D889B","variable":"#F2F5FA","tag":"#F7969B"},"semantic":{"error":"#F7969B","warning":"#F7DA8C","success":"#82E5B4","info":"#6EB8FF","diffAdded":"#82E5B4","diffModified":"#6EB8FF","diffDeleted":"#F7969B"},"ansi":["#1A1E26","#F7969B","#A6E89F","#F7DA8C","#6EB8FF","#F7A6BE","#7FE5F2","#E2E8F2","#768092","#FBB5B9","#C2F2BC","#FCE8AD","#99CEFF","#FBC4D4","#A8F0F8","#F7FAFE"]};
const UPLIGHT_LIGHT = {"id":"uplight-light","name":"UpLight Light","mode":"light","tagline":"White canvas with neutral panels and sky blue keywords.","ui":{"bgChrome":"#EAECEF","bgCanvas":"#FFFFFF","bgSubtle":"#F3F4F6","bgElevated":"#E8EAEE","bgActive":"#DCE0E6","bgSelection":"#CCE2FF","borderHairline":"#DFE2E7","borderFocus":"#7FA4D4","textPrimary":"#0E131B","textSecondary":"#3D4858","textMuted":"#596577","accent":"#1864CF","accentSoft":"#E6F0FF","cursor":"#1864CF"},"syntax":{"keyword":"#1864CF","type":"#0A7568","func":"#07718A","string":"#1E753E","number":"#B04E18","property":"#2858AD","decorator":"#AE3762","operator":"#4B5768","comment":"#5A6678","variable":"#0E131B","tag":"#BE3445"},"semantic":{"error":"#BE3445","warning":"#9A5D06","success":"#13734A","info":"#1864CF","diffAdded":"#13734A","diffModified":"#1864CF","diffDeleted":"#BE3445"},"ansi":["#171D26","#BE3445","#1E753E","#9A5D06","#1864CF","#AE3762","#07718A","#E6E8EC","#5B6778","#D44859","#288D4E","#B4710E","#327BE6","#C54E78","#108AA6","#0E131B"]};
const UPLIGHT_DUSK = {"id":"uplight-dusk","name":"UpLight Dusk","mode":"dark","tagline":"Deep slate canvas with sky blue keywords and pastel syntax.","ui":{"bgChrome":"#0C0E14","bgCanvas":"#11141B","bgSubtle":"#161A23","bgElevated":"#1D222D","bgActive":"#262D3B","bgSelection":"#20395C","borderHairline":"#222836","borderFocus":"#445A7D","textPrimary":"#F3F6FC","textSecondary":"#AEB8C8","textMuted":"#808B9E","accent":"#7EC2FF","accentSoft":"#1B304D","cursor":"#7EC2FF"},"syntax":{"keyword":"#7EC2FF","type":"#87ECCB","func":"#8AEAF6","string":"#B2EDA9","number":"#FAD09E","property":"#CFE2FC","decorator":"#F9B4C9","operator":"#A2AEBF","comment":"#8490A4","variable":"#F3F6FC","tag":"#F9A3A8"},"semantic":{"error":"#F9A3A8","warning":"#FAE19B","success":"#90ECBF","info":"#7EC2FF","diffAdded":"#90ECBF","diffModified":"#7EC2FF","diffDeleted":"#F9A3A8"},"ansi":["#202530","#F9A3A8","#B2EDA9","#FAE19B","#7EC2FF","#F9B4C9","#8AEAF6","#E5ECF6","#7C879B","#FCC0C4","#CCF5C5","#FDECB8","#A6D6FF","#FDD0DF","#B2F2FA","#F7FAFE"]};
const UPLIGHT_PAPER = {"id":"uplight-paper","name":"UpLight Paper","mode":"light","tagline":"Warm paper canvas with dark ink and sky blue keywords.","ui":{"bgChrome":"#EAE7E0","bgCanvas":"#FAF8F5","bgSubtle":"#F1EFE9","bgElevated":"#E6E3DB","bgActive":"#DAD6CC","bgSelection":"#CFE2FA","borderHairline":"#DFDBD2","borderFocus":"#8A9AB2","textPrimary":"#131820","textSecondary":"#414A59","textMuted":"#5C6675","accent":"#1760C6","accentSoft":"#E5EFFD","cursor":"#1760C6"},"syntax":{"keyword":"#1760C6","type":"#0A7063","func":"#076C84","string":"#1C703B","number":"#A94A16","property":"#2653A4","decorator":"#A8355E","operator":"#4E5868","comment":"#5C6675","variable":"#131820","tag":"#B73242"},"semantic":{"error":"#B73242","warning":"#945906","success":"#126E47","info":"#1760C6","diffAdded":"#126E47","diffModified":"#1760C6","diffDeleted":"#B73242"},"ansi":["#1E242E","#B73242","#1C703B","#945906","#1760C6","#A8355E","#076C84","#E8E4DC","#5C6675","#CE4858","#27884B","#AE6E0E","#3178DC","#BE4D75","#1185A0","#131820"]};
function toTermrecTheme(idOrMode, overrides) {
  const t = typeof idOrMode === "object" && idOrMode && idOrMode.ui ? idOrMode : getUpLightTheme(idOrMode);
  const base = {
    name: t.id,
    mode: t.mode,
    bg: t.ui.bgCanvas,
    fg: t.ui.textPrimary,
    cursor: t.ui.cursor,
    border: t.ui.borderHairline,
    chromeBg: t.ui.bgSubtle,
    muted: t.ui.textMuted,
    fontFamily: "'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
    fontSize: 14,
    palette: [...t.ansi],
  };
  return overrides && typeof overrides === "object" ? Object.assign(base, overrides) : base;
}

// @kennethanceyer/termrec-player
// asciicast v2 (.cast) parser, VT/ANSI emulator, and interactive flat monochrome player powered by UpLight themes.
const DEFAULT_FONT_FAMILY =
  "'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

function freezeTermrecTheme(spec) {
  return Object.freeze({
    ...spec,
    palette: Object.freeze([...spec.palette]),
  });
}

const BUILTIN_THEMES = Object.freeze({
  "uplight-dark": freezeTermrecTheme(toTermrecTheme(UPLIGHT_DARK, { fontFamily: DEFAULT_FONT_FAMILY })),
  "uplight-light": freezeTermrecTheme(toTermrecTheme(UPLIGHT_LIGHT, { fontFamily: DEFAULT_FONT_FAMILY })),
  "uplight-dusk": freezeTermrecTheme(toTermrecTheme(UPLIGHT_DUSK, { fontFamily: DEFAULT_FONT_FAMILY })),
  "uplight-paper": freezeTermrecTheme(toTermrecTheme(UPLIGHT_PAPER, { fontFamily: DEFAULT_FONT_FAMILY })),
  "minimal-dark": freezeTermrecTheme(toTermrecTheme(UPLIGHT_DARK, {
    name: "minimal-dark",
    bg: "#000000",
    fg: "#ffffff",
    cursor: "#ffffff",
    border: "#262626",
    chromeBg: "#111111",
    muted: "#a1a1aa",
    fontFamily: DEFAULT_FONT_FAMILY,
  })),
  "minimal-light": freezeTermrecTheme(toTermrecTheme(UPLIGHT_LIGHT, {
    name: "minimal-light",
    bg: "#ffffff",
    fg: "#101216",
    cursor: "#101216",
    border: "#eaeaea",
    chromeBg: "#fafafa",
    muted: "#52525b",
    fontFamily: DEFAULT_FONT_FAMILY,
  })),
  nord: Object.freeze({
    name: "nord",
    mode: "dark",
    bg: "#2e3440",
    fg: "#d8dee9",
    cursor: "#d8dee9",
    border: "#434c5e",
    chromeBg: "#242933",
    muted: "#8892a8",
    fontFamily: DEFAULT_FONT_FAMILY,
    fontSize: 14,
    palette: Object.freeze([
      "#3b4252", "#bf616a", "#a3be8c", "#ebcb8b",
      "#81a1c1", "#b48ead", "#88c0d0", "#e5e9f0",
      "#4c566a", "#bf616a", "#a3be8c", "#ebcb8b",
      "#81a1c1", "#b48ead", "#8fbcbb", "#eceff4",
    ]),
  }),
  dracula: Object.freeze({
    name: "dracula",
    mode: "dark",
    bg: "#282a36",
    fg: "#f8f8f2",
    cursor: "#f8f8f2",
    border: "#44475a",
    chromeBg: "#1e1f29",
    muted: "#9aa0b8",
    fontFamily: DEFAULT_FONT_FAMILY,
    fontSize: 14,
    palette: Object.freeze([
      "#21222c", "#ff5555", "#50fa7b", "#f1fa8c",
      "#bd93f9", "#ff79c6", "#8be9fd", "#f8f8f2",
      "#6272a4", "#ff6e6e", "#69ff94", "#ffffa5",
      "#d6acff", "#ff92df", "#a4ffff", "#ffffff",
    ]),
  }),
  "tokyo-night": Object.freeze({
    name: "tokyo-night",
    mode: "dark",
    bg: "#1a1b26",
    fg: "#c0caf5",
    cursor: "#c0caf5",
    border: "#292e42",
    chromeBg: "#16161e",
    muted: "#7982a9",
    fontFamily: DEFAULT_FONT_FAMILY,
    fontSize: 14,
    palette: Object.freeze([
      "#15161e", "#f7768e", "#9ece6a", "#e0af68",
      "#7aa2f7", "#bb9af7", "#7dcfff", "#a9b1d6",
      "#414868", "#f7768e", "#9ece6a", "#e0af68",
      "#7aa2f7", "#bb9af7", "#7dcfff", "#c0caf5",
    ]),
  }),
});

const CUBE_LEVELS = [0, 95, 135, 175, 215, 255];
const SPEED_PRESETS = [0.5, 1, 1.5, 2];
const STYLE_ELEMENT_ATTR = "data-termrec-player-styles";

function clampInt(value, min, max) {
  const n = Math.trunc(Number(value));
  if (!Number.isFinite(n)) return min;
  if (n < min) return min;
  if (n > max) return max;
  return n;
}

function byteToHex2(value) {
  return clampInt(value, 0, 255).toString(16).padStart(2, "0");
}

function rgbToHex(r, g, b) {
  return `#${byteToHex2(r)}${byteToHex2(g)}${byteToHex2(b)}`;
}

function isHexColor(value) {
  return typeof value === "string" && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value.trim());
}

function inferLightMode(bgHex) {
  if (!isHexColor(bgHex)) return false;
  let s = bgHex.trim().slice(1);
  if (s.length === 3) {
    s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  }
  const r = parseInt(s.slice(0, 2), 16);
  const g = parseInt(s.slice(2, 4), 16);
  const b = parseInt(s.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6;
}

function parsePaletteInput(rawPalette, fallbackPalette) {
  const base = Array.from(fallbackPalette);
  let items = null;
  if (Array.isArray(rawPalette)) {
    items = rawPalette;
  } else if (typeof rawPalette === "string" && rawPalette.trim() !== "") {
    items = rawPalette.split(":");
  }
  if (!items) return base;
  for (let i = 0; i < Math.min(items.length, 16); i += 1) {
    if (isHexColor(items[i])) {
      base[i] = items[i].trim();
    }
  }
  return base;
}

function resolveTheme(themeInput) {
  if (!themeInput || themeInput === "auto") {
    if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
      try {
        if (window.matchMedia("(prefers-color-scheme: light)").matches) {
          return { ...BUILTIN_THEMES["minimal-light"], palette: [...BUILTIN_THEMES["minimal-light"].palette] };
        }
      } catch {
        // Ignore matchMedia errors in restricted environments
      }
    }
    return { ...BUILTIN_THEMES["minimal-dark"], palette: [...BUILTIN_THEMES["minimal-dark"].palette] };
  }

  if (typeof themeInput === "string") {
    const key = themeInput.trim().toLowerCase();
    if (key === "uplight-dark") {
      return { ...BUILTIN_THEMES["uplight-dark"], palette: [...BUILTIN_THEMES["uplight-dark"].palette] };
    }
    if (key === "uplight-light") {
      return { ...BUILTIN_THEMES["uplight-light"], palette: [...BUILTIN_THEMES["uplight-light"].palette] };
    }
    if (key === "uplight-dusk" || key === "dusk") {
      return { ...BUILTIN_THEMES["uplight-dusk"], palette: [...BUILTIN_THEMES["uplight-dusk"].palette] };
    }
    if (key === "uplight-paper" || key === "paper") {
      return { ...BUILTIN_THEMES["uplight-paper"], palette: [...BUILTIN_THEMES["uplight-paper"].palette] };
    }
    if (key === "dark" || key === "minimal-dark") {
      return { ...BUILTIN_THEMES["minimal-dark"], palette: [...BUILTIN_THEMES["minimal-dark"].palette] };
    }
    if (key === "light" || key === "minimal-light") {
      return { ...BUILTIN_THEMES["minimal-light"], palette: [...BUILTIN_THEMES["minimal-light"].palette] };
    }
    if (key === "nord") {
      return { ...BUILTIN_THEMES.nord, palette: [...BUILTIN_THEMES.nord.palette] };
    }
    if (key === "dracula") {
      return { ...BUILTIN_THEMES.dracula, palette: [...BUILTIN_THEMES.dracula.palette] };
    }
    if (key === "tokyo-night" || key === "tokyonight") {
      return { ...BUILTIN_THEMES["tokyo-night"], palette: [...BUILTIN_THEMES["tokyo-night"].palette] };
    }
    return { ...BUILTIN_THEMES["minimal-dark"], palette: [...BUILTIN_THEMES["minimal-dark"].palette] };
  }

  if (typeof themeInput === "object") {
    const namedBase =
      typeof themeInput.name === "string" && themeInput.name.trim() !== ""
        ? resolveTheme(themeInput.name)
        : resolveTheme(inferLightMode(themeInput.bg) ? "minimal-light" : "minimal-dark");
    const bg = isHexColor(themeInput.bg) ? themeInput.bg.trim() : namedBase.bg;
    const fg = isHexColor(themeInput.fg) ? themeInput.fg.trim() : namedBase.fg;
    const mode = themeInput.mode === "light" || themeInput.mode === "dark"
      ? themeInput.mode
      : inferLightMode(bg)
        ? "light"
        : "dark";
    const defaultSurface = mode === "light" ? BUILTIN_THEMES["minimal-light"] : BUILTIN_THEMES["minimal-dark"];
    return {
      name: typeof themeInput.name === "string" && themeInput.name.trim() !== "" ? themeInput.name.trim() : namedBase.name,
      mode,
      bg,
      fg,
      cursor: isHexColor(themeInput.cursor) ? themeInput.cursor.trim() : fg,
      border: isHexColor(themeInput.border) ? themeInput.border.trim() : defaultSurface.border,
      chromeBg: isHexColor(themeInput.chromeBg) ? themeInput.chromeBg.trim() : defaultSurface.chromeBg,
      muted: isHexColor(themeInput.muted) ? themeInput.muted.trim() : defaultSurface.muted,
      fontFamily:
        typeof themeInput.fontFamily === "string" && themeInput.fontFamily.trim() !== ""
          ? themeInput.fontFamily.trim()
          : namedBase.fontFamily,
      fontSize:
        typeof themeInput.fontSize === "number" && themeInput.fontSize > 0
          ? clampInt(themeInput.fontSize, 10, 28)
          : namedBase.fontSize,
      palette: parsePaletteInput(themeInput.palette, namedBase.palette),
    };
  }

  return { ...BUILTIN_THEMES["minimal-dark"], palette: [...BUILTIN_THEMES["minimal-dark"].palette] };
}

function resolveColor256(code, theme) {
  const c = clampInt(code, 0, 255);
  if (c < 16) {
    return theme.palette[c] || theme.fg;
  }
  if (c >= 232) {
    const gray = 8 + (c - 232) * 10;
    return rgbToHex(gray, gray, gray);
  }
  const n = c - 16;
  const r = Math.floor(n / 36);
  const g = Math.floor((n % 36) / 6);
  const b = n % 6;
  return rgbToHex(CUBE_LEVELS[r], CUBE_LEVELS[g], CUBE_LEVELS[b]);
}

function escapeHtml(text) {
  let out = "";
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === "&") out += "&amp;";
    else if (ch === "<") out += "&lt;";
    else if (ch === ">") out += "&gt;";
    else if (ch === '"') out += "&quot;";
    else if (ch === "'") out += "&#39;";
    else out += ch;
  }
  return out;
}

function isZeroWidthCodepoint(cp) {
  if (cp >= 0x0300 && cp <= 0x036f) return true;
  if (cp >= 0x1160 && cp <= 0x11ff) return true;
  if (cp >= 0x200b && cp <= 0x200f) return true;
  if (cp >= 0x202a && cp <= 0x202e) return true;
  if (cp >= 0x2060 && cp <= 0x206f) return true;
  if (cp >= 0x20d0 && cp <= 0x20ff) return true;
  if (cp >= 0xfe00 && cp <= 0xfe0f) return true;
  if (cp === 0xfeff) return true;
  return false;
}

function isWideCodepoint(cp) {
  if (cp >= 0x1100 && cp <= 0x115f) return true;
  if (cp >= 0x2e80 && cp <= 0x303e) return true;
  if (cp >= 0x3040 && cp <= 0x3247) return true;
  if (cp >= 0x3250 && cp <= 0x4dbf) return true;
  if (cp >= 0x4e00 && cp <= 0xa4cf) return true;
  if (cp >= 0xac00 && cp <= 0xd7a3) return true;
  if (cp >= 0xf900 && cp <= 0xfaff) return true;
  if (cp >= 0xfe10 && cp <= 0xfe19) return true;
  if (cp >= 0xfe30 && cp <= 0xfe6f) return true;
  if (cp >= 0xff01 && cp <= 0xff60) return true;
  if (cp >= 0xffe0 && cp <= 0xffe6) return true;
  if (cp >= 0x1f300 && cp <= 0x1faff) return true;
  if (cp >= 0x20000 && cp <= 0x3fffd) return true;
  return false;
}

function parseSgrIntoState(paramStr, state, theme) {
  if (paramStr === "") {
    state.fg = "";
    state.bg = "";
    state.attr = 0;
    return;
  }
  const parts = paramStr.split(";");
  let i = 0;
  while (i < parts.length) {
    const rawPart = parts[i].trim();
    if (rawPart.includes(":")) {
      const sub = rawPart.split(":").map((s) => s.trim());
      const lead = parseInt(sub[0] || "0", 10);
      if ((lead === 38 || lead === 48) && sub[1] === "5" && sub.length >= 3) {
        const col = resolveColor256(parseInt(sub[2], 10), theme);
        if (lead === 38) state.fg = col;
        else state.bg = col;
        i += 1;
        continue;
      }
      if ((lead === 38 || lead === 48) && sub[1] === "2" && sub.length >= 5) {
        const off = sub.length >= 6 ? 3 : 2;
        const col = rgbToHex(
          parseInt(sub[off], 10),
          parseInt(sub[off + 1], 10),
          parseInt(sub[off + 2], 10)
        );
        if (lead === 38) state.fg = col;
        else state.bg = col;
        i += 1;
        continue;
      }
    }

    const code = rawPart === "" ? 0 : parseInt(rawPart, 10);
    if (!Number.isFinite(code)) {
      i += 1;
      continue;
    }

    if (code === 0) {
      state.fg = "";
      state.bg = "";
      state.attr = 0;
    } else if (code === 1) {
      state.attr |= 1;
    } else if (code === 2) {
      state.attr |= 2;
    } else if (code === 3) {
      state.attr |= 4;
    } else if (code === 4) {
      state.attr |= 8;
    } else if (code === 7) {
      state.attr |= 16;
    } else if (code === 22) {
      state.attr &= ~3;
    } else if (code === 23) {
      state.attr &= ~4;
    } else if (code === 24) {
      state.attr &= ~8;
    } else if (code === 27) {
      state.attr &= ~16;
    } else if (code >= 30 && code <= 37) {
      state.fg = resolveColor256(code - 30, theme);
    } else if (code === 39) {
      state.fg = "";
    } else if (code >= 40 && code <= 47) {
      state.bg = resolveColor256(code - 40, theme);
    } else if (code === 49) {
      state.bg = "";
    } else if (code >= 90 && code <= 97) {
      state.fg = resolveColor256(code - 90 + 8, theme);
    } else if (code >= 100 && code <= 107) {
      state.bg = resolveColor256(code - 100 + 8, theme);
    } else if (code === 38 && i + 2 < parts.length && parts[i + 1].trim() === "5") {
      state.fg = resolveColor256(parseInt(parts[i + 2].trim(), 10), theme);
      i += 2;
    } else if (code === 38 && i + 4 < parts.length && parts[i + 1].trim() === "2") {
      state.fg = rgbToHex(
        parseInt(parts[i + 2].trim(), 10),
        parseInt(parts[i + 3].trim(), 10),
        parseInt(parts[i + 4].trim(), 10)
      );
      i += 4;
    } else if (code === 48 && i + 2 < parts.length && parts[i + 1].trim() === "5") {
      state.bg = resolveColor256(parseInt(parts[i + 2].trim(), 10), theme);
      i += 2;
    } else if (code === 48 && i + 4 < parts.length && parts[i + 1].trim() === "2") {
      state.bg = rgbToHex(
        parseInt(parts[i + 2].trim(), 10),
        parseInt(parts[i + 3].trim(), 10),
        parseInt(parts[i + 4].trim(), 10)
      );
      i += 4;
    }
    i += 1;
  }
}

function buildStyleString(fg, bg, attr, theme) {
  let resolvedFg = fg;
  let resolvedBg = bg;
  if ((attr & 16) !== 0) {
    const tmp = resolvedFg || theme.fg;
    resolvedFg = resolvedBg || theme.bg;
    resolvedBg = tmp;
  }
  const styles = [];
  if (resolvedFg) styles.push(`color:${resolvedFg}`);
  if (resolvedBg) styles.push(`background-color:${resolvedBg}`);
  if ((attr & 1) !== 0) styles.push("font-weight:700");
  if ((attr & 2) !== 0) styles.push("opacity:0.65");
  if ((attr & 4) !== 0) styles.push("font-style:italic");
  if ((attr & 8) !== 0) styles.push("text-decoration:underline");
  return styles.join(";");
}

function parseResizePayload(data) {
  if (typeof data !== "string") return null;
  const idx = data.indexOf("x");
  if (idx <= 0) return null;
  const cols = parseInt(data.slice(0, idx).trim(), 10);
  const rows = parseInt(data.slice(idx + 1).trim(), 10);
  if (!Number.isFinite(cols) || !Number.isFinite(rows) || cols < 1 || rows < 1) {
    return null;
  }
  return { cols, rows };
}

function parseCast(input, options = {}) {
  if (typeof input !== "string") {
    throw new Error("parseCast expects an asciicast v2 NDJSON string");
  }
  const lines = input.split(/\r?\n/);
  let headerLineIdx = -1;
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].trim() !== "") {
      headerLineIdx = i;
      break;
    }
  }
  if (headerLineIdx < 0) {
    throw new Error("Empty asciicast input: missing header line");
  }

  let rawHeader;
  try {
    rawHeader = JSON.parse(lines[headerLineIdx].trim());
  } catch (err) {
    throw new Error(`Invalid asciicast header JSON: ${err.message}`);
  }

  if (!rawHeader || typeof rawHeader !== "object" || Array.isArray(rawHeader)) {
    throw new Error("Invalid asciicast header: expected JSON object");
  }
  if (rawHeader.version !== 2) {
    throw new Error(`Unsupported asciicast version: ${String(rawHeader.version)}`);
  }

  const width =
    typeof rawHeader.width === "number" && rawHeader.width >= 1
      ? Math.trunc(rawHeader.width)
      : 80;
  const height =
    typeof rawHeader.height === "number" && rawHeader.height >= 1
      ? Math.trunc(rawHeader.height)
      : 24;
  const timestamp =
    typeof rawHeader.timestamp === "number" && Number.isFinite(rawHeader.timestamp)
      ? Math.trunc(rawHeader.timestamp)
      : 0;
  const headerIdleLimit =
    typeof rawHeader.idle_time_limit === "number" && Number.isFinite(rawHeader.idle_time_limit) && rawHeader.idle_time_limit > 0
      ? rawHeader.idle_time_limit
      : 0;
  const title = typeof rawHeader.title === "string" ? rawHeader.title : "";

  const rawTheme =
    rawHeader.theme && typeof rawHeader.theme === "object" && !Array.isArray(rawHeader.theme)
      ? rawHeader.theme
      : null;

  let fontFamily =
    rawTheme && typeof rawTheme.fontFamily === "string" && rawTheme.fontFamily.trim() !== ""
      ? rawTheme.fontFamily.trim()
      : "";
  let fontSize =
    rawTheme && typeof rawTheme.fontSize === "number" && rawTheme.fontSize > 0
      ? clampInt(rawTheme.fontSize, 10, 28)
      : 0;

  if (typeof rawHeader.font === "string" && rawHeader.font.trim() !== "") {
    fontFamily = rawHeader.font.trim();
  } else if (rawHeader.font && typeof rawHeader.font === "object" && !Array.isArray(rawHeader.font)) {
    if (typeof rawHeader.font.family === "string" && rawHeader.font.family.trim() !== "") {
      fontFamily = rawHeader.font.family.trim();
    }
    if (typeof rawHeader.font.size === "number" && rawHeader.font.size > 0) {
      fontSize = clampInt(rawHeader.font.size, 10, 28);
    }
  }

  const font = {
    family: fontFamily || DEFAULT_FONT_FAMILY,
    size: fontSize || 14,
  };

  const theme = rawTheme
    ? resolveTheme({
        ...rawTheme,
        fontFamily: font.family,
        fontSize: font.size,
      })
    : null;

  const effectiveIdleLimit =
    typeof options.idleTimeLimit === "number" && Number.isFinite(options.idleTimeLimit)
      ? Math.max(0, options.idleTimeLimit)
      : headerIdleLimit;

  const events = [];
  let prevRaw = 0;
  let clampedTime = 0;

  for (let i = headerLineIdx + 1; i < lines.length; i += 1) {
    const trimmed = lines[i].trim();
    if (trimmed === "") continue;
    let row;
    try {
      row = JSON.parse(trimmed);
    } catch {
      continue;
    }
    if (!Array.isArray(row) || row.length < 3) continue;
    const rawTime = row[0];
    const code = row[1];
    const data = row[2];
    if (typeof rawTime !== "number" || !Number.isFinite(rawTime)) continue;
    if (code !== "o" && code !== "i" && code !== "r" && code !== "m") continue;
    if (typeof data !== "string") continue;

    const clampedRaw = rawTime < 0 ? 0 : rawTime;
    let delta = clampedRaw - prevRaw;
    if (delta < 0) delta = 0;
    if (effectiveIdleLimit > 0 && delta > effectiveIdleLimit) {
      delta = effectiveIdleLimit;
    }
    clampedTime += delta;
    if (clampedRaw > prevRaw) prevRaw = clampedRaw;

    const normalizedTime = Math.round(clampedTime * 1_000_000) / 1_000_000;
    events.push({ time: normalizedTime, code, data });
  }

  const duration = events.length > 0 ? events[events.length - 1].time : 0;
  const markers = [];
  for (let i = 0; i < events.length; i += 1) {
    if (events[i].code === "m") {
      markers.push({ time: events[i].time, label: events[i].data });
    }
  }

  const header = {
    version: 2,
    width,
    height,
    timestamp,
    idleTimeLimit: effectiveIdleLimit,
    title,
    theme,
    font,
  };

  return {
    header,
    events,
    markers,
    duration,
    cols: width,
    rows: height,
  };
}

function castDuration(recording) {
  if (!recording || typeof recording !== "object") return 0;
  if (typeof recording.duration === "number" && Number.isFinite(recording.duration)) {
    return Math.max(0, recording.duration);
  }
  if (Array.isArray(recording.events) && recording.events.length > 0) {
    return Math.max(0, recording.events[recording.events.length - 1].time || 0);
  }
  return 0;
}

function renderAnsiToHtml(text, options = {}) {
  if (typeof text !== "string" || text.length === 0) return "";
  const theme = resolveTheme(options.theme || "minimal-dark");
  const state = { fg: "", bg: "", attr: 0 };

  let out = "";
  let buf = "";

  const flush = () => {
    if (buf.length === 0) return;
    const escaped = escapeHtml(buf);
    const style = buildStyleString(state.fg, state.bg, state.attr, theme);
    if (style) {
      out += `<span style="${style}">${escaped}</span>`;
    } else {
      out += escaped;
    }
    buf = "";
  };

  let i = 0;
  const n = text.length;
  while (i < n) {
    const code = text.charCodeAt(i);
    if (code === 27) {
      if (i + 1 >= n) break;
      const next = text.charCodeAt(i + 1);
      if (next === 91) {
        // CSI sequence: \x1b[ ... final byte (0x40..0x7e)
        let j = i + 2;
        while (j < n) {
          const b = text.charCodeAt(j);
          if (b >= 64 && b <= 126) break;
          j += 1;
        }
        if (j < n) {
          const fin = text.charCodeAt(j);
          if (fin === 109) {
            flush();
            parseSgrIntoState(text.slice(i + 2, j), state, theme);
          }
          i = j + 1;
        } else {
          break;
        }
        continue;
      }
      if (next === 93) {
        // OSC sequence: \x1b] ... (\x07 or \x1b\\)
        let j = i + 2;
        while (j < n) {
          const b = text.charCodeAt(j);
          if (b === 7) {
            j += 1;
            break;
          }
          if (b === 27 && j + 1 < n && text.charCodeAt(j + 1) === 92) {
            j += 2;
            break;
          }
          j += 1;
        }
        i = j;
        continue;
      }
      if (next === 40 || next === 41 || next === 42 || next === 43) {
        // Charset designation \x1b(B
        i = Math.min(n, i + 3);
        continue;
      }
      i += 2;
      continue;
    }
    buf += text[i];
    i += 1;
  }

  flush();
  return out;
}

function createTerminalEmulator(cols = 80, rows = 24, options = {}) {
  let theme = resolveTheme(options.theme || "minimal-dark");
  let width = clampInt(cols, 1, 1000);
  let height = clampInt(rows, 1, 1000);

  let curRow = 0;
  let curCol = 0;
  let savedRow = 0;
  let savedCol = 0;
  let savedFg = "";
  let savedBg = "";
  let savedAttr = 0;
  let cursorVisible = true;
  let sgr = { fg: "", bg: "", attr: 0 };

  let glyphs = [];
  let fgs = [];
  let bgs = [];
  let attrs = [];

  let inAltScreen = false;
  let altBuffer = null;

  // Parser state: 0=normal, 1=esc, 2=csi, 3=osc, 4=oscEsc, 5=escSkip1
  let pState = 0;
  let escBuf = "";
  let hasLastGlyph = false;
  let lastRow = 0;
  let lastCol = 0;

  function allocGrid(c, r) {
    const total = c * r;
    glyphs = new Array(total).fill(" ");
    fgs = new Array(total).fill("");
    bgs = new Array(total).fill("");
    attrs = new Array(total).fill(0);
  }

  function resetLastGlyph() {
    hasLastGlyph = false;
  }

  function clearWideConflict(row, col) {
    if (row < 0 || row >= height || col < 0 || col >= width) return;
    const idx = row * width + col;
    if (glyphs[idx] === "") {
      glyphs[idx] = " ";
      if (col > 0) glyphs[idx - 1] = " ";
    } else if (col + 1 < width && glyphs[idx + 1] === "") {
      glyphs[idx] = " ";
      glyphs[idx + 1] = " ";
    }
  }

  function clearRange(startIdx, endIdx) {
    const total = width * height;
    const s = clampInt(startIdx, 0, total);
    const e = clampInt(endIdx, 0, total);
    if (s < e) {
      if (s < total && glyphs[s] === "" && s % width > 0) {
        glyphs[s - 1] = " ";
      }
      if (e < total && glyphs[e] === "") {
        glyphs[e] = " ";
      }
    }
    for (let i = s; i < e; i += 1) {
      glyphs[i] = " ";
      fgs[i] = "";
      bgs[i] = sgr.bg;
      attrs[i] = 0;
    }
  }

  function scrollUp() {
    const total = width * height;
    for (let i = 0; i < total - width; i += 1) {
      glyphs[i] = glyphs[i + width];
      fgs[i] = fgs[i + width];
      bgs[i] = bgs[i + width];
      attrs[i] = attrs[i + width];
    }
    clearRange(total - width, total);
    if (hasLastGlyph) {
      lastRow -= 1;
      if (lastRow < 0) resetLastGlyph();
    }
  }

  function scrollDown() {
    for (let r = height - 1; r > 0; r -= 1) {
      const dst = r * width;
      const src = (r - 1) * width;
      for (let c = 0; c < width; c += 1) {
        glyphs[dst + c] = glyphs[src + c];
        fgs[dst + c] = fgs[src + c];
        bgs[dst + c] = bgs[src + c];
        attrs[dst + c] = attrs[src + c];
      }
    }
    clearRange(0, width);
    if (hasLastGlyph) {
      lastRow += 1;
      if (lastRow >= height) resetLastGlyph();
    }
  }

  function insertLines(count) {
    const n = count > 0 ? count : 1;
    for (let r = height - 1; r >= curRow + n; r -= 1) {
      const dst = r * width;
      const src = (r - n) * width;
      for (let c = 0; c < width; c += 1) {
        glyphs[dst + c] = glyphs[src + c];
        fgs[dst + c] = fgs[src + c];
        bgs[dst + c] = bgs[src + c];
        attrs[dst + c] = attrs[src + c];
      }
    }
    clearRange(curRow * width, Math.min(height, curRow + n) * width);
    curCol = 0;
    resetLastGlyph();
  }

  function deleteLines(count) {
    const n = count > 0 ? count : 1;
    for (let r = curRow; r < height - n; r += 1) {
      const dst = r * width;
      const src = (r + n) * width;
      for (let c = 0; c < width; c += 1) {
        glyphs[dst + c] = glyphs[src + c];
        fgs[dst + c] = fgs[src + c];
        bgs[dst + c] = bgs[src + c];
        attrs[dst + c] = attrs[src + c];
      }
    }
    clearRange(Math.max(curRow, height - n) * width, height * width);
    curCol = 0;
    resetLastGlyph();
  }

  function deleteChars(count) {
    const n = count > 0 ? count : 1;
    const col = clampInt(curCol, 0, width - 1);
    clearWideConflict(curRow, col);
    if (col + n < width) clearWideConflict(curRow, col + n);
    const base = curRow * width;
    if (n >= width - col) {
      clearRange(base + col, base + width);
      resetLastGlyph();
      return;
    }
    for (let i = col; i < width - n; i += 1) {
      glyphs[base + i] = glyphs[base + i + n];
      fgs[base + i] = fgs[base + i + n];
      bgs[base + i] = bgs[base + i + n];
      attrs[base + i] = attrs[base + i + n];
    }
    clearRange(base + width - n, base + width);
    resetLastGlyph();
  }

  function insertChars(count) {
    const n = count > 0 ? count : 1;
    const col = clampInt(curCol, 0, width - 1);
    clearWideConflict(curRow, col);
    const base = curRow * width;
    if (n >= width - col) {
      clearRange(base + col, base + width);
      resetLastGlyph();
      return;
    }
    for (let i = width - 1; i >= col + n; i -= 1) {
      glyphs[base + i] = glyphs[base + i - n];
      fgs[base + i] = fgs[base + i - n];
      bgs[base + i] = bgs[base + i - n];
      attrs[base + i] = attrs[base + i - n];
    }
    clearRange(base + col, base + col + n);
    resetLastGlyph();
  }

  function eraseChars(count) {
    const n = count > 0 ? count : 1;
    const col = clampInt(curCol, 0, width - 1);
    const base = curRow * width;
    clearRange(base + col, Math.min(width, col + n) + base);
    resetLastGlyph();
  }

  function enterAltScreen() {
    if (inAltScreen) return;
    altBuffer = {
      glyphs: [...glyphs],
      fgs: [...fgs],
      bgs: [...bgs],
      attrs: [...attrs],
      curRow,
      curCol,
    };
    inAltScreen = true;
    clearRange(0, width * height);
    curRow = 0;
    curCol = 0;
    resetLastGlyph();
  }

  function leaveAltScreen() {
    if (!inAltScreen || !altBuffer) return;
    glyphs = [...altBuffer.glyphs];
    fgs = [...altBuffer.fgs];
    bgs = [...altBuffer.bgs];
    attrs = [...altBuffer.attrs];
    curRow = clampInt(altBuffer.curRow, 0, height - 1);
    curCol = clampInt(altBuffer.curCol, 0, width - 1);
    inAltScreen = false;
    altBuffer = null;
    resetLastGlyph();
  }

  function putGlyph(ch, wide) {
    if (curCol >= width) {
      curCol = 0;
      curRow += 1;
      if (curRow >= height) {
        scrollUp();
        curRow = height - 1;
      }
    }
    if (wide && curCol + 1 >= width && width > 1) {
      clearWideConflict(curRow, curCol);
      glyphs[curRow * width + curCol] = " ";
      curCol = 0;
      curRow += 1;
      if (curRow >= height) {
        scrollUp();
        curRow = height - 1;
      }
    }
    clearWideConflict(curRow, curCol);
    if (wide && curCol + 1 < width) clearWideConflict(curRow, curCol + 1);
    const idx = curRow * width + curCol;
    glyphs[idx] = ch;
    fgs[idx] = sgr.fg;
    bgs[idx] = sgr.bg;
    attrs[idx] = sgr.attr;
    hasLastGlyph = true;
    lastRow = curRow;
    lastCol = curCol;
    curCol += 1;
    if (wide && curCol < width) {
      const idx2 = curRow * width + curCol;
      glyphs[idx2] = "";
      fgs[idx2] = sgr.fg;
      bgs[idx2] = sgr.bg;
      attrs[idx2] = sgr.attr;
      curCol += 1;
    }
  }

  function handleCsi(body, finCode) {
    const isPriv = body.startsWith("?");
    const clean = isPriv ? body.slice(1) : body;

    if (isPriv && (finCode === 104 || finCode === 108)) {
      const enabled = finCode === 104;
      for (const part of clean.split(";")) {
        const m = parseInt(part.trim(), 10);
        if (m === 25) cursorVisible = enabled;
        else if (m === 1049 || m === 1047 || m === 47) {
          if (enabled) enterAltScreen();
          else leaveAltScreen();
        }
      }
      return;
    }

    if (finCode === 109) {
      parseSgrIntoState(clean, sgr, theme);
      return;
    }

    if (finCode === 72 || finCode === 102) {
      let row = 1;
      let col = 1;
      if (clean !== "") {
        const parts = clean.split(";");
        if (parts[0] && parts[0].trim() !== "") row = parseInt(parts[0].trim(), 10) || 1;
        if (parts[1] && parts[1].trim() !== "") col = parseInt(parts[1].trim(), 10) || 1;
      }
      curRow = clampInt(row - 1, 0, height - 1);
      curCol = clampInt(col - 1, 0, width - 1);
      resetLastGlyph();
      return;
    }

    const parsedN = clean === "" ? 1 : parseInt(clean, 10);
    const n = Number.isFinite(parsedN) && parsedN > 0 ? parsedN : 1;

    if (finCode === 65) { curRow = clampInt(curRow - n, 0, height - 1); resetLastGlyph(); return; }
    if (finCode === 66) { curRow = clampInt(curRow + n, 0, height - 1); resetLastGlyph(); return; }
    if (finCode === 67) { curCol = clampInt(curCol + n, 0, width - 1); resetLastGlyph(); return; }
    if (finCode === 68) { curCol = clampInt(curCol - n, 0, width - 1); resetLastGlyph(); return; }
    if (finCode === 71 || finCode === 96) { curCol = clampInt(n - 1, 0, width - 1); resetLastGlyph(); return; }
    if (finCode === 100) { curRow = clampInt(n - 1, 0, height - 1); resetLastGlyph(); return; }
    if (finCode === 69) { curRow = clampInt(curRow + n, 0, height - 1); curCol = 0; resetLastGlyph(); return; }
    if (finCode === 70) { curRow = clampInt(curRow - n, 0, height - 1); curCol = 0; resetLastGlyph(); return; }
    if (finCode === 80) { deleteChars(n); return; }
    if (finCode === 64) { insertChars(n); return; }
    if (finCode === 88) { eraseChars(n); return; }
    if (finCode === 76) { insertLines(n); return; }
    if (finCode === 77) { deleteLines(n); return; }
    if (finCode === 83) { for (let k = 0; k < n; k += 1) scrollUp(); return; }
    if (finCode === 84) { for (let k = 0; k < n; k += 1) scrollDown(); return; }

    if (finCode === 74) {
      const mode = clean === "" ? 0 : parseInt(clean, 10) || 0;
      const colC = clampInt(curCol, 0, width - 1);
      const cur = curRow * width + colC;
      const total = width * height;
      if (mode === 2 || mode === 3) clearRange(0, total);
      else if (mode === 1) clearRange(0, cur + 1);
      else clearRange(cur, total);
      resetLastGlyph();
      return;
    }

    if (finCode === 75) {
      const mode = clean === "" ? 0 : parseInt(clean, 10) || 0;
      const ls = curRow * width;
      const le = ls + width;
      const colC = clampInt(curCol, 0, width - 1);
      const cur = ls + colC;
      if (mode === 2) clearRange(ls, le);
      else if (mode === 1) clearRange(ls, cur + 1);
      else clearRange(cur, le);
      resetLastGlyph();
      return;
    }

    if (finCode === 115) {
      savedRow = curRow;
      savedCol = curCol;
      savedFg = sgr.fg;
      savedBg = sgr.bg;
      savedAttr = sgr.attr;
      return;
    }

    if (finCode === 117) {
      curRow = clampInt(savedRow, 0, height - 1);
      curCol = clampInt(savedCol, 0, width - 1);
      sgr.fg = savedFg;
      sgr.bg = savedBg;
      sgr.attr = savedAttr;
      resetLastGlyph();
    }
  }

  function reset(newCols = width, newRows = height) {
    width = clampInt(newCols, 1, 1000);
    height = clampInt(newRows, 1, 1000);
    curRow = 0;
    curCol = 0;
    savedRow = 0;
    savedCol = 0;
    savedFg = "";
    savedBg = "";
    savedAttr = 0;
    cursorVisible = true;
    sgr = { fg: "", bg: "", attr: 0 };
    inAltScreen = false;
    altBuffer = null;
    pState = 0;
    escBuf = "";
    resetLastGlyph();
    allocGrid(width, height);
  }

  function resize(newCols, newRows) {
    const nc = clampInt(newCols, 1, 1000);
    const nr = clampInt(newRows, 1, 1000);
    if (nc === width && nr === height) return;
    const total = nc * nr;
    const ng = new Array(total).fill(" ");
    const nf = new Array(total).fill("");
    const nb = new Array(total).fill("");
    const na = new Array(total).fill(0);
    const copyR = Math.min(height, nr);
    const copyC = Math.min(width, nc);
    for (let r = 0; r < copyR; r += 1) {
      for (let c = 0; c < copyC; c += 1) {
        const src = r * width + c;
        const dst = r * nc + c;
        ng[dst] = glyphs[src];
        nf[dst] = fgs[src];
        nb[dst] = bgs[src];
        na[dst] = attrs[src];
      }
      if (copyC < width && copyC > 0 && glyphs[r * width + copyC] === "") {
        ng[r * nc + copyC - 1] = " ";
      }
    }
    width = nc;
    height = nr;
    glyphs = ng;
    fgs = nf;
    bgs = nb;
    attrs = na;
    curRow = clampInt(curRow, 0, nr - 1);
    curCol = clampInt(curCol, 0, nc - 1);
    resetLastGlyph();
  }

  function feed(chunk) {
    if (typeof chunk !== "string" || chunk.length === 0) return;
    let i = 0;
    const n = chunk.length;
    while (i < n) {
      const code = chunk.charCodeAt(i);
      if (pState === 0) {
        if (code === 27) {
          pState = 1;
          escBuf = "";
          i += 1;
          continue;
        }
        if (code === 13) {
          curCol = 0;
          resetLastGlyph();
          i += 1;
          continue;
        }
        if (code === 10) {
          curRow += 1;
          if (curRow >= height) {
            scrollUp();
            curRow = height - 1;
          }
          resetLastGlyph();
          i += 1;
          continue;
        }
        if (code === 8) {
          if (curCol > 0) curCol -= 1;
          resetLastGlyph();
          i += 1;
          continue;
        }
        if (code === 9) {
          const nextTab = (Math.floor(curCol / 8) + 1) * 8;
          curCol = nextTab >= width ? width - 1 : nextTab;
          resetLastGlyph();
          i += 1;
          continue;
        }
        if (code < 32 || code === 127) {
          i += 1;
          continue;
        }
        const cp = chunk.codePointAt(i);
        const step = cp > 0xffff ? 2 : 1;
        const ch = chunk.slice(i, i + step);
        if (isZeroWidthCodepoint(cp)) {
          if (hasLastGlyph && lastRow >= 0 && lastRow < height && lastCol >= 0 && lastCol < width) {
            const idx = lastRow * width + lastCol;
            if (glyphs[idx] !== "" && glyphs[idx] !== " ") {
              glyphs[idx] += ch;
            }
          }
        } else {
          putGlyph(ch, isWideCodepoint(cp));
        }
        i += step;
        continue;
      }

      if (pState === 1) {
        if (code === 91) {
          pState = 2;
          escBuf = "";
        } else if (code === 93) {
          pState = 3;
          escBuf = "";
        } else if (code === 40 || code === 41 || code === 42 || code === 43) {
          pState = 5;
        } else if (code === 55) {
          savedRow = curRow;
          savedCol = curCol;
          savedFg = sgr.fg;
          savedBg = sgr.bg;
          savedAttr = sgr.attr;
          pState = 0;
        } else if (code === 56) {
          curRow = clampInt(savedRow, 0, height - 1);
          curCol = clampInt(savedCol, 0, width - 1);
          sgr.fg = savedFg;
          sgr.bg = savedBg;
          sgr.attr = savedAttr;
          resetLastGlyph();
          pState = 0;
        } else if (code === 77) {
          if (curRow > 0) curRow -= 1;
          else scrollDown();
          resetLastGlyph();
          pState = 0;
        } else if (code === 99) {
          reset(width, height);
        } else {
          pState = 0;
        }
        i += 1;
        continue;
      }

      if (pState === 2) {
        if (code >= 64 && code <= 126) {
          handleCsi(escBuf, code);
          pState = 0;
          escBuf = "";
        } else {
          escBuf += chunk[i];
        }
        i += 1;
        continue;
      }

      if (pState === 3) {
        if (code === 7) pState = 0;
        else if (code === 27) pState = 4;
        i += 1;
        continue;
      }

      if (pState === 4 || pState === 5) {
        pState = 0;
        i += 1;
      }
    }
  }

  function getLines() {
    const out = [];
    for (let r = 0; r < height; r += 1) {
      let line = "";
      const base = r * width;
      for (let c = 0; c < width; c += 1) {
        const g = glyphs[base + c];
        if (g !== "") line += g;
      }
      out.push(line.replace(/\s+$/, ""));
    }
    return out;
  }

  function getPlainText() {
    const lines = getLines();
    let end = lines.length;
    while (end > 0 && lines[end - 1] === "") {
      end -= 1;
    }
    return lines.slice(0, end).join("\n");
  }

  function toHtml(renderOptions = {}) {
    const showCursor = renderOptions.showCursor !== false && cursorVisible;
    const snapCol = clampInt(curCol, 0, width - 1);
    const htmlRows = [];

    for (let r = 0; r < height; r += 1) {
      const base = r * width;
      let lastNonEmpty = -1;
      for (let c = width - 1; c >= 0; c -= 1) {
        const idx = base + c;
        const isCur = showCursor && r === curRow && c === snapCol;
        if (glyphs[idx] !== " " || bgs[idx] !== "" || (attrs[idx] & 16) !== 0 || isCur) {
          lastNonEmpty = c;
          break;
        }
      }
      if (lastNonEmpty < 0) {
        htmlRows.push("");
        continue;
      }

      let rowHtml = "";
      let runText = "";
      let runKey = "";
      let runStyle = "";

      const flushRun = () => {
        if (runText === "") return;
        const esc = escapeHtml(runText);
        if (runStyle) rowHtml += `<span style="${runStyle}">${esc}</span>`;
        else rowHtml += esc;
        runText = "";
      };

      for (let c = 0; c <= lastNonEmpty; c += 1) {
        const idx = base + c;
        const g = glyphs[idx];
        if (g === "") continue;
        const isCur = showCursor && r === curRow && c === snapCol;
        if (isCur) {
          flushRun();
          rowHtml += `<span class="trp-cursor">${escapeHtml(g)}</span>`;
          runKey = "";
          runStyle = "";
          continue;
        }
        const key = `${fgs[idx]}|${bgs[idx]}|${attrs[idx]}`;
        if (key !== runKey) {
          flushRun();
          runKey = key;
          runStyle = buildStyleString(fgs[idx], bgs[idx], attrs[idx], theme);
        }
        runText += g;
      }
      flushRun();
      htmlRows.push(rowHtml);
    }

    return htmlRows.join("\n");
  }

  function setTheme(nextTheme) {
    theme = resolveTheme(nextTheme);
  }

  function getState() {
    return {
      cols: width,
      rows: height,
      cursorRow: curRow,
      cursorCol: clampInt(curCol, 0, width - 1),
      cursorVisible,
      inAltScreen,
    };
  }

  allocGrid(width, height);

  return {
    feed,
    resize,
    reset,
    setTheme,
    getLines,
    getPlainText,
    toHtml,
    getState,
  };
}

function castFrameAt(castInput, timeSec, options = {}) {
  const recording = typeof castInput === "string" ? parseCast(castInput, options) : castInput;
  const target = Math.max(0, Number.isFinite(timeSec) ? timeSec : 0);
  const theme = resolveTheme(options.theme || recording.header.theme || "minimal-dark");
  const emu = createTerminalEmulator(recording.header.width, recording.header.height, { theme });

  for (let i = 0; i < recording.events.length; i += 1) {
    const ev = recording.events[i];
    if (ev.time > target) break;
    if (ev.code === "o") {
      emu.feed(ev.data);
    } else if (ev.code === "r") {
      const dims = parseResizePayload(ev.data);
      if (dims) emu.resize(dims.cols, dims.rows);
    }
  }

  const state = emu.getState();
  return {
    time: Math.min(target, recording.duration),
    cols: state.cols,
    rows: state.rows,
    lines: emu.getLines(),
    text: emu.getPlainText(),
    html: emu.toHtml({ showCursor: options.showCursor }),
    cursorRow: state.cursorRow,
    cursorCol: state.cursorCol,
    cursorVisible: state.cursorVisible,
  };
}

function createCastPlayerEngine(castInput, options = {}) {
  const recording = typeof castInput === "string" ? parseCast(castInput, options) : castInput;
  let theme = resolveTheme(options.theme || recording.header.theme || "minimal-dark");
  let speed = typeof options.speed === "number" && options.speed > 0 ? options.speed : 1;
  const loop = Boolean(options.loop);

  let currentTime = 0;
  let eventIndex = 0;
  let playing = false;
  const duration = castDuration(recording);
  const markers = Array.isArray(recording.markers)
    ? recording.markers.slice()
    : (Array.isArray(recording.events)
        ? recording.events.filter((ev) => ev.code === "m").map((ev) => ({ time: ev.time, label: ev.data }))
        : []);

  let emu = createTerminalEmulator(recording.header.width, recording.header.height, { theme });

  function applyEvent(ev) {
    if (ev.code === "o") {
      emu.feed(ev.data);
    } else if (ev.code === "r") {
      const dims = parseResizePayload(ev.data);
      if (dims) emu.resize(dims.cols, dims.rows);
    }
  }

  function consumeUpTo(timeSec) {
    while (eventIndex < recording.events.length && recording.events[eventIndex].time <= timeSec) {
      applyEvent(recording.events[eventIndex]);
      eventIndex += 1;
    }
  }

  function isFinished() {
    return eventIndex >= recording.events.length && currentTime >= duration;
  }

  function reset() {
    currentTime = 0;
    eventIndex = 0;
    playing = false;
    emu = createTerminalEmulator(recording.header.width, recording.header.height, { theme });
  }

  function seek(timeSec) {
    const raw = Number.isFinite(timeSec) ? timeSec : 0;
    const clamped = Math.max(0, Math.min(raw, duration));
    currentTime = clamped;
    eventIndex = 0;
    emu = createTerminalEmulator(recording.header.width, recording.header.height, { theme });
    consumeUpTo(clamped);
    return getFrame();
  }

  function play() {
    if (isFinished()) {
      reset();
    }
    playing = true;
  }

  function pause() {
    playing = false;
  }

  function toggle() {
    if (playing) pause();
    else play();
    return playing;
  }

  function step(deltaSec) {
    const dt = Number.isFinite(deltaSec) && deltaSec > 0 ? deltaSec : 0;
    if (dt > 0) {
      currentTime = Math.min(duration, currentTime + dt * speed);
    }
    consumeUpTo(currentTime);
    if (isFinished()) {
      if (loop && duration > 0) {
        currentTime = 0;
        eventIndex = 0;
        emu = createTerminalEmulator(recording.header.width, recording.header.height, { theme });
        consumeUpTo(0);
      } else {
        playing = false;
      }
    }
    return getFrame();
  }

  function setSpeed(nextSpeed) {
    if (typeof nextSpeed !== "number" || !Number.isFinite(nextSpeed) || nextSpeed <= 0) {
      throw new Error("Playback speed must be a positive number");
    }
    speed = nextSpeed;
  }

  function setTheme(nextTheme) {
    theme = resolveTheme(nextTheme);
    const savedTime = currentTime;
    const wasPlaying = playing;
    seek(savedTime);
    playing = wasPlaying;
  }

  function getMarkers() {
    return markers.slice();
  }

  function getActiveMarkerIndex() {
    let active = -1;
    for (let i = 0; i < markers.length; i += 1) {
      if (markers[i].time <= currentTime + 0.0001) {
        active = i;
      } else {
        break;
      }
    }
    return active;
  }

  function seekToMarker(indexOrLabel) {
    let target = null;
    if (typeof indexOrLabel === "number") {
      if (indexOrLabel >= 0 && indexOrLabel < markers.length) {
        target = markers[indexOrLabel];
      }
    } else if (typeof indexOrLabel === "string") {
      for (let i = 0; i < markers.length; i += 1) {
        if (markers[i].label === indexOrLabel) {
          target = markers[i];
          break;
        }
      }
    }
    if (!target) return null;
    seek(target.time);
    return target;
  }

  function nextMarker() {
    for (let i = 0; i < markers.length; i += 1) {
      if (markers[i].time > currentTime + 0.0001) {
        seek(markers[i].time);
        return markers[i];
      }
    }
    return null;
  }

  function prevMarker() {
    let found = null;
    for (let i = 0; i < markers.length; i += 1) {
      if (markers[i].time < currentTime - 0.0001) {
        found = markers[i];
      }
    }
    if (!found) return null;
    seek(found.time);
    return found;
  }

  function getState() {
    const st = emu.getState();
    return {
      time: currentTime,
      duration,
      playing,
      speed,
      theme: theme.name,
      mode: theme.mode,
      cols: st.cols,
      rows: st.rows,
      finished: isFinished(),
      markers: getMarkers(),
      activeMarkerIndex: getActiveMarkerIndex(),
    };
  }

  function getFrame(renderOptions = {}) {
    const st = emu.getState();
    return {
      time: currentTime,
      duration,
      cols: st.cols,
      rows: st.rows,
      lines: emu.getLines(),
      text: emu.getPlainText(),
      html: emu.toHtml({ showCursor: renderOptions.showCursor }),
      cursorRow: st.cursorRow,
      cursorCol: st.cursorCol,
      cursorVisible: st.cursorVisible,
      playing,
      speed,
      theme,
    };
  }

  return {
    recording,
    play,
    pause,
    toggle,
    seek,
    step,
    reset,
    setSpeed,
    setTheme,
    isFinished,
    getMarkers,
    getActiveMarkerIndex,
    seekToMarker,
    nextMarker,
    prevMarker,
    getState,
    getFrame,
  };
}

function formatClock(sec) {
  const safe = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function createTermrecStyles() {
  return `
.trp-root {
  --trp-bg: #000000;
  --trp-surface: #111111;
  --trp-surface-hover: #1a1a1a;
  --trp-border: #262626;
  --trp-fg: #ffffff;
  --trp-muted: #a1a1aa;
  --trp-cursor-bg: #ffffff;
  --trp-cursor-fg: #000000;
  --trp-font-mono: ${DEFAULT_FONT_FAMILY};
  --trp-font-size: 14px;

  display: flex;
  flex-direction: column;
  width: 100%;
  box-sizing: border-box;
  background-color: var(--trp-bg);
  color: var(--trp-fg);
  border: 1px solid var(--trp-border);
  border-radius: 8px;
  overflow: hidden;
  font-family: var(--trp-font-mono);
  container-type: inline-size;
}

.trp-root[data-theme="light"] {
  --trp-bg: #ffffff;
  --trp-surface: #fafafa;
  --trp-surface-hover: #f0f0f2;
  --trp-border: #eaeaea;
  --trp-fg: #101216;
  --trp-muted: #52525b;
  --trp-cursor-bg: #101216;
  --trp-cursor-fg: #ffffff;
}

.trp-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 12px;
  background-color: var(--trp-surface);
  border-bottom: 1px solid var(--trp-border);
  font-size: 12px;
  line-height: 1.25;
  min-width: 0;
}

.trp-title {
  flex: 1 1 auto;
  min-width: 0;
  color: var(--trp-fg);
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.trp-dims {
  color: var(--trp-muted);
  font-feature-settings: "tnum";
  flex-shrink: 0;
}

.trp-viewport {
  padding: 16px;
  background-color: var(--trp-bg);
  overflow-x: auto;
}

.trp-screen {
  margin: 0;
  padding: 0;
  background: transparent;
  color: var(--trp-fg);
  font-family: var(--trp-font-mono);
  font-size: var(--trp-font-size);
  line-height: 1.45;
  white-space: pre;
  tab-size: 8;
}

.trp-cursor {
  background-color: var(--trp-cursor-bg);
  color: var(--trp-cursor-fg);
}

.trp-controls {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background-color: var(--trp-surface);
  border-top: 1px solid var(--trp-border);
  font-size: 12px;
  box-sizing: border-box;
  min-width: 0;
}

.trp-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 28px;
  padding: 0 8px;
  border: 1px solid var(--trp-border);
  border-radius: 6px;
  background-color: transparent;
  color: var(--trp-fg);
  font-family: var(--trp-font-mono);
  font-size: 12px;
  line-height: 1;
  font-feature-settings: "tnum";
  cursor: pointer;
  flex-shrink: 0;
}

.trp-btn:hover {
  background-color: var(--trp-surface-hover);
}

.trp-btn:focus-visible {
  outline: 1px solid var(--trp-fg);
  outline-offset: 1px;
}

.trp-btn-icon {
  width: 28px;
  padding: 0;
}

.trp-btn svg {
  pointer-events: none;
}

.trp-root:focus-visible {
  outline: 2px solid var(--trp-fg);
  outline-offset: -2px;
}

.trp-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.trp-scrubber-wrap {
  position: relative;
  flex: 1 1 auto;
  min-width: 80px;
  display: flex;
  align-items: center;
  height: 20px;
}

.trp-scrubber {
  width: 100%;
  flex: 1 1 auto;
  min-width: 0;
  height: 4px;
  margin: 0;
  appearance: none;
  -webkit-appearance: none;
  background: var(--trp-border);
  border-radius: 9999px;
  cursor: pointer;
}

.trp-scrubber::-webkit-slider-thumb {
  appearance: none;
  -webkit-appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 9999px;
  background: var(--trp-fg);
  border: none;
}

.trp-scrubber::-moz-range-thumb {
  width: 12px;
  height: 12px;
  border-radius: 9999px;
  background: var(--trp-fg);
  border: none;
}

.trp-marker-dot {
  position: absolute;
  top: 50%;
  width: 6px;
  height: 12px;
  padding: 0;
  margin: 0;
  transform: translate(-50%, -50%);
  border: 1px solid var(--trp-bg);
  border-radius: 2px;
  background: var(--trp-muted);
  cursor: pointer;
  z-index: 2;
}

.trp-marker-dot:hover,
.trp-marker-dot.is-active {
  background: var(--trp-fg);
}

.trp-markers {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background-color: var(--trp-surface);
  border-top: 1px solid var(--trp-border);
  overflow-x: auto;
  scrollbar-width: none;
  box-sizing: border-box;
  min-width: 0;
}

.trp-markers::-webkit-scrollbar {
  display: none;
}

.trp-marker-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 24px;
  padding: 0 8px;
  border: 1px solid var(--trp-border);
  border-radius: 9999px;
  background: transparent;
  color: var(--trp-muted);
  font-family: var(--trp-font-mono);
  font-size: 11px;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  flex-shrink: 0;
}

.trp-marker-pill:hover {
  color: var(--trp-fg);
  border-color: var(--trp-muted);
  background: var(--trp-surface-hover);
}

.trp-marker-pill.is-active {
  color: var(--trp-bg);
  background: var(--trp-fg);
  border-color: var(--trp-fg);
}

.trp-marker-pill:focus-visible,
.trp-marker-dot:focus-visible {
  outline: 1px solid var(--trp-fg);
  outline-offset: 1px;
}

.trp-time {
  color: var(--trp-muted);
  font-feature-settings: "tnum";
  white-space: nowrap;
  flex-shrink: 0;
}

@media (max-width: 480px) {
  .trp-header {
    gap: 8px;
    padding: 6px 8px;
    font-size: 11px;
  }

  .trp-viewport {
    padding: 12px;
  }

  .trp-controls {
    flex-wrap: wrap;
    gap: 6px;
    padding: 6px 8px;
    font-size: 11px;
  }

  .trp-btn {
    height: 26px;
    padding: 0 6px;
    font-size: 11px;
  }

  .trp-btn-icon {
    width: 26px;
    padding: 0;
  }

  .trp-scrubber-wrap {
    min-width: 60px;
    flex: 1 1 120px;
  }

  .trp-markers {
    padding: 6px 8px;
    gap: 5px;
  }

  .trp-time {
    font-size: 11px;
  }
}

@container (max-width: 420px) {
  .trp-header {
    gap: 8px;
    padding: 6px 8px;
    font-size: 11px;
  }

  .trp-viewport {
    padding: 12px;
  }

  .trp-controls {
    flex-wrap: wrap;
    gap: 6px;
    padding: 6px 8px;
    font-size: 11px;
  }

  .trp-btn {
    height: 26px;
    padding: 0 6px;
    font-size: 11px;
  }

  .trp-btn-icon {
    width: 26px;
    padding: 0;
  }

  .trp-scrubber-wrap {
    min-width: 60px;
    flex: 1 1 120px;
  }

  .trp-markers {
    padding: 6px 8px;
    gap: 5px;
  }

  .trp-time {
    font-size: 11px;
  }
}

@container (max-width: 380px) {
  .trp-scrubber-wrap {
    flex: 1 1 calc(100% - 40px);
  }

  .trp-time {
    margin-right: auto;
  }
}
`.trim();
}

const PLAY_ICON_SVG =
  '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M3 2l7 4-7 4V2z"/></svg>';
const PAUSE_ICON_SVG =
  '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><rect x="2.5" y="2" width="2.5" height="8"/><rect x="7" y="2" width="2.5" height="8"/></svg>';

function ensureStylesInjected(doc) {
  if (!doc || !doc.head) return;
  if (typeof doc.querySelector === "function" && doc.querySelector(`style[${STYLE_ELEMENT_ATTR}]`)) {
    return;
  }
  const styleEl = doc.createElement("style");
  styleEl.setAttribute(STYLE_ELEMENT_ATTR, "1");
  styleEl.textContent = createTermrecStyles();
  doc.head.appendChild(styleEl);
}

function mountTermrecPlayer(container, cast, options = {}) {
  if (!container || typeof container.appendChild !== "function") {
    throw new Error("mountTermrecPlayer requires a valid DOM container element");
  }
  const doc = container.ownerDocument || (typeof document !== "undefined" ? document : null);
  if (!doc) {
    throw new Error("mountTermrecPlayer requires a browser DOM document");
  }

  ensureStylesInjected(doc);

  const engine = createCastPlayerEngine(cast, options);
  const initialTheme = engine.getFrame().theme;
  const headerTitle =
    typeof options.title === "string"
      ? options.title
      : engine.recording.header.title;
  const showHeader = options.showHeader !== undefined ? Boolean(options.showHeader) : Boolean(headerTitle);
  const showControls = options.showControls !== false;

  container.innerHTML = "";

  const root = doc.createElement("div");
  root.className = "trp-root";
  root.tabIndex = 0;
  root.setAttribute("role", "region");
  root.setAttribute(
    "aria-label",
    headerTitle ? `Terminal recording: ${headerTitle}` : "Terminal recording player"
  );

  const liveRegion = doc.createElement("div");
  liveRegion.className = "trp-sr-only";
  liveRegion.setAttribute("aria-live", "polite");
  liveRegion.setAttribute("aria-atomic", "true");

  function announce(msg) {
    if (destroyed || !liveRegion) return;
    liveRegion.textContent = msg;
  }

  let titleEl = null;
  let dimsEl = null;
  if (showHeader) {
    const headerEl = doc.createElement("div");
    headerEl.className = "trp-header";
    titleEl = doc.createElement("span");
    titleEl.className = "trp-title";
    titleEl.textContent = headerTitle || "terminal";
    dimsEl = doc.createElement("span");
    dimsEl.className = "trp-dims";
    headerEl.appendChild(titleEl);
    headerEl.appendChild(dimsEl);
    root.appendChild(headerEl);
  }

  const viewport = doc.createElement("div");
  viewport.className = "trp-viewport";

  const screen = doc.createElement("pre");
  screen.className = "trp-screen";
  viewport.appendChild(screen);
  viewport.appendChild(liveRegion);
  root.appendChild(viewport);

  let playBtn = null;
  let scrubber = null;
  let timeEl = null;
  let speedBtn = null;
  let copyBtn = null;
  let copyTimer = null;
  const markers = engine.getMarkers();
  const markerDots = [];
  const markerPills = [];
  const markerListeners = [];

  if (showControls) {
    if (markers.length > 0) {
      const markerBar = doc.createElement("div");
      markerBar.className = "trp-markers";
      markerBar.setAttribute("role", "group");
      markerBar.setAttribute("aria-label", "Chapter markers");
      for (let mi = 0; mi < markers.length; mi += 1) {
        const mk = markers[mi];
        const pill = doc.createElement("button");
        pill.type = "button";
        pill.className = "trp-marker-pill";
        pill.textContent = `${String(mi + 1).padStart(2, "0")} ${mk.label}`;
        pill.setAttribute("aria-label", `Jump to chapter ${mi + 1}: ${mk.label} (${formatClock(mk.time)})`);
        const onPillClick = () => {
          engine.seekToMarker(mi);
          render();
          announce(`Chapter ${mi + 1}: ${mk.label} at ${formatClock(mk.time)}`);
        };
        pill.addEventListener("click", onPillClick);
        markerListeners.push({ el: pill, fn: onPillClick });
        markerPills.push(pill);
        markerBar.appendChild(pill);
      }
      root.appendChild(markerBar);
    }

    const controls = doc.createElement("div");
    controls.className = "trp-controls";

    playBtn = doc.createElement("button");
    playBtn.type = "button";
    playBtn.className = "trp-btn trp-btn-icon";
    playBtn.setAttribute("aria-label", "Play");
    playBtn.setAttribute("title", "Play / Pause (Space)");
    playBtn.innerHTML = PLAY_ICON_SVG;

    const scrubberWrap = doc.createElement("div");
    scrubberWrap.className = "trp-scrubber-wrap";

    scrubber = doc.createElement("input");
    scrubber.type = "range";
    scrubber.className = "trp-scrubber";
    scrubber.min = "0";
    scrubber.max = "1000";
    scrubber.value = "0";
    scrubber.setAttribute("aria-label", "Seek recording (Left/Right arrows seek 5 seconds)");
    scrubberWrap.appendChild(scrubber);

    const totalDur = engine.recording.duration;
    if (markers.length > 0 && totalDur > 0) {
      for (let mi = 0; mi < markers.length; mi += 1) {
        const mk = markers[mi];
        const pct = Math.max(0, Math.min(100, (mk.time / totalDur) * 100));
        const dot = doc.createElement("button");
        dot.type = "button";
        dot.className = "trp-marker-dot";
        dot.style.left = `${pct.toFixed(2)}%`;
        dot.setAttribute("title", `${mk.label} (${formatClock(mk.time)})`);
        dot.setAttribute("aria-label", `Chapter marker: ${mk.label} at ${formatClock(mk.time)}`);
        const onDotClick = () => {
          engine.seekToMarker(mi);
          render();
          announce(`Chapter ${mi + 1}: ${mk.label} at ${formatClock(mk.time)}`);
        };
        dot.addEventListener("click", onDotClick);
        markerListeners.push({ el: dot, fn: onDotClick });
        markerDots.push(dot);
        scrubberWrap.appendChild(dot);
      }
    }

    timeEl = doc.createElement("span");
    timeEl.className = "trp-time";

    speedBtn = doc.createElement("button");
    speedBtn.type = "button";
    speedBtn.className = "trp-btn";
    speedBtn.setAttribute("aria-label", "Playback speed");
    speedBtn.setAttribute("title", "Cycle speed (0.5x / 1x / 1.5x / 2x)");

    copyBtn = doc.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "trp-btn";
    copyBtn.textContent = "Copy";
    copyBtn.setAttribute("aria-label", "Copy terminal text");

    controls.appendChild(playBtn);
    controls.appendChild(scrubberWrap);
    controls.appendChild(timeEl);
    controls.appendChild(speedBtn);
    controls.appendChild(copyBtn);
    root.appendChild(controls);
  }

  container.appendChild(root);

  let rafId = null;
  let lastTickMs = 0;
  let destroyed = false;
  let lastRenderedHtml = null;
  let lastRenderedDims = null;
  let lastRenderedPlaying = null;
  let lastRenderedScrub = null;
  let lastRenderedTime = null;
  let lastRenderedSpeed = null;
  let lastRenderedMarkerIdx = -2;

  function applyThemeVars(th) {
    root.setAttribute("data-theme", th.mode === "light" ? "light" : "dark");
    root.style.setProperty("--trp-bg", th.bg);
    root.style.setProperty("--trp-fg", th.fg);
    root.style.setProperty("--trp-surface", th.chromeBg);
    root.style.setProperty("--trp-border", th.border);
    root.style.setProperty("--trp-muted", th.muted);
    root.style.setProperty("--trp-cursor-bg", th.cursor);
    root.style.setProperty("--trp-cursor-fg", th.bg);

    const fontFam =
      typeof options.fontFamily === "string" && options.fontFamily.trim() !== ""
        ? options.fontFamily.trim()
        : engine.recording.header.font.family || th.fontFamily;
    const fontSz =
      typeof options.fontSize === "number" && options.fontSize > 0
        ? clampInt(options.fontSize, 10, 28)
        : engine.recording.header.font.size || th.fontSize;
    root.style.setProperty("--trp-font-mono", fontFam);
    root.style.setProperty("--trp-font-size", `${fontSz}px`);
  }

  function render() {
    if (destroyed) return;
    const frame = engine.getFrame();
    if (frame.html !== lastRenderedHtml) {
      screen.innerHTML = frame.html;
      lastRenderedHtml = frame.html;
    }
    if (dimsEl) {
      const dimsText = `${frame.cols}x${frame.rows}`;
      if (dimsText !== lastRenderedDims) {
        dimsEl.textContent = dimsText;
        lastRenderedDims = dimsText;
      }
    }
    if (playBtn && frame.playing !== lastRenderedPlaying) {
      playBtn.innerHTML = frame.playing ? PAUSE_ICON_SVG : PLAY_ICON_SVG;
      playBtn.setAttribute("aria-label", frame.playing ? "Pause" : "Play");
      lastRenderedPlaying = frame.playing;
    }
    if (scrubber) {
      const ratio = frame.duration > 0 ? frame.time / frame.duration : 0;
      const scrubVal = String(Math.round(ratio * 1000));
      if (scrubVal !== lastRenderedScrub) {
        scrubber.value = scrubVal;
        lastRenderedScrub = scrubVal;
      }
    }
    if (timeEl) {
      const timeText = `${formatClock(frame.time)} / ${formatClock(frame.duration)}`;
      if (timeText !== lastRenderedTime) {
        timeEl.textContent = timeText;
        lastRenderedTime = timeText;
      }
    }
    if (speedBtn) {
      const speedText = `${frame.speed}x`;
      if (speedText !== lastRenderedSpeed) {
        speedBtn.textContent = speedText;
        speedBtn.setAttribute("aria-label", `Playback speed ${speedText}`);
        lastRenderedSpeed = speedText;
      }
    }
    if (markerPills.length > 0 || markerDots.length > 0) {
      const activeMk = engine.getActiveMarkerIndex();
      if (activeMk !== lastRenderedMarkerIdx) {
        for (let mi = 0; mi < markerPills.length; mi += 1) {
          const isAct = mi === activeMk;
          markerPills[mi].className = isAct ? "trp-marker-pill is-active" : "trp-marker-pill";
          if (isAct) markerPills[mi].setAttribute("aria-current", "true");
          else markerPills[mi].removeAttribute("aria-current");
        }
        for (let mi = 0; mi < markerDots.length; mi += 1) {
          markerDots[mi].className = mi === activeMk ? "trp-marker-dot is-active" : "trp-marker-dot";
        }
        lastRenderedMarkerIdx = activeMk;
      }
    }
    if (typeof options.onStateChange === "function") {
      options.onStateChange(engine.getState());
    }
  }

  function stopLoop() {
    if (rafId !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafId);
    }
    rafId = null;
    lastTickMs = 0;
  }

  function tick(nowMs) {
    if (destroyed || !engine.getState().playing) {
      stopLoop();
      return;
    }
    const dt = lastTickMs > 0 ? (nowMs - lastTickMs) / 1000 : 0;
    lastTickMs = nowMs;
    engine.step(dt);
    render();
    if (engine.getState().playing && typeof requestAnimationFrame === "function") {
      rafId = requestAnimationFrame(tick);
    } else {
      stopLoop();
    }
  }

  function startLoop() {
    if (destroyed || rafId !== null) return;
    if (typeof requestAnimationFrame === "function") {
      lastTickMs = typeof performance !== "undefined" ? performance.now() : Date.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  const handlePlayClick = () => {
    const isNowPlaying = engine.toggle();
    render();
    announce(isNowPlaying ? "Playing" : "Paused");
    if (isNowPlaying) startLoop();
    else stopLoop();
  };

  const handleScrubInput = () => {
    if (!scrubber) return;
    const ratio = Number(scrubber.value) / 1000;
    const target = ratio * engine.recording.duration;
    engine.seek(target);
    render();
  };

  const handleSpeedClick = () => {
    const cur = engine.getState().speed;
    const idx = SPEED_PRESETS.indexOf(cur);
    const next = SPEED_PRESETS[(idx + 1) % SPEED_PRESETS.length];
    engine.setSpeed(next);
    render();
    announce(`Playback speed ${next}x`);
  };

  const handleCopyClick = async () => {
    const text = engine.getFrame().text;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
      }
      if (copyBtn && !destroyed) {
        copyBtn.textContent = "Copied";
        announce("Copied terminal text");
        if (copyTimer) clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
          if (copyBtn && !destroyed) copyBtn.textContent = "Copy";
        }, 1200);
      }
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleKeyDown = (event) => {
    if (destroyed || !event) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    const tag = target && typeof target.tagName === "string" ? target.tagName.toUpperCase() : "";
    const isButton = tag === "BUTTON";
    const isTextInput =
      tag === "TEXTAREA" ||
      tag === "SELECT" ||
      (tag === "INPUT" && target.type !== "range");
    if (isTextInput) return;

    const key = event.key;
    if (key === " " || key === "Spacebar" || key === "k" || key === "K") {
      if (isButton && (key === " " || key === "Spacebar")) return;
      if (typeof event.preventDefault === "function") event.preventDefault();
      handlePlayClick();
    } else if (key === "ArrowLeft" || key === "j" || key === "J") {
      if (typeof event.preventDefault === "function") event.preventDefault();
      const st = engine.getState();
      const next = Math.max(0, st.time - 5);
      engine.seek(next);
      render();
      announce(`Rewound to ${formatClock(next)}`);
    } else if (key === "ArrowRight" || key === "l" || key === "L") {
      if (typeof event.preventDefault === "function") event.preventDefault();
      const st = engine.getState();
      const next = Math.min(st.duration, st.time + 5);
      engine.seek(next);
      render();
      announce(`Forwarded to ${formatClock(next)}`);
    } else if (key === "Home" || key === "0") {
      if (typeof event.preventDefault === "function") event.preventDefault();
      engine.seek(0);
      render();
      announce("Jumped to start");
    } else if (key === "End") {
      if (typeof event.preventDefault === "function") event.preventDefault();
      engine.seek(engine.recording.duration);
      render();
      announce("Jumped to end");
    } else if (key === "]" || key === "n" || key === "N") {
      const mk = engine.nextMarker();
      if (mk) {
        if (typeof event.preventDefault === "function") event.preventDefault();
        render();
        announce(`Chapter: ${mk.label} at ${formatClock(mk.time)}`);
      }
    } else if (key === "[" || key === "p" || key === "P") {
      const mk = engine.prevMarker();
      if (mk) {
        if (typeof event.preventDefault === "function") event.preventDefault();
        render();
        announce(`Chapter: ${mk.label} at ${formatClock(mk.time)}`);
      }
    } else if (key === "s" || key === "S" || key === ">" || key === ".") {
      if (typeof event.preventDefault === "function") event.preventDefault();
      handleSpeedClick();
    }
  };

  root.addEventListener("keydown", handleKeyDown);
  if (playBtn) playBtn.addEventListener("click", handlePlayClick);
  if (scrubber) scrubber.addEventListener("input", handleScrubInput);
  if (speedBtn) speedBtn.addEventListener("click", handleSpeedClick);
  if (copyBtn) copyBtn.addEventListener("click", handleCopyClick);

  applyThemeVars(initialTheme);
  engine.seek(0);
  render();

  if (options.autoplay) {
    engine.play();
    render();
    startLoop();
  }

  return {
    play() {
      if (destroyed) return;
      engine.play();
      render();
      startLoop();
    },
    pause() {
      if (destroyed) return;
      engine.pause();
      stopLoop();
      render();
    },
    toggle() {
      if (destroyed) return false;
      const isNowPlaying = engine.toggle();
      render();
      if (isNowPlaying) startLoop();
      else stopLoop();
      return isNowPlaying;
    },
    seek(timeSec) {
      if (destroyed) return;
      engine.seek(timeSec);
      render();
    },
    reset() {
      if (destroyed) return;
      engine.reset();
      stopLoop();
      render();
    },
    setSpeed(speed) {
      if (destroyed) return;
      engine.setSpeed(speed);
      render();
    },
    setTheme(nextTheme) {
      if (destroyed) return;
      engine.setTheme(nextTheme);
      applyThemeVars(engine.getFrame().theme);
      render();
    },
    getMarkers() {
      return engine.getMarkers();
    },
    seekToMarker(indexOrLabel) {
      if (destroyed) return null;
      const mk = engine.seekToMarker(indexOrLabel);
      if (mk) {
        render();
        announce(`Chapter: ${mk.label} at ${formatClock(mk.time)}`);
      }
      return mk;
    },
    nextMarker() {
      if (destroyed) return null;
      const mk = engine.nextMarker();
      if (mk) {
        render();
        announce(`Chapter: ${mk.label} at ${formatClock(mk.time)}`);
      }
      return mk;
    },
    prevMarker() {
      if (destroyed) return null;
      const mk = engine.prevMarker();
      if (mk) {
        render();
        announce(`Chapter: ${mk.label} at ${formatClock(mk.time)}`);
      }
      return mk;
    },
    getState() {
      return engine.getState();
    },
    getPlainText() {
      return engine.getFrame().text;
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      stopLoop();
      if (copyTimer) clearTimeout(copyTimer);
      root.removeEventListener("keydown", handleKeyDown);
      for (let i = 0; i < markerListeners.length; i += 1) {
        markerListeners[i].el.removeEventListener("click", markerListeners[i].fn);
      }
      if (playBtn) playBtn.removeEventListener("click", handlePlayClick);
      if (scrubber) scrubber.removeEventListener("input", handleScrubInput);
      if (speedBtn) speedBtn.removeEventListener("click", handleSpeedClick);
      if (copyBtn) copyBtn.removeEventListener("click", handleCopyClick);
      container.innerHTML = "";
    },
  };
}

const TermrecPlayer = Object.freeze({
  mount: mountTermrecPlayer,
  createStyles: createTermrecStyles,

  // Ref callback helper for React and .upx: <div ref={TermrecPlayer.bindRef(cast, options)} />
  bindRef(cast, options = {}) {
    let activeHandle = null;
    return function refCallback(node) {
      if (activeHandle) {
        activeHandle.destroy();
        activeHandle = null;
      }
      if (node) {
        activeHandle = mountTermrecPlayer(node, cast, options);
        return () => {
          if (activeHandle) {
            activeHandle.destroy();
            activeHandle = null;
          }
        };
      }
      return undefined;
    };
  },

  // React / .upx component factory without bundling React as a dependency
  createComponent(reactLike) {
    if (!reactLike || typeof reactLike.useRef !== "function" || typeof reactLike.useEffect !== "function" || typeof reactLike.createElement !== "function") {
      throw new Error("TermrecPlayer.createComponent requires an object with useRef, useEffect, and createElement");
    }
    const { useRef, useEffect, createElement } = reactLike;

    return function TermrecPlayerComponent(props) {
      const containerRef = useRef(null);
      const handleRef = useRef(null);
      const {
        cast,
        className,
        style,
        theme,
        speed,
        autoplay,
        loop,
        idleTimeLimit,
        fontSize,
        fontFamily,
        title,
        showHeader,
        showControls,
        onStateChange,
        onReady,
      } = props || {};

      useEffect(() => {
        const el = containerRef.current;
        if (!el || !cast) return undefined;
        const handle = mountTermrecPlayer(el, cast, {
          theme,
          speed,
          autoplay,
          loop,
          idleTimeLimit,
          fontSize,
          fontFamily,
          title,
          showHeader,
          showControls,
          onStateChange,
        });
        handleRef.current = handle;
        if (typeof onReady === "function") onReady(handle);
        return () => {
          handle.destroy();
          handleRef.current = null;
        };
      }, [cast, idleTimeLimit, autoplay, loop, title, showHeader, showControls]);

      useEffect(() => {
        if (handleRef.current && theme !== undefined) {
          handleRef.current.setTheme(theme);
        }
      }, [theme]);

      useEffect(() => {
        if (handleRef.current && typeof speed === "number" && speed > 0) {
          handleRef.current.setSpeed(speed);
        }
      }, [speed]);

      return createElement("div", { ref: containerRef, className, style });
    };
  },
});

module.exports = {
  BUILTIN_THEMES,
  resolveTheme,
  parseCast,
  castDuration,
  castFrameAt,
  renderAnsiToHtml,
  createTerminalEmulator,
  createCastPlayerEngine,
  createTermrecStyles,
  mountTermrecPlayer,
  TermrecPlayer,
};
