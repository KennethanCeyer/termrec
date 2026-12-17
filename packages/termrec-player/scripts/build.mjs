import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const srcDir = resolve(root, "src");
const distDir = resolve(root, "dist");

mkdirSync(distDir, { recursive: true });
const esmSrc = readFileSync(resolve(srcDir, "index.mjs"), "utf8");
writeFileSync(resolve(distDir, "index.mjs"), esmSrc, "utf8");
copyFileSync(resolve(srcDir, "index.d.ts"), resolve(distDir, "index.d.ts"));

const requiredExports = [
  "BUILTIN_THEMES",
  "resolveTheme",
  "parseCast",
  "castDuration",
  "castFrameAt",
  "renderAnsiToHtml",
  "createTerminalEmulator",
  "createCastPlayerEngine",
  "createTermrecStyles",
  "mountTermrecPlayer",
  "TermrecPlayer",
];

// Emit dual CommonJS bundle for zero-config CJS/bundler compatibility
const uplightMod = await import("@kennethanceyer/uplight");
const cjsPreamble = [
  `const UPLIGHT_DARK = ${JSON.stringify(uplightMod.UPLIGHT_DARK)};`,
  `const UPLIGHT_LIGHT = ${JSON.stringify(uplightMod.UPLIGHT_LIGHT)};`,
  `const UPLIGHT_DUSK = ${JSON.stringify(uplightMod.UPLIGHT_DUSK)};`,
  `const UPLIGHT_PAPER = ${JSON.stringify(uplightMod.UPLIGHT_PAPER)};`,
  `${uplightMod.toTermrecTheme.toString()}`,
].join("\n");
const cjsBody = esmSrc
  .replace(/import\s*\{[\s\S]*?\}\s*from\s*["']@kennethanceyer\/uplight["'];?\s*/m, "")
  .replace(/^export const /gm, "const ")
  .replace(/^export function /gm, "function ");
const cjsSrc = `"use strict";\n\n${cjsPreamble}\n\n${cjsBody}\nmodule.exports = {\n  ${requiredExports.join(",\n  ")},\n};\n`;
writeFileSync(resolve(distDir, "index.cjs"), cjsSrc, "utf8");

// Verify both ESM and CJS builds load cleanly in Node
const builtEsm = await import(new URL("../dist/index.mjs", import.meta.url));
const req = createRequire(import.meta.url);
const builtCjs = req(resolve(distDir, "index.cjs"));

for (const name of requiredExports) {
  if (!(name in builtEsm)) {
    throw new Error(`Missing required export in dist/index.mjs: ${name}`);
  }
  if (!(name in builtCjs)) {
    throw new Error(`Missing required export in dist/index.cjs: ${name}`);
  }
}

const dts = readFileSync(resolve(distDir, "index.d.ts"), "utf8");
if (!dts.includes("export function parseCast")) {
  throw new Error("dist/index.d.ts is missing parseCast declaration");
}

console.log("Built @kennethanceyer/termrec-player -> dist/index.mjs, dist/index.cjs, dist/index.d.ts");
