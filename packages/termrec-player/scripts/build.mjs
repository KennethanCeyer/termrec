import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const srcDir = resolve(root, "src");
const distDir = resolve(root, "dist");

mkdirSync(distDir, { recursive: true });
copyFileSync(resolve(srcDir, "index.mjs"), resolve(distDir, "index.mjs"));
copyFileSync(resolve(srcDir, "index.d.ts"), resolve(distDir, "index.d.ts"));

// Verify built ESM module loads cleanly in Node
const built = await import(new URL("../dist/index.mjs", import.meta.url));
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
for (const name of requiredExports) {
  if (!(name in built)) {
    throw new Error(`Missing required export in dist/index.mjs: ${name}`);
  }
}

const dts = readFileSync(resolve(distDir, "index.d.ts"), "utf8");
if (!dts.includes("export function parseCast")) {
  throw new Error("dist/index.d.ts is missing parseCast declaration");
}

console.log("Built @kennethanceyer/termrec-player -> dist/index.mjs, dist/index.d.ts");
