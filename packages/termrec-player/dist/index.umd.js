(function (root, factory) {
  if (typeof define === "function" && define.amd) {
    define([], factory);
  } else if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.TermrecPlayerBundle = factory();
    root.TermrecPlayer = root.TermrecPlayerBundle.TermrecPlayer;
  }
})(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : this, function () {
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

// --- themes.mjs ---
// Theme registry, color helpers, and HTML escaping for @kennethanceyer/termrec-player
const DEFAULT_FONT_FAMILY =
  "'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const SPEED_PRESETS = Object.freeze([0.5, 1, 1.5, 2, 3, 4]);
const STYLE_ELEMENT_ATTR = "data-termrec-player-styles";
const CUBE_LEVELS = [0, 95, 135, 175, 215, 255];

function freezeTermrecTheme(spec) {
  return Object.freeze({
    ...spec,
    palette: Object.freeze([...spec.palette]),
  });
}

const BUILTIN_THEMES = Object.freeze({
  "uplight-dark": freezeTermrecTheme(toTermrecTheme(UPLIGHT_DARK, {
    surfaceHover: UPLIGHT_DARK.ui.bgElevated,
    selectionBg: UPLIGHT_DARK.ui.bgSelection,
    fontFamily: DEFAULT_FONT_FAMILY,
  })),
  "uplight-light": freezeTermrecTheme(toTermrecTheme(UPLIGHT_LIGHT, {
    surfaceHover: UPLIGHT_LIGHT.ui.bgElevated,
    selectionBg: UPLIGHT_LIGHT.ui.bgSelection,
    fontFamily: DEFAULT_FONT_FAMILY,
  })),
  "uplight-dusk": freezeTermrecTheme(toTermrecTheme(UPLIGHT_DUSK, {
    surfaceHover: UPLIGHT_DUSK.ui.bgElevated,
    selectionBg: UPLIGHT_DUSK.ui.bgSelection,
    fontFamily: DEFAULT_FONT_FAMILY,
  })),
  "uplight-paper": freezeTermrecTheme(toTermrecTheme(UPLIGHT_PAPER, {
    surfaceHover: UPLIGHT_PAPER.ui.bgElevated,
    selectionBg: UPLIGHT_PAPER.ui.bgSelection,
    fontFamily: DEFAULT_FONT_FAMILY,
  })),
  "minimal-dark": freezeTermrecTheme(toTermrecTheme(UPLIGHT_DARK, {
    name: "minimal-dark",
    bg: "#000000",
    fg: "#ffffff",
    cursor: "#ffffff",
    border: "#262626",
    chromeBg: "#111111",
    surfaceHover: "#1a1a1a",
    selectionBg: "rgba(255, 255, 255, 0.24)",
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
    surfaceHover: "#f0f0f2",
    selectionBg: "rgba(16, 18, 22, 0.16)",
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
    surfaceHover: "#3b4252",
    selectionBg: "rgba(136, 192, 208, 0.28)",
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
    surfaceHover: "#343746",
    selectionBg: "rgba(189, 147, 249, 0.28)",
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
    surfaceHover: "#24283b",
    selectionBg: "rgba(122, 162, 247, 0.28)",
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
  if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  const r = parseInt(s.slice(0, 2), 16);
  const g = parseInt(s.slice(2, 4), 16);
  const b = parseInt(s.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
}

function parsePaletteInput(rawPalette, fallbackPalette) {
  const base = Array.from(fallbackPalette);
  let items = null;
  if (Array.isArray(rawPalette)) items = rawPalette;
  else if (typeof rawPalette === "string" && rawPalette.trim() !== "") items = rawPalette.split(":");
  if (!items) return base;
  for (let i = 0; i < Math.min(items.length, 16); i += 1) {
    if (isHexColor(items[i])) base[i] = items[i].trim();
  }
  return base;
}

function cloneTheme(t) {
  return { ...t, palette: [...t.palette] };
}

function resolveTheme(themeInput) {
  if (!themeInput || themeInput === "auto") {
    if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
      try {
        if (window.matchMedia("(prefers-color-scheme: light)").matches) {
          return cloneTheme(BUILTIN_THEMES["uplight-light"]);
        }
      } catch {
        // Ignore matchMedia errors
      }
    }
    return cloneTheme(BUILTIN_THEMES["uplight-dark"]);
  }

  if (typeof themeInput === "string") {
    const key = themeInput.trim().toLowerCase();
    const map = {
      "uplight-dark": BUILTIN_THEMES["uplight-dark"],
      "uplight-light": BUILTIN_THEMES["uplight-light"],
      "uplight-dusk": BUILTIN_THEMES["uplight-dusk"],
      dusk: BUILTIN_THEMES["uplight-dusk"],
      "uplight-paper": BUILTIN_THEMES["uplight-paper"],
      paper: BUILTIN_THEMES["uplight-paper"],
      dark: BUILTIN_THEMES["minimal-dark"],
      "minimal-dark": BUILTIN_THEMES["minimal-dark"],
      light: BUILTIN_THEMES["minimal-light"],
      "minimal-light": BUILTIN_THEMES["minimal-light"],
      nord: BUILTIN_THEMES.nord,
      dracula: BUILTIN_THEMES.dracula,
      "tokyo-night": BUILTIN_THEMES["tokyo-night"],
      tokyonight: BUILTIN_THEMES["tokyo-night"],
    };
    return cloneTheme(map[key] || BUILTIN_THEMES["uplight-dark"]);
  }

  if (typeof themeInput === "object") {
    const namedBase =
      typeof themeInput.name === "string" && themeInput.name.trim() !== ""
        ? resolveTheme(themeInput.name)
        : resolveTheme(inferLightMode(themeInput.bg) ? "uplight-light" : "uplight-dark");
    const bg = isHexColor(themeInput.bg) ? themeInput.bg.trim() : namedBase.bg;
    const fg = isHexColor(themeInput.fg) ? themeInput.fg.trim() : namedBase.fg;
    const mode =
      themeInput.mode === "light" || themeInput.mode === "dark"
        ? themeInput.mode
        : inferLightMode(bg)
          ? "light"
          : "dark";
    const defSurf = mode === "light" ? BUILTIN_THEMES["uplight-light"] : BUILTIN_THEMES["uplight-dark"];
    return {
      name: typeof themeInput.name === "string" && themeInput.name.trim() !== "" ? themeInput.name.trim() : namedBase.name,
      mode,
      bg,
      fg,
      cursor: isHexColor(themeInput.cursor) ? themeInput.cursor.trim() : fg,
      border: isHexColor(themeInput.border) ? themeInput.border.trim() : (namedBase.border || defSurf.border),
      chromeBg: isHexColor(themeInput.chromeBg) ? themeInput.chromeBg.trim() : (namedBase.chromeBg || defSurf.chromeBg),
      surfaceHover:
        typeof themeInput.surfaceHover === "string" && themeInput.surfaceHover.trim() !== ""
          ? themeInput.surfaceHover.trim()
          : (namedBase.surfaceHover || defSurf.surfaceHover),
      selectionBg:
        typeof themeInput.selectionBg === "string" && themeInput.selectionBg.trim() !== ""
          ? themeInput.selectionBg.trim()
          : (namedBase.selectionBg || defSurf.selectionBg),
      muted: isHexColor(themeInput.muted) ? themeInput.muted.trim() : (namedBase.muted || defSurf.muted),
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

  return cloneTheme(BUILTIN_THEMES["uplight-dark"]);
}

function resolveColor256(code, theme) {
  const c = clampInt(code, 0, 255);
  if (c < 16) return theme.palette[c] || theme.fg;
  if (c >= 232) {
    const gray = 8 + (c - 232) * 10;
    return rgbToHex(gray, gray, gray);
  }
  const n = c - 16;
  return rgbToHex(
    CUBE_LEVELS[Math.floor(n / 36)],
    CUBE_LEVELS[Math.floor((n % 36) / 6)],
    CUBE_LEVELS[n % 6],
  );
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

// --- parser.mjs ---
// Asciicast v2 & v3 (.cast) NDJSON parser preserving o (output), i (input), r (resize), and m (marker) events
function parseResizePayload(data) {
  if (typeof data !== "string") return null;
  const idx = data.toLowerCase().indexOf("x");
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
    throw new Error("parseCast expects an asciicast v2 or v3 NDJSON string");
  }
  const lines = input.split(/\r?\n/);
  let headerLineIdx = -1;
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i].trim();
    if (trimmed !== "" && !trimmed.startsWith("#")) {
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
  const version = rawHeader.version;
  if (version !== 2 && version !== 3) {
    throw new Error(`Unsupported asciicast version: ${String(version)}`);
  }

  const rawTerm =
    rawHeader.term && typeof rawHeader.term === "object" && !Array.isArray(rawHeader.term)
      ? rawHeader.term
      : null;

  const width =
    rawTerm && typeof rawTerm.cols === "number" && rawTerm.cols >= 1
      ? Math.trunc(rawTerm.cols)
      : typeof rawHeader.width === "number" && rawHeader.width >= 1
        ? Math.trunc(rawHeader.width)
        : 80;
  const height =
    rawTerm && typeof rawTerm.rows === "number" && rawTerm.rows >= 1
      ? Math.trunc(rawTerm.rows)
      : typeof rawHeader.height === "number" && rawHeader.height >= 1
        ? Math.trunc(rawHeader.height)
        : 24;
  const timestamp =
    typeof rawHeader.timestamp === "number" && Number.isFinite(rawHeader.timestamp)
      ? Math.trunc(rawHeader.timestamp)
      : 0;
  const headerIdleLimit =
    typeof rawHeader.idle_time_limit === "number" &&
    Number.isFinite(rawHeader.idle_time_limit) &&
    rawHeader.idle_time_limit > 0
      ? rawHeader.idle_time_limit
      : 0;
  const title = typeof rawHeader.title === "string" ? rawHeader.title : "";

  const rawTheme =
    rawHeader.theme && typeof rawHeader.theme === "object" && !Array.isArray(rawHeader.theme)
      ? rawHeader.theme
      : rawTerm && rawTerm.theme && typeof rawTerm.theme === "object" && !Array.isArray(rawTerm.theme)
        ? rawTerm.theme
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
    ? resolveTheme({ ...rawTheme, fontFamily: font.family, fontSize: font.size })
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
    if (trimmed === "" || trimmed.startsWith("#")) continue;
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
    let delta;
    if (version === 3) {
      // Asciicast v3 stores relative delta interval since previous event
      delta = clampedRaw;
    } else {
      delta = clampedRaw - prevRaw;
      if (delta < 0) delta = 0;
      if (clampedRaw > prevRaw) prevRaw = clampedRaw;
    }
    if (effectiveIdleLimit > 0 && delta > effectiveIdleLimit) {
      delta = effectiveIdleLimit;
    }
    clampedTime += delta;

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
    version,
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

// --- markers.mjs ---
// Chapter markers utilities and timeline tick/pill UI builders for @kennethanceyer/termrec-player

function formatClock(sec) {
  const safe = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function extractMarkers(recording) {
  if (!recording || typeof recording !== "object") return [];
  if (Array.isArray(recording.markers)) return recording.markers.slice();
  if (!Array.isArray(recording.events)) return [];
  return recording.events
    .filter((ev) => ev && ev.code === "m")
    .map((ev) => ({ time: ev.time, label: ev.data }));
}

function findActiveMarkerIndex(markers, currentTime) {
  let active = -1;
  for (let i = 0; i < markers.length; i += 1) {
    if (markers[i].time <= currentTime + 0.0001) active = i;
    else break;
  }
  return active;
}

function resolveMarkerTarget(markers, indexOrLabel) {
  if (typeof indexOrLabel === "number") {
    return indexOrLabel >= 0 && indexOrLabel < markers.length ? markers[indexOrLabel] : null;
  }
  if (typeof indexOrLabel === "string") {
    for (let i = 0; i < markers.length; i += 1) {
      if (markers[i].label === indexOrLabel) return markers[i];
    }
  }
  return null;
}

function findNextMarker(markers, currentTime) {
  for (let i = 0; i < markers.length; i += 1) {
    if (markers[i].time > currentTime + 0.0001) return markers[i];
  }
  return null;
}

function findPrevMarker(markers, currentTime) {
  let found = null;
  for (let i = 0; i < markers.length; i += 1) {
    if (markers[i].time < currentTime - 0.0001) found = markers[i];
  }
  return found;
}

function computeMarkerPct(markerTime, duration) {
  if (!duration || duration <= 0) return 0;
  return Math.max(0, Math.min(100, (markerTime / duration) * 100));
}

function buildMarkerPills(doc, markers, onSelect, listeners) {
  if (!markers || markers.length === 0) return { bar: null, pills: [] };
  const bar = doc.createElement("div");
  bar.className = "trp-markers";
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Chapter markers");
  const pills = [];
  for (let mi = 0; mi < markers.length; mi += 1) {
    const mk = markers[mi];
    const pill = doc.createElement("button");
    pill.type = "button";
    pill.className = "trp-marker-pill";
    pill.textContent = `${String(mi + 1).padStart(2, "0")} ${mk.label}`;
    pill.setAttribute("aria-label", `Jump to chapter ${mi + 1}: ${mk.label} (${formatClock(mk.time)})`);
    const fn = () => onSelect(mi, mk);
    pill.addEventListener("click", fn);
    listeners.push({ el: pill, fn });
    pills.push(pill);
    bar.appendChild(pill);
  }
  return { bar, pills };
}

function buildMarkerTicks(doc, scrubberWrap, markers, duration, onSelect, listeners) {
  const dots = [];
  if (!markers || markers.length === 0 || !duration || duration <= 0) return dots;
  for (let mi = 0; mi < markers.length; mi += 1) {
    const mk = markers[mi];
    const dot = doc.createElement("button");
    dot.type = "button";
    dot.className = "trp-marker-dot";
    dot.style.left = `${computeMarkerPct(mk.time, duration).toFixed(2)}%`;
    dot.setAttribute("title", `${mk.label} (${formatClock(mk.time)})`);
    dot.setAttribute("aria-label", `Chapter marker: ${mk.label} at ${formatClock(mk.time)}`);
    const fn = () => onSelect(mi, mk);
    dot.addEventListener("click", fn);
    listeners.push({ el: dot, fn });
    dots.push(dot);
    scrubberWrap.appendChild(dot);
  }
  return dots;
}

function createPlayerKeyHandler(ctx) {
  return (event) => {
    if (ctx.isDestroyed() || !event) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    const tag = target && typeof target.tagName === "string" ? target.tagName.toUpperCase() : "";
    if (tag === "TEXTAREA" || tag === "SELECT" || (tag === "INPUT" && target.type !== "range")) return;

    const key = event.key;
    const prevent = () => { if (typeof event.preventDefault === "function") event.preventDefault(); };
    if (key === " " || key === "Spacebar" || key === "k" || key === "K") {
      if (tag === "BUTTON" && (key === " " || key === "Spacebar")) return;
      prevent(); ctx.onPlayToggle();
    } else if (key === "ArrowLeft" || key === "j" || key === "J") {
      prevent();
      const next = Math.max(0, ctx.engine.getState().time - 5);
      ctx.engine.seek(next); ctx.render(); ctx.announce(`Rewound to ${formatClock(next)}`);
    } else if (key === "ArrowRight" || key === "l" || key === "L") {
      prevent();
      const st = ctx.engine.getState();
      const next = Math.min(st.duration, st.time + 5);
      ctx.engine.seek(next); ctx.render(); ctx.announce(`Forwarded to ${formatClock(next)}`);
    } else if (key >= "0" && key <= "9") {
      prevent();
      const pct = Number(key) / 10;
      const next = ctx.engine.recording.duration * pct;
      ctx.engine.seek(next); ctx.render(); ctx.announce(`Seeked to ${Math.round(pct * 100)}% (${formatClock(next)})`);
    } else if (key === "Home") {
      prevent(); ctx.engine.seek(0); ctx.render(); ctx.announce("Jumped to start");
    } else if (key === "End") {
      prevent(); ctx.engine.seek(ctx.engine.recording.duration); ctx.render(); ctx.announce("Jumped to end");
    } else if (key === "m" || key === "]" || key === "n" || key === "N") {
      const mk = ctx.engine.nextMarker() || (ctx.markers.length > 0 ? ctx.engine.seekToMarker(0) : null);
      if (mk) { prevent(); ctx.render(); ctx.announce(`Chapter: ${mk.label} at ${formatClock(mk.time)}`); }
    } else if (key === "M" || key === "[" || key === "p" || key === "P") {
      const mk = ctx.engine.prevMarker();
      if (mk) { prevent(); ctx.render(); ctx.announce(`Chapter: ${mk.label} at ${formatClock(mk.time)}`); }
    } else if (key === "f" || key === "F") {
      prevent(); ctx.onToggleFullscreen();
    } else if (key === "Escape" && ctx.isCssFullscreen()) {
      prevent(); ctx.onToggleFullscreen();
    } else if (key === "s" || key === "S" || key === ">" || key === ".") {
      prevent(); ctx.onCycleSpeed();
    } else if (key === "c" || key === "C") {
      prevent(); ctx.onCopy();
    }
  };
}

// --- vt-engine.mjs ---
// VT100/xterm ANSI emulator, SGR color resolver, and stateful cast playback engine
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

function parseSgrIntoState(paramStr, state, theme) {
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

function buildStyleString(fg, bg, attr, theme) {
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

function renderAnsiToHtml(text, options = {}) {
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

function createTerminalEmulator(cols = 80, rows = 24, options = {}) {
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

function castFrameAt(castInput, timeSec, options = {}) {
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

function createCastPlayerEngine(castInput, options = {}) {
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

// --- renderer-canvas.mjs ---
// Responsive terminal viewport renderer with text drag-selection, DPR-aware canvas mode, and 320px-4K auto-scaling

function getSelectedTerminalText(screenEl, doc) {
  if (!screenEl) return "";
  try {
    const win = (doc && doc.defaultView) || (typeof window !== "undefined" ? window : null);
    if (!win || typeof win.getSelection !== "function") return "";
    const sel = win.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return "";
    const anchor = sel.anchorNode;
    const focus = sel.focusNode;
    const inAnchor = anchor && typeof screenEl.contains === "function" && screenEl.contains(anchor);
    const inFocus = focus && typeof screenEl.contains === "function" && screenEl.contains(focus);
    if (!inAnchor && !inFocus) return "";
    return String(sel.toString() || "");
  } catch {
    return "";
  }
}

function computeResponsiveFontSize(containerWidth, cols, baseFontSize, minFontSize = 9, maxFontSize = 22) {
  const safeBase = Number.isFinite(baseFontSize) && baseFontSize > 0 ? baseFontSize : 14;
  if (!Number.isFinite(containerWidth) || containerWidth <= 0 || !Number.isFinite(cols) || cols <= 0) {
    return safeBase;
  }
  const padX = containerWidth <= 420 ? 24 : 32;
  const avail = Math.max(120, containerWidth - padX);
  // Monospace character aspect ratio ~0.605 * fontSize
  const idealFit = avail / (cols * 0.605);
  // On 4K / very wide containers (> 1400px), scale gently up to maxFontSize; on narrow mobile, shrink smoothly
  if (containerWidth >= 1400) {
    const hi = Math.min(maxFontSize, Math.max(safeBase, Math.round(safeBase * Math.min(1.35, containerWidth / 1280) * 10) / 10));
    return Math.min(hi, Math.round(idealFit * 10) / 10);
  }
  if (idealFit >= safeBase) return safeBase;
  return Math.max(minFontSize, Math.round(idealFit * 10) / 10);
}

function attachResponsiveScaler(rootEl, viewportEl, getCols, getBaseFontSize, onScale) {
  if (!viewportEl || typeof ResizeObserver === "undefined") {
    return () => {};
  }
  let lastSize = -1;
  let rafId = null;
  let stopped = false;
  const applyNow = () => {
    rafId = null;
    if (stopped) return;
    const rect = typeof viewportEl.getBoundingClientRect === "function" ? viewportEl.getBoundingClientRect() : null;
    const w = rect && rect.width > 0 ? rect.width : viewportEl.clientWidth || 0;
    if (w <= 0) return;
    const nextSz = computeResponsiveFontSize(w, getCols(), getBaseFontSize());
    if (Math.abs(nextSz - lastSize) >= 0.2) {
      lastSize = nextSz;
      rootEl.style.setProperty("--trp-font-size", `${nextSz}px`);
      if (typeof onScale === "function") onScale(nextSz, w);
    }
  };
  const schedule = () => {
    if (stopped || rafId !== null) return;
    if (typeof requestAnimationFrame === "function") {
      rafId = requestAnimationFrame(applyNow);
    } else {
      applyNow();
    }
  };
  const ro = new ResizeObserver(schedule);
  ro.observe(viewportEl);
  applyNow();
  return () => {
    stopped = true;
    if (rafId !== null && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
    try { ro.disconnect(); } catch { /* ignore */ }
  };
}

function renderCellsToCanvas(canvasEl, frame, fontSize, fontFamily) {
  if (!canvasEl || !frame || !frame.cells || typeof canvasEl.getContext !== "function") return;
  const { cols, rows, glyphs, fgs, bgs, attrs, curRow, curCol, cursorVisible } = frame.cells;
  const theme = frame.theme;
  const dpr = typeof window !== "undefined" && Number.isFinite(window.devicePixelRatio)
    ? Math.max(1, Math.min(window.devicePixelRatio, 3))
    : 1;

  const charW = fontSize * 0.605;
  const lineH = Math.ceil(fontSize * 1.45);
  const cssW = Math.max(1, Math.ceil(cols * charW));
  const cssH = Math.max(1, Math.ceil(rows * lineH));

  if (canvasEl.width !== Math.round(cssW * dpr) || canvasEl.height !== Math.round(cssH * dpr)) {
    canvasEl.width = Math.round(cssW * dpr);
    canvasEl.height = Math.round(cssH * dpr);
    canvasEl.style.width = `${cssW}px`;
    canvasEl.style.height = `${cssH}px`;
  }

  const ctx = canvasEl.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, cssW, cssH);
  ctx.textBaseline = "top";

  for (let r = 0; r < rows; r += 1) {
    const base = r * cols;
    const y = r * lineH;
    for (let c = 0; c < cols; c += 1) {
      const idx = base + c;
      const g = glyphs[idx];
      if (g === "") continue;
      const wide = c + 1 < cols && glyphs[idx + 1] === "";
      const cellW = wide ? charW * 2 : charW;
      const x = c * charW;
      const at = attrs[idx];
      let fg = fgs[idx] || theme.fg;
      let bg = bgs[idx];
      if ((at & 16) !== 0) {
        const tmp = fg;
        fg = bg || theme.bg;
        bg = tmp;
      }
      if (bg) {
        ctx.fillStyle = bg;
        ctx.fillRect(x, y, cellW + 0.5, lineH);
      }
      if (g !== " ") {
        const weight = (at & 1) !== 0 ? "600 " : "";
        const italic = (at & 4) !== 0 ? "italic " : "";
        ctx.font = `${italic}${weight}${fontSize}px ${fontFamily}`;
        ctx.globalAlpha = (at & 2) !== 0 ? 0.58 : 1;
        ctx.fillStyle = fg;
        ctx.fillText(g, x, y + Math.max(1, (lineH - fontSize) * 0.35));
        ctx.globalAlpha = 1;
        if ((at & 8) !== 0) {
          ctx.fillRect(x, y + lineH - 2, cellW, 1);
        }
        if ((at & 32) !== 0) {
          ctx.fillRect(x, y + Math.round(lineH * 0.52), cellW, 1);
        }
      }
    }
  }

  if (cursorVisible && curRow >= 0 && curRow < rows && curCol >= 0 && curCol < cols) {
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = theme.cursor;
    ctx.fillRect(curCol * charW, curRow * lineH + 1, charW, lineH - 2);
    ctx.globalAlpha = 1;
  }
}

// --- styles.mjs ---
// Flat monochrome responsive stylesheet for @kennethanceyer/termrec-player (zero shadows, 320px-4K safe)
function createTermrecStyles() {
  return `
.trp-root {
  --trp-bg: #0A0C10;
  --trp-surface: #101217;
  --trp-surface-hover: #161920;
  --trp-border: #1C2028;
  --trp-fg: #F2F5FA;
  --trp-muted: #7A8496;
  --trp-cursor-bg: #6EB8FF;
  --trp-cursor-fg: #0A0C10;
  --trp-selection-bg: #1A3252;
  --trp-font-mono: ${DEFAULT_FONT_FAMILY};
  --trp-font-size: 14px;

  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 100%;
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
  --trp-bg: #FFFFFF;
  --trp-surface: #F3F4F6;
  --trp-surface-hover: #E8EAEE;
  --trp-border: #DFE2E7;
  --trp-fg: #0E131B;
  --trp-muted: #596577;
  --trp-cursor-bg: #1864CF;
  --trp-cursor-fg: #FFFFFF;
  --trp-selection-bg: #CCE2FF;
}

.trp-root.is-fullscreen,
.trp-root:fullscreen {
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  width: 100vw;
  height: 100vh;
  max-width: none;
  border-radius: 0;
  border: none;
}

.trp-root.is-fullscreen .trp-viewport,
.trp-root:fullscreen .trp-viewport {
  flex: 1 1 auto;
  overflow: auto;
}

.trp-root:focus-visible {
  outline: 2px solid var(--trp-fg);
  outline-offset: -2px;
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
  position: relative;
  padding: 16px;
  background-color: var(--trp-bg);
  overflow-x: auto;
}

.trp-stage {
  position: relative;
  display: inline-block;
  min-width: 100%;
}

.trp-canvas {
  display: block;
  pointer-events: none;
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
  user-select: text;
  -webkit-user-select: text;
  cursor: text;
}

.trp-screen.is-canvas-overlay {
  position: absolute;
  inset: 0;
  color: transparent;
  background: transparent;
}

.trp-screen.is-canvas-overlay span {
  color: transparent !important;
  background-color: transparent !important;
}

.trp-screen::selection,
.trp-screen *::selection {
  background-color: var(--trp-selection-bg);
}

.trp-cursor {
  background-color: var(--trp-cursor-bg);
  color: var(--trp-cursor-fg);
}

.trp-controls {
  display: flex;
  align-items: center;
  gap: 8px;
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
  min-width: 68px;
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
  .trp-header { gap: 8px; padding: 6px 8px; font-size: 11px; }
  .trp-viewport { padding: 12px; }
  .trp-controls { flex-wrap: wrap; gap: 6px; padding: 6px 8px; font-size: 11px; }
  .trp-btn { height: 26px; padding: 0 6px; font-size: 11px; }
  .trp-btn-icon { width: 26px; padding: 0; }
  .trp-scrubber-wrap { min-width: 60px; flex: 1 1 120px; }
  .trp-markers { padding: 6px 8px; gap: 5px; }
  .trp-time { font-size: 11px; }
}

@container (max-width: 420px) {
  .trp-header { gap: 8px; padding: 6px 8px; font-size: 11px; }
  .trp-viewport { padding: 12px; }
  .trp-controls { flex-wrap: wrap; gap: 6px; padding: 6px 8px; font-size: 11px; }
  .trp-btn { height: 26px; padding: 0 6px; font-size: 11px; }
  .trp-btn-icon { width: 26px; padding: 0; }
  .trp-scrubber-wrap { min-width: 60px; flex: 1 1 120px; }
  .trp-markers { padding: 6px 8px; gap: 5px; }
  .trp-time { font-size: 11px; }
}

@container (max-width: 380px) {
  .trp-scrubber-wrap { flex: 1 1 calc(100% - 40px); }
  .trp-time { margin-right: auto; }
}
`.trim();
}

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

// --- controls-ui.mjs ---
// Interactive player UI, controls, keyboard shortcuts, fullscreen, and IntersectionObserver viewport auto-pause
const PLAY_ICON_SVG =
  '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M3 2l7 4-7 4V2z"/></svg>';
const PAUSE_ICON_SVG =
  '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><rect x="2.5" y="2" width="2.5" height="8"/><rect x="7" y="2" width="2.5" height="8"/></svg>';
const FULLSCREEN_ICON_SVG =
  '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M1.5 4.5V1.5h3M7.5 1.5h3v3M10.5 7.5v3h-3M4.5 10.5h-3v-3"/></svg>';
const EXIT_FS_ICON_SVG =
  '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M4.5 1.5v3h-3M10.5 4.5h-3v-3M7.5 10.5v-3h3M1.5 7.5h3v3"/></svg>';

function mountTermrecPlayer(container, cast, options = {}) {
  if (!container || typeof container.appendChild !== "function") {
    throw new Error("mountTermrecPlayer requires a valid DOM container element");
  }

  const doc = container.ownerDocument || (typeof document !== "undefined" ? document : null);
  if (!doc) throw new Error("mountTermrecPlayer requires a browser DOM environment");

  ensureStylesInjected(doc);

  const engine = createCastPlayerEngine(cast, options);
  const initialTheme = engine.getFrame().theme;
  const showHeader = options.showHeader !== false;
  const showControls = options.showControls !== false;
  const useCanvas = options.renderer === "canvas";
  const autoPause = options.autoPause !== false;
  const autoScale = options.autoScale !== false;
  const displayTitle =
    typeof options.title === "string"
      ? options.title
      : engine.recording.header.title || "termrec";

  container.innerHTML = "";

  const root = doc.createElement("div");
  root.className = "trp-root";
  root.tabIndex = 0;
  root.setAttribute("role", "region");
  root.setAttribute("tabindex", "0");
  root.setAttribute("aria-label", `${displayTitle} terminal recording`);

  let dimsEl = null;
  if (showHeader) {
    const header = doc.createElement("div");
    header.className = "trp-header";
    const titleEl = doc.createElement("span");
    titleEl.className = "trp-title";
    titleEl.textContent = displayTitle;
    dimsEl = doc.createElement("span");
    dimsEl.className = "trp-dims";
    header.appendChild(titleEl);
    header.appendChild(dimsEl);
    root.appendChild(header);
  }

  const viewport = doc.createElement("div");
  viewport.className = "trp-viewport";
  const stage = doc.createElement("div");
  stage.className = "trp-stage";

  let canvasEl = null;
  if (useCanvas) {
    canvasEl = doc.createElement("canvas");
    canvasEl.className = "trp-canvas";
    canvasEl.setAttribute("aria-hidden", "true");
    stage.appendChild(canvasEl);
  }

  const screen = doc.createElement("pre");
  screen.className = useCanvas ? "trp-screen is-canvas-overlay" : "trp-screen";
  stage.appendChild(screen);

  const liveRegion = doc.createElement("div");
  liveRegion.className = "trp-sr-only";
  liveRegion.setAttribute("aria-live", "polite");
  liveRegion.setAttribute("aria-atomic", "true");
  viewport.appendChild(stage);
  viewport.appendChild(liveRegion);
  root.appendChild(viewport);

  function announce(msg) {
    if (!liveRegion || destroyed) return;
    liveRegion.textContent = msg;
  }

  let playBtn = null;
  let scrubber = null;
  let timeEl = null;
  let speedBtn = null;
  let copyBtn = null;
  let fsBtn = null;
  let copyTimer = null;
  const markers = engine.getMarkers();
  let markerDots = [];
  let markerPills = [];
  const markerListeners = [];

  const jumpMarker = (mi, mk) => {
    engine.seekToMarker(mi);
    render();
    announce(`Chapter ${mi + 1}: ${mk.label} at ${formatClock(mk.time)}`);
  };

  if (showControls) {
    if (markers.length > 0) {
      const built = buildMarkerPills(doc, markers, jumpMarker, markerListeners);
      markerPills = built.pills;
      if (built.bar) root.appendChild(built.bar);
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
    scrubber.setAttribute("aria-label", "Seek recording (Left/Right arrows seek 5s, 0-9 seek 0%-90%)");
    scrubberWrap.appendChild(scrubber);

    markerDots = buildMarkerTicks(doc, scrubberWrap, markers, engine.recording.duration, jumpMarker, markerListeners);

    timeEl = doc.createElement("span");
    timeEl.className = "trp-time";

    speedBtn = doc.createElement("button");
    speedBtn.type = "button";
    speedBtn.className = "trp-btn";
    speedBtn.setAttribute("aria-label", "Playback speed");
    speedBtn.setAttribute("title", "Cycle speed (0.5x / 1x / 1.5x / 2x / 3x / 4x)");

    copyBtn = doc.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "trp-btn";
    copyBtn.textContent = "Copy";
    copyBtn.setAttribute("aria-label", "Copy selected or full terminal text");
    copyBtn.setAttribute("title", "Copy selection or full screen (C)");

    fsBtn = doc.createElement("button");
    fsBtn.type = "button";
    fsBtn.className = "trp-btn trp-btn-icon";
    fsBtn.setAttribute("aria-label", "Enter fullscreen");
    fsBtn.setAttribute("title", "Toggle fullscreen (F)");
    fsBtn.innerHTML = FULLSCREEN_ICON_SVG;

    controls.appendChild(playBtn);
    controls.appendChild(scrubberWrap);
    controls.appendChild(timeEl);
    controls.appendChild(speedBtn);
    controls.appendChild(copyBtn);
    controls.appendChild(fsBtn);
    root.appendChild(controls);
  }

  container.appendChild(root);

  let rafId = null;
  let lastTickMs = 0;
  let destroyed = false;
  let pausedByViewport = false;
  let cssFullscreen = false;
  let fsSeq = 0;
  let activeFontSize = 14;
  let activeFontFamily = initialTheme.fontFamily;
  let lastRenderedHtml = null;
  let lastRenderedDims = null;
  let lastRenderedPlaying = null;
  let lastRenderedScrub = null;
  let lastRenderedTime = null;
  let lastRenderedSpeed = null;
  let lastRenderedMarkerIdx = -2;

  function getBaseFontSize(th) {
    if (typeof options.fontSize === "number" && options.fontSize > 0) {
      return clampInt(options.fontSize, 10, 28);
    }
    return engine.recording.header.font.size || th.fontSize || 14;
  }

  function applyThemeVars(th) {
    root.setAttribute("data-theme", th.mode === "light" ? "light" : "dark");
    root.style.setProperty("--trp-bg", th.bg);
    root.style.setProperty("--trp-fg", th.fg);
    root.style.setProperty("--trp-surface", th.chromeBg);
    if (th.surfaceHover) root.style.setProperty("--trp-surface-hover", th.surfaceHover);
    root.style.setProperty("--trp-border", th.border);
    root.style.setProperty("--trp-muted", th.muted);
    root.style.setProperty("--trp-cursor-bg", th.cursor);
    root.style.setProperty("--trp-cursor-fg", th.bg);
    if (th.selectionBg) root.style.setProperty("--trp-selection-bg", th.selectionBg);

    activeFontFamily =
      typeof options.fontFamily === "string" && options.fontFamily.trim() !== ""
        ? options.fontFamily.trim()
        : engine.recording.header.font.family || th.fontFamily;
    activeFontSize = getBaseFontSize(th);
    root.style.setProperty("--trp-font-mono", activeFontFamily);
    root.style.setProperty("--trp-font-size", `${activeFontSize}px`);
  }

  function isFullscreen() {
    const nativeFs = doc && (doc.fullscreenElement === root || doc.webkitFullscreenElement === root);
    return Boolean(nativeFs || cssFullscreen);
  }

  function syncFullscreenButton() {
    const fs = isFullscreen();
    if (root.classList) root.classList.toggle("is-fullscreen", cssFullscreen);
    if (fsBtn) {
      fsBtn.innerHTML = fs ? EXIT_FS_ICON_SVG : FULLSCREEN_ICON_SVG;
      fsBtn.setAttribute("aria-label", fs ? "Exit fullscreen" : "Enter fullscreen");
      fsBtn.setAttribute("aria-pressed", fs ? "true" : "false");
    }
  }

  function toggleFullscreen() {
    if (destroyed) return false;
    fsSeq += 1;
    const seq = fsSeq;
    if (isFullscreen()) {
      cssFullscreen = false;
      if (doc && (doc.fullscreenElement === root || doc.webkitFullscreenElement === root)) {
        try {
          if (typeof doc.exitFullscreen === "function") doc.exitFullscreen().catch(() => {});
          else if (typeof doc.webkitExitFullscreen === "function") doc.webkitExitFullscreen();
        } catch { /* ignore */ }
      }
      syncFullscreenButton();
      announce("Exited fullscreen");
      return false;
    }
    cssFullscreen = true;
    if (typeof root.requestFullscreen === "function") {
      try {
        const p = root.requestFullscreen();
        if (p && typeof p.then === "function") {
          p.then(() => { if (seq === fsSeq && !destroyed) { cssFullscreen = false; syncFullscreenButton(); } })
            .catch(() => { if (seq === fsSeq && !destroyed) { cssFullscreen = true; syncFullscreenButton(); } });
        }
      } catch {
        cssFullscreen = true;
      }
    }
    syncFullscreenButton();
    announce("Entered fullscreen");
    return true;
  }

  function render() {
    if (destroyed) return;
    const frame = engine.getFrame();
    if (frame.html !== lastRenderedHtml) {
      screen.innerHTML = frame.html;
      lastRenderedHtml = frame.html;
    }
    if (canvasEl) {
      renderCellsToCanvas(canvasEl, frame, activeFontSize, activeFontFamily);
    }
    if (dimsEl) {
      const dimsText = `${frame.cols}x${frame.rows}`;
      if (dimsText !== lastRenderedDims) { dimsEl.textContent = dimsText; lastRenderedDims = dimsText; }
    }
    if (playBtn && frame.playing !== lastRenderedPlaying) {
      playBtn.innerHTML = frame.playing ? PAUSE_ICON_SVG : PLAY_ICON_SVG;
      playBtn.setAttribute("aria-label", frame.playing ? "Pause" : "Play");
      lastRenderedPlaying = frame.playing;
    }
    if (scrubber) {
      const ratio = frame.duration > 0 ? frame.time / frame.duration : 0;
      const scrubVal = String(Math.round(ratio * 1000));
      if (scrubVal !== lastRenderedScrub) { scrubber.value = scrubVal; lastRenderedScrub = scrubVal; }
    }
    if (timeEl) {
      const timeText = `${formatClock(frame.time)} / ${formatClock(frame.duration)}`;
      if (timeText !== lastRenderedTime) { timeEl.textContent = timeText; lastRenderedTime = timeText; }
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
    if (typeof options.onStateChange === "function") options.onStateChange(engine.getState());
  }

  function stopLoop() {
    if (rafId !== null && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
    rafId = null;
    lastTickMs = 0;
  }

  function tick(nowMs) {
    if (destroyed || !engine.getState().playing) { stopLoop(); return; }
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
    pausedByViewport = false;
    const isNowPlaying = engine.toggle();
    render();
    announce(isNowPlaying ? "Playing" : "Paused");
    if (isNowPlaying) startLoop();
    else stopLoop();
  };

  const handleScrubInput = () => {
    if (!scrubber) return;
    engine.seek((Number(scrubber.value) / 1000) * engine.recording.duration);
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

  async function copySelectionOrAll() {
    const selected = getSelectedTerminalText(screen, doc);
    const text = selected || engine.getFrame().text;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
      }
      if (copyBtn && !destroyed) {
        copyBtn.textContent = selected ? "Copied sel" : "Copied";
        announce(selected ? "Copied selected terminal text" : "Copied terminal text");
        if (copyTimer) clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
          if (copyBtn && !destroyed) copyBtn.textContent = "Copy";
        }, 1200);
      }
    } catch { /* ignore clipboard errors */ }
    return text;
  }

  const handleKeyDown = createPlayerKeyHandler({
    engine,
    markers,
    render,
    announce,
    isDestroyed: () => destroyed,
    isCssFullscreen: () => cssFullscreen,
    onPlayToggle: handlePlayClick,
    onToggleFullscreen: toggleFullscreen,
    onCycleSpeed: handleSpeedClick,
    onCopy: copySelectionOrAll,
  });

  const onFsChange = () => syncFullscreenButton();
  root.addEventListener("keydown", handleKeyDown);
  if (doc && typeof doc.addEventListener === "function") doc.addEventListener("fullscreenchange", onFsChange);
  if (playBtn) playBtn.addEventListener("click", handlePlayClick);
  if (scrubber) scrubber.addEventListener("input", handleScrubInput);
  if (speedBtn) speedBtn.addEventListener("click", handleSpeedClick);
  if (copyBtn) copyBtn.addEventListener("click", copySelectionOrAll);
  if (fsBtn) fsBtn.addEventListener("click", toggleFullscreen);

  let stopScaler = () => {};
  if (autoScale) {
    stopScaler = attachResponsiveScaler(
      root,
      viewport,
      () => engine.getState().cols,
      () => getBaseFontSize(engine.getFrame().theme),
      (nextSz) => {
        activeFontSize = nextSz;
        if (canvasEl && !destroyed) renderCellsToCanvas(canvasEl, engine.getFrame(), activeFontSize, activeFontFamily);
      },
    );
  }

  let io = null;
  if (autoPause && typeof IntersectionObserver !== "undefined") {
    io = new IntersectionObserver(
      (entries) => {
        if (destroyed || !entries || entries.length === 0) return;
        const visible = entries[entries.length - 1].isIntersecting;
        if (!visible && engine.getState().playing) {
          pausedByViewport = true;
          engine.pause();
          stopLoop();
          render();
        } else if (visible && pausedByViewport) {
          pausedByViewport = false;
          engine.play();
          render();
          startLoop();
        }
      },
      { threshold: 0.05 },
    );
    io.observe(root);
  }

  applyThemeVars(initialTheme);
  engine.seek(0);
  render();
  if (options.autoplay) { engine.play(); render(); startLoop(); }

  return {
    play() { if (destroyed) return; pausedByViewport = false; engine.play(); render(); startLoop(); },
    pause() { if (destroyed) return; pausedByViewport = false; engine.pause(); stopLoop(); render(); },
    toggle() { if (destroyed) return false; pausedByViewport = false; const p = engine.toggle(); render(); if (p) startLoop(); else stopLoop(); return p; },
    seek(t) { if (destroyed) return; engine.seek(t); render(); },
    reset() { if (destroyed) return; pausedByViewport = false; engine.reset(); stopLoop(); render(); },
    setSpeed(s) { if (destroyed) return; engine.setSpeed(s); render(); },
    setTheme(t) { if (destroyed) return; engine.setTheme(t); applyThemeVars(engine.getFrame().theme); render(); },
    getMarkers() { return engine.getMarkers(); },
    seekToMarker(id) { if (destroyed) return null; const mk = engine.seekToMarker(id); if (mk) { render(); announce(`Chapter: ${mk.label} at ${formatClock(mk.time)}`); } return mk; },
    nextMarker() { if (destroyed) return null; const mk = engine.nextMarker(); if (mk) { render(); announce(`Chapter: ${mk.label} at ${formatClock(mk.time)}`); } return mk; },
    prevMarker() { if (destroyed) return null; const mk = engine.prevMarker(); if (mk) { render(); announce(`Chapter: ${mk.label} at ${formatClock(mk.time)}`); } return mk; },
    toggleFullscreen, isFullscreen, copySelectionOrAll,
    getSelectedText() { return getSelectedTerminalText(screen, doc); },
    isPausedByViewport() { return pausedByViewport; },
    getState() { return { ...engine.getState(), fullscreen: isFullscreen(), pausedByViewport }; },
    getPlainText() { return engine.getFrame().text; },
    destroy() {
      if (destroyed) return;
      destroyed = true; stopLoop(); stopScaler();
      if (io) { try { io.disconnect(); } catch { /* ignore */ } io = null; }
      if (copyTimer) clearTimeout(copyTimer);
      root.removeEventListener("keydown", handleKeyDown);
      if (doc && typeof doc.removeEventListener === "function") doc.removeEventListener("fullscreenchange", onFsChange);
      for (let i = 0; i < markerListeners.length; i += 1) markerListeners[i].el.removeEventListener("click", markerListeners[i].fn);
      if (playBtn) playBtn.removeEventListener("click", handlePlayClick);
      if (scrubber) scrubber.removeEventListener("input", handleScrubInput);
      if (speedBtn) speedBtn.removeEventListener("click", handleSpeedClick);
      if (copyBtn) copyBtn.removeEventListener("click", copySelectionOrAll);
      if (fsBtn) fsBtn.removeEventListener("click", toggleFullscreen);
      container.innerHTML = "";
    },
  };
}

// --- index.mjs ---
// @kennethanceyer/termrec-player
// Modular asciicast v2 & v3 parser, VT/ANSI emulator, and interactive flat monochrome terminal player.
const TermrecPlayer = Object.freeze({
  mount: mountTermrecPlayer,
  createStyles: createTermrecStyles,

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

  createComponent(reactLike) {
    if (
      !reactLike ||
      typeof reactLike.useRef !== "function" ||
      typeof reactLike.useEffect !== "function" ||
      typeof reactLike.createElement !== "function"
    ) {
      throw new Error("TermrecPlayer.createComponent requires an object with useRef, useEffect, and createElement");
    }
    const { useRef, useEffect, createElement } = reactLike;

    return function TermrecPlayerComponent(props) {
      const containerRef = useRef(null);
      const handleRef = useRef(null);
      const {
        cast, className, style, theme, speed, autoplay, loop, idleTimeLimit,
        fontSize, fontFamily, title, showHeader, showControls, renderer,
        autoPause, autoScale, onStateChange, onReady,
      } = props || {};

      useEffect(() => {
        const el = containerRef.current;
        if (!el || !cast) return undefined;
        const handle = mountTermrecPlayer(el, cast, {
          theme, speed, autoplay, loop, idleTimeLimit, fontSize, fontFamily,
          title, showHeader, showControls, renderer, autoPause, autoScale, onStateChange,
        });
        handleRef.current = handle;
        if (typeof onReady === "function") onReady(handle);
        return () => {
          handle.destroy();
          handleRef.current = null;
        };
      }, [cast, idleTimeLimit, autoplay, loop, title, showHeader, showControls, renderer, autoPause, autoScale]);

      useEffect(() => {
        if (handleRef.current && theme !== undefined) handleRef.current.setTheme(theme);
      }, [theme]);

      useEffect(() => {
        if (handleRef.current && typeof speed === "number" && speed > 0) handleRef.current.setSpeed(speed);
      }, [speed]);

      return createElement("div", { ref: containerRef, className, style });
    };
  },
});

return {
  BUILTIN_THEMES,
  SPEED_PRESETS,
  resolveTheme,
  parseCast,
  castDuration,
  parseResizePayload,
  extractMarkers,
  findActiveMarkerIndex,
  computeMarkerPct,
  formatClock,
  renderAnsiToHtml,
  createTerminalEmulator,
  castFrameAt,
  createCastPlayerEngine,
  getSelectedTerminalText,
  computeResponsiveFontSize,
  renderCellsToCanvas,
  createTermrecStyles,
  mountTermrecPlayer,
  TermrecPlayer,
};
});
