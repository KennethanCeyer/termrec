#!/usr/bin/env node
/**
 * Single Canonical Brand Asset Generator for termrec.
 *
 * Generates ALL 4 brand surfaces from one canonical pictorial emblem geometry
 * (rounded terminal frame + top-right REC indicator ring/dot + primary `>` chevron
 * + secondary `_` cursor) and one Roboto Mono half-block wordmark so they never
 * drift apart:
 *   1. README Light & Dark SVG logos: docs/assets/logo_light.svg, docs/assets/logo_dark.svg
 *   2. Website Header emblem component: website/src/components/TermrecMark.upx
 *   3. Adaptive Favicon & Touch Icons: website/public/favicon.svg, website/public/favicon-32x32.png, website/public/apple-touch-icon.png
 *   4. Open Graph / Twitter Card image (1200x630): website/public/og-image.png
 *
 * Usage:
 *   node scripts/gen-brand-assets.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

// ---------------------------------------------------------------------------
// 1. Canonical Brand Specification (Single Source of Truth)
// ---------------------------------------------------------------------------

const PALETTE = {
  light: {
    bg: "#ffffff",
    primary: "#0a0a0a",
    secondary: "#6e6e6e",
    hairline: "#e5e5e5",
  },
  dark: {
    bg: "#000000",
    primary: "#ffffff",
    secondary: "#8c8c8c",
    hairline: "#262626",
  },
};

// Canonical 96x84 pictorial emblem: rounded terminal frame, REC ring + dot, `>` chevron, `_` cursor.
const EMBLEM = {
  viewBox: "0 0 96 84",
  width: 96,
  height: 84,
  strokeWidth: "5.5",
  ringStrokeWidth: "2.2",
  frame: { x: 7, y: 9, width: 82, height: 66, rx: 13 },
  recRing: { cx: 72, cy: 25, r: 8 },
  recDot: { cx: 72, cy: 25, r: 4.2 },
  chevronPath: "M 24 37 L 37 48 L 24 59",
  cursorLine: { x1: 45, y1: 59, x2: 62, y2: 59 },
};

// Canonical 6-row half-block wordmark for "TERMREC" (62 cols, Roboto Mono).
const WORDMARK_ROWS = [
  "██████  ███████  ██████▄  ██▄   ▄██  ██████▄  ███████   ▄█████",
  "  ██    ██       ██   ██  ████▄████  ██   ██  ██       ██▀    ",
  "  ██    █████    ██████▀  ██▀███▀██  ██████▀  █████    ██     ",
  "  ██    ██       ██  ▀██  ██  ▀  ██  ██  ▀██  ██       ██     ",
  "  ██    ██       ██   ██  ██     ██  ██   ██  ██       ██▄    ",
  "  ██    ███████  ██   ██  ██     ██  ██   ██  ███████   ▀█████",
];

const OG_SUMMARY = "Record terminal sessions as pure-CSS SVG, 2x lossless WebP, GIF89a, or live .cast.";
const SITE_HOST = "termrec.uplang.dev";

// ---------------------------------------------------------------------------
// 2. SVG & Component Builders
// ---------------------------------------------------------------------------

function renderEmblemGroup(primary, secondary, transform) {
  const f = EMBLEM.frame;
  const r = EMBLEM.recRing;
  const d = EMBLEM.recDot;
  const l = EMBLEM.cursorLine;
  const sw = EMBLEM.strokeWidth;
  const rsw = EMBLEM.ringStrokeWidth;
  return [
    `  <g transform="${transform}" fill="none">`,
    `    <rect x="${f.x}" y="${f.y}" width="${f.width}" height="${f.height}" rx="${f.rx}" stroke="${primary}" stroke-width="${sw}" />`,
    `    <circle cx="${r.cx}" cy="${r.cy}" r="${r.r}" stroke="${secondary}" stroke-width="${rsw}" />`,
    `    <circle cx="${d.cx}" cy="${d.cy}" r="${d.r}" fill="${primary}" />`,
    `    <path d="${EMBLEM.chevronPath}" stroke="${primary}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" />`,
    `    <line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="${secondary}" stroke-width="${sw}" stroke-linecap="round" />`,
    `  </g>`,
  ].join("\n");
}

function buildReadmeLogoSvg(theme) {
  const c = PALETTE[theme];
  const width = 744;
  const height = 132;
  const fontSize = 15;
  const lineHeight = 14.625; // 0.975 * fontSize for seamless half-block fusion
  const startY = 34.5;
  const wordmarkX = 158;

  const textLines = WORDMARK_ROWS.map((row, idx) => {
    const y = (startY + idx * lineHeight).toFixed(3).replace(/\.?0+$/, "");
    return `  <text x="${wordmarkX}" y="${y}" class="g" fill="${c.primary}" xml:space="preserve">${row}</text>`;
  }).join("\n");

  // Emblem scaled 1.12x (107.52x94.08px) and vertically centered: (132 - 94.08) / 2 = 18.96
  const emblemGroup = renderEmblemGroup(c.primary, c.secondary, "translate(28 19) scale(1.12)");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="termrec logo">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@400;500;700&amp;display=swap');
    .g { font-family: 'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: ${fontSize}px; font-weight: 500; white-space: pre; }
  </style>
  <rect width="${width}" height="${height}" fill="${c.bg}" />
${emblemGroup}
${textLines}
</svg>
`;
}

function buildFaviconSvg() {
  const f = EMBLEM.frame;
  const r = EMBLEM.recRing;
  const d = EMBLEM.recDot;
  const l = EMBLEM.cursorLine;
  const sw = EMBLEM.strokeWidth;
  const rsw = EMBLEM.ringStrokeWidth;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${EMBLEM.viewBox}" fill="none" role="img" aria-label="termrec">
  <style>
    .p { stroke: ${PALETTE.light.primary}; }
    .s { stroke: ${PALETTE.light.secondary}; }
    .pf { fill: ${PALETTE.light.primary}; }
    @media (prefers-color-scheme: dark) {
      .p { stroke: ${PALETTE.dark.primary}; }
      .s { stroke: ${PALETTE.dark.secondary}; }
      .pf { fill: ${PALETTE.dark.primary}; }
    }
  </style>
  <rect class="p" x="${f.x}" y="${f.y}" width="${f.width}" height="${f.height}" rx="${f.rx}" stroke-width="${sw}" />
  <circle class="s" cx="${r.cx}" cy="${r.cy}" r="${r.r}" stroke-width="${rsw}" />
  <circle class="pf" cx="${d.cx}" cy="${d.cy}" r="${d.r}" />
  <path class="p" d="${EMBLEM.chevronPath}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" />
  <line class="s" x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke-width="${sw}" stroke-linecap="round" />
</svg>
`;
}

function buildTermrecMarkUpx() {
  const f = EMBLEM.frame;
  const r = EMBLEM.recRing;
  const d = EMBLEM.recDot;
  const l = EMBLEM.cursorLine;
  const sw = EMBLEM.strokeWidth;
  const rsw = EMBLEM.ringStrokeWidth;
  return `// Auto-generated by scripts/gen-brand-assets.mjs from the canonical termrec emblem geometry.
export func TermrecMark() {
    return <svg viewBox="${EMBLEM.viewBox}" width="26" height="23" fill="none" aria-hidden="true">
        <rect x="${f.x}" y="${f.y}" width="${f.width}" height="${f.height}" rx="${f.rx}" stroke="currentColor" strokeWidth="${sw}" />
        <circle cx="${r.cx}" cy="${r.cy}" r="${r.r}" stroke="var(--text-tertiary)" strokeWidth="${rsw}" />
        <circle cx="${d.cx}" cy="${d.cy}" r="${d.r}" fill="currentColor" />
        <path d="${EMBLEM.chevronPath}" stroke="currentColor" strokeWidth="${sw}" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="var(--text-tertiary)" strokeWidth="${sw}" strokeLinecap="round" />
    </svg>
}
`;
}

function buildSquareIconHtml(size) {
  const c = PALETTE.dark;
  const targetW = size * 0.80;
  const scale = Number((targetW / EMBLEM.width).toFixed(5));
  const offsetX = Number(((size - EMBLEM.width * scale) / 2).toFixed(2));
  const offsetY = Number(((size - EMBLEM.height * scale) / 2).toFixed(2));
  const emblemGroup = renderEmblemGroup(
    c.primary,
    c.secondary,
    `translate(${offsetX} ${offsetY}) scale(${scale})`
  );
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: ${size}px; height: ${size}px; background: ${c.bg}; overflow: hidden; }
</style>
</head>
<body>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" fill="${c.bg}" />
${emblemGroup}
</svg>
</body>
</html>`;
}

function buildOgImageHtml() {
  const c = PALETTE.dark;
  const fontSize = 21;
  const lineHeight = 20.475; // 0.975 * 21
  const startY = 232;
  const wordmarkX = 296;

  const textLines = WORDMARK_ROWS.map((row, idx) => {
    const y = (startY + idx * lineHeight).toFixed(3).replace(/\.?0+$/, "");
    return `  <text x="${wordmarkX}" y="${y}" class="wm" fill="${c.primary}" xml:space="preserve">${row}</text>`;
  }).join("\n");

  // Emblem scaled 1.65x (158.4x138.6px) aligned with the 6-row wordmark block
  const emblemGroup = renderEmblemGroup(c.primary, c.secondary, "translate(108 204) scale(1.65)");

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600&family=Roboto+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1200px; height: 630px; background: ${c.bg}; overflow: hidden; }
  .wm { font-family: 'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: ${fontSize}px; font-weight: 500; white-space: pre; }
  .summary { font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif; font-size: 21px; font-weight: 400; letter-spacing: -0.015em; }
  .meta { font-family: 'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 18px; font-weight: 400; }
</style>
</head>
<body>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <rect width="1200" height="630" fill="${c.bg}" />
${emblemGroup}
${textLines}
  <text x="108" y="424" class="summary" fill="${c.secondary}">${OG_SUMMARY}</text>
  <line x1="108" y1="518" x2="1092" y2="518" stroke="${c.hairline}" stroke-width="1" />
  <text x="108" y="558" class="meta" fill="${c.primary}">${SITE_HOST}</text>
  <text x="1092" y="558" class="meta" fill="${c.secondary}" text-anchor="end">Apache-2.0</text>
</svg>
</body>
</html>`;
}

// ---------------------------------------------------------------------------
// 3. Playwright Loader & PNG Renderer
// ---------------------------------------------------------------------------

async function loadPlaywright() {
  const candidates = [
    "playwright",
    "playwright-core",
    "/tmp/pw-runner/node_modules/playwright/index.js",
    "/tmp/pw-runner/node_modules/playwright-core/index.js",
  ];
  const req = createRequire(import.meta.url);
  for (const mod of candidates) {
    try {
      return req(mod);
    } catch {
      // try next candidate
    }
  }
  throw new Error(
    "Playwright not found. Install playwright or set NODE_PATH to a Playwright installation."
  );
}

async function renderPng(browser, html, width, height, outPath) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: outPath, type: "png" });
  await page.close();
}

// ---------------------------------------------------------------------------
// 4. Main
// ---------------------------------------------------------------------------

async function main() {
  const outputs = {
    logoLight: path.join(repoRoot, "docs", "assets", "logo_light.svg"),
    logoDark: path.join(repoRoot, "docs", "assets", "logo_dark.svg"),
    termrecMark: path.join(repoRoot, "website", "src", "components", "TermrecMark.upx"),
    faviconSvg: path.join(repoRoot, "website", "public", "favicon.svg"),
    favicon32: path.join(repoRoot, "website", "public", "favicon-32x32.png"),
    appleTouchIcon: path.join(repoRoot, "website", "public", "apple-touch-icon.png"),
    ogImage: path.join(repoRoot, "website", "public", "og-image.png"),
  };

  for (const filePath of Object.values(outputs)) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
  }

  fs.writeFileSync(outputs.logoLight, buildReadmeLogoSvg("light"), "utf8");
  fs.writeFileSync(outputs.logoDark, buildReadmeLogoSvg("dark"), "utf8");
  fs.writeFileSync(outputs.termrecMark, buildTermrecMarkUpx(), "utf8");
  fs.writeFileSync(outputs.faviconSvg, buildFaviconSvg(), "utf8");

  console.log("[brand] wrote SVG and UPX assets:");
  console.log("  -", path.relative(repoRoot, outputs.logoLight));
  console.log("  -", path.relative(repoRoot, outputs.logoDark));
  console.log("  -", path.relative(repoRoot, outputs.termrecMark));
  console.log("  -", path.relative(repoRoot, outputs.faviconSvg));

  const pw = await loadPlaywright();
  const browser = await pw.chromium.launch({ headless: true });
  try {
    await renderPng(browser, buildSquareIconHtml(32), 32, 32, outputs.favicon32);
    await renderPng(browser, buildSquareIconHtml(180), 180, 180, outputs.appleTouchIcon);
    await renderPng(browser, buildOgImageHtml(), 1200, 630, outputs.ogImage);
  } finally {
    await browser.close();
  }

  console.log("[brand] rendered PNG assets:");
  console.log("  -", path.relative(repoRoot, outputs.favicon32));
  console.log("  -", path.relative(repoRoot, outputs.appleTouchIcon));
  console.log("  -", path.relative(repoRoot, outputs.ogImage));
}

main().catch((err) => {
  console.error("[brand] fatal:", err);
  process.exit(1);
});
