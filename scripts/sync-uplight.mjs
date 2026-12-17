#!/usr/bin/env node
/**
 * Generate src/uplight_themes.up directly from @kennethanceyer/uplight (single source of truth).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const uplightPkgPath = path.join(root, "packages", "termrec-player", "node_modules", "@kennethanceyer", "uplight", "themes", "js", "uplight.mjs");
const mod = await import(uplightPkgPath);

function fmtPal(arr) {
  return "[" + arr.map((c) => JSON.stringify(c)).join(", ") + "]";
}

function emitThemeFn(fnName, spec) {
  const tr = mod.toTermrecTheme(spec);
  return `func ${fnName}() -> List<str> {
    # [name, bg, fg, cursor, border, chromeBg]
    return [${JSON.stringify(tr.name)}, ${JSON.stringify(tr.bg)}, ${JSON.stringify(tr.fg)}, ${JSON.stringify(tr.cursor)}, ${JSON.stringify(tr.border)}, ${JSON.stringify(tr.chromeBg)}]
}

func ${fnName}Palette() -> List<str> {
    return ${fmtPal(tr.palette)}
}`;
}

const out = `# AUTO-GENERATED from @kennethanceyer/uplight via scripts/sync-uplight.mjs
# Do not hand-edit colors here; update uplight/src/palette.up and re-run sync.

${emitThemeFn("uplightDarkSpec", mod.UPLIGHT_DARK)}

${emitThemeFn("uplightLightSpec", mod.UPLIGHT_LIGHT)}

${emitThemeFn("uplightDuskSpec", mod.UPLIGHT_DUSK)}

${emitThemeFn("uplightPaperSpec", mod.UPLIGHT_PAPER)}
`;

fs.writeFileSync(path.join(root, "src", "uplight_themes.up"), out, "utf8");
console.log("[sync-uplight] generated src/uplight_themes.up from @kennethanceyer/uplight");
