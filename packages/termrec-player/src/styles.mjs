// Flat monochrome responsive stylesheet for @kennethanceyer/termrec-player (zero shadows, 320px-4K safe)
import { DEFAULT_FONT_FAMILY, STYLE_ELEMENT_ATTR } from "./themes.mjs";

export function createTermrecStyles() {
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
  --trp-selection-bg: rgba(255, 255, 255, 0.24);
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
  --trp-bg: #ffffff;
  --trp-surface: #fafafa;
  --trp-surface-hover: #f0f0f2;
  --trp-border: #eaeaea;
  --trp-fg: #101216;
  --trp-muted: #52525b;
  --trp-cursor-bg: #101216;
  --trp-cursor-fg: #ffffff;
  --trp-selection-bg: rgba(16, 18, 22, 0.16);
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

export function ensureStylesInjected(doc) {
  if (!doc || !doc.head) return;
  if (typeof doc.querySelector === "function" && doc.querySelector(`style[${STYLE_ELEMENT_ATTR}]`)) {
    return;
  }
  const styleEl = doc.createElement("style");
  styleEl.setAttribute(STYLE_ELEMENT_ATTR, "1");
  styleEl.textContent = createTermrecStyles();
  doc.head.appendChild(styleEl);
}
