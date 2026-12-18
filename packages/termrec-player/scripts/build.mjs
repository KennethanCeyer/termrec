import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const srcDir = resolve(root, "src");
const distDir = resolve(root, "dist");

mkdirSync(distDir, { recursive: true });

// Topological module order (acyclic dependency graph, each <= 500 lines)
const moduleOrder = [
  "themes.mjs",
  "parser.mjs",
  "markers.mjs",
  "vt-engine.mjs",
  "renderer-canvas.mjs",
  "styles.mjs",
  "controls-ui.mjs",
  "index.mjs",
];

function stripLocalImportsAndExports(src, isIndex) {
  let out = src;
  // Remove external @kennethanceyer/uplight import (hoisted once in ESM / inlined in CJS & UMD)
  out = out.replace(/import\s*\{[\s\S]*?\}\s*from\s*["']@kennethanceyer\/uplight["'];?\s*\n?/gm, "");
  // Remove relative sibling imports & re-exports
  out = out.replace(/^\s*import\s+[\s\S]*?\s+from\s+["']\.\/[^"']+["'];?\s*\n?/gm, "");
  out = out.replace(/^\s*export\s+\{[\s\S]*?\}\s+from\s+["']\.\/[^"']+["'];?\s*\n?/gm, "");
  if (!isIndex) {
    out = out.replace(/^export\s+(const|let|var|function|async function|class)\s+/gm, "$1 ");
  } else {
    out = out.replace(/^export\s+const\s+/gm, "const ");
  }
  return out.trim();
}

const exportedNames = [
  "BUILTIN_THEMES",
  "SPEED_PRESETS",
  "resolveTheme",
  "parseCast",
  "castDuration",
  "parseResizePayload",
  "extractMarkers",
  "findActiveMarkerIndex",
  "computeMarkerPct",
  "formatClock",
  "renderAnsiToHtml",
  "createTerminalEmulator",
  "castFrameAt",
  "createCastPlayerEngine",
  "getSelectedTerminalText",
  "computeResponsiveFontSize",
  "renderCellsToCanvas",
  "createTermrecStyles",
  "mountTermrecPlayer",
  "TermrecPlayer",
];

const combinedBody = moduleOrder
  .map((file) => {
    const raw = readFileSync(resolve(srcDir, file), "utf8");
    return `// --- ${file} ---\n${stripLocalImportsAndExports(raw, file === "index.mjs")}`;
  })
  .join("\n\n");

// 1. ESM bundle -> dist/index.mjs
const esmHeader = [
  "// @kennethanceyer/termrec-player — ESM bundle",
  'import { UPLIGHT_DARK, UPLIGHT_LIGHT, UPLIGHT_DUSK, UPLIGHT_PAPER, toTermrecTheme } from "@kennethanceyer/uplight";',
].join("\n");
const esmSrc = `${esmHeader}\n\n${combinedBody}\n\nexport {\n  ${exportedNames.join(",\n  ")},\n};\n`;
writeFileSync(resolve(distDir, "index.mjs"), esmSrc, "utf8");
copyFileSync(resolve(srcDir, "index.d.ts"), resolve(distDir, "index.d.ts"));

// 2. CommonJS bundle -> dist/index.cjs (zero-config Node/bundler compatibility)
const uplightMod = await import("@kennethanceyer/uplight");
const uplightInline = [
  `const UPLIGHT_DARK = ${JSON.stringify(uplightMod.UPLIGHT_DARK)};`,
  `const UPLIGHT_LIGHT = ${JSON.stringify(uplightMod.UPLIGHT_LIGHT)};`,
  `const UPLIGHT_DUSK = ${JSON.stringify(uplightMod.UPLIGHT_DUSK)};`,
  `const UPLIGHT_PAPER = ${JSON.stringify(uplightMod.UPLIGHT_PAPER)};`,
  `${uplightMod.toTermrecTheme.toString()}`,
].join("\n");

const cjsSrc = `"use strict";\n\n${uplightInline}\n\n${combinedBody}\n\nmodule.exports = {\n  ${exportedNames.join(",\n  ")},\n};\n`;
writeFileSync(resolve(distDir, "index.cjs"), cjsSrc, "utf8");

// 3. UMD bundle -> dist/index.umd.js (browser <script>, AMD, and CJS)
const umdSrc = `(function (root, factory) {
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

${uplightInline}

${combinedBody}

return {
  ${exportedNames.join(",\n  ")},
};
});
`;
writeFileSync(resolve(distDir, "index.umd.js"), umdSrc, "utf8");

// Verify ESM, CJS, and UMD builds all load cleanly and export every required symbol
const builtEsm = await import(new URL("../dist/index.mjs", import.meta.url));
const req = createRequire(import.meta.url);
const builtCjs = req(resolve(distDir, "index.cjs"));
const umdSandbox = {};
vm.runInNewContext(umdSrc, umdSandbox);
const builtUmd = umdSandbox.TermrecPlayerBundle;

for (const name of exportedNames) {
  if (!(name in builtEsm)) throw new Error(`Missing export in dist/index.mjs: ${name}`);
  if (!(name in builtCjs)) throw new Error(`Missing export in dist/index.cjs: ${name}`);
  if (!(name in builtUmd)) throw new Error(`Missing export in dist/index.umd.js: ${name}`);
}

const dts = readFileSync(resolve(distDir, "index.d.ts"), "utf8");
if (!dts.includes("export function parseCast")) {
  throw new Error("dist/index.d.ts is missing parseCast declaration");
}

console.log(
  `Built @kennethanceyer/termrec-player (${moduleOrder.length} modules) -> dist/index.mjs, dist/index.cjs, dist/index.umd.js, dist/index.d.ts`
);
