// Theme registry, color helpers, and HTML escaping for @kennethanceyer/termrec-player
import {
  UPLIGHT_DARK,
  UPLIGHT_LIGHT,
  UPLIGHT_DUSK,
  UPLIGHT_PAPER,
  toTermrecTheme,
} from "@kennethanceyer/uplight";

export const DEFAULT_FONT_FAMILY =
  "'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export const SPEED_PRESETS = Object.freeze([0.5, 1, 1.5, 2, 3, 4]);
export const STYLE_ELEMENT_ATTR = "data-termrec-player-styles";
const CUBE_LEVELS = [0, 95, 135, 175, 215, 255];

function freezeTermrecTheme(spec) {
  return Object.freeze({
    ...spec,
    palette: Object.freeze([...spec.palette]),
  });
}

export const BUILTIN_THEMES = Object.freeze({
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

export function clampInt(value, min, max) {
  const n = Math.trunc(Number(value));
  if (!Number.isFinite(n)) return min;
  if (n < min) return min;
  if (n > max) return max;
  return n;
}

function byteToHex2(value) {
  return clampInt(value, 0, 255).toString(16).padStart(2, "0");
}

export function rgbToHex(r, g, b) {
  return `#${byteToHex2(r)}${byteToHex2(g)}${byteToHex2(b)}`;
}

export function isHexColor(value) {
  return typeof value === "string" && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value.trim());
}

export function inferLightMode(bgHex) {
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

export function resolveTheme(themeInput) {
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

export function resolveColor256(code, theme) {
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

export function escapeHtml(text) {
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
