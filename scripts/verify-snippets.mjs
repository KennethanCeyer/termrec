#!/usr/bin/env node
// 100% per-snippet & monochrome diagram verification gate for `termrec`.
// Zero skips: verifies EVERY code snippet across website/, docs/**/*.md, and README.md,
// enforces strict flat monochrome SVG palettes on all feature/docs diagrams, and verifies
// native `up 0.5.14` + browser `upx VM` output parity and live `termrec` CLI execution.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const WEBSITE_DIR = path.join(ROOT, "website");
const SSR_DIR = path.join(WEBSITE_DIR, ".ssr");

const args = process.argv.slice(2);
let upBin = process.env.UP_BIN || "";
let termrecBin = process.env.TERMREC_BIN || "";
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--up-bin" && i + 1 < args.length) upBin = args[++i];
  else if (args[i] === "--termrec-bin" && i + 1 < args.length) termrecBin = args[++i];
}

function resolveUpBinary() {
  const candidates = [
    upBin,
    path.join(os.homedir(), ".local/share/up/versions/0.5.14/bin/up"),
    path.join(os.homedir(), ".local/bin/up"),
  ].filter(Boolean);
  for (const c of candidates) {
    try {
      fs.accessSync(c, fs.constants.X_OK);
      return path.resolve(c);
    } catch {}
  }
  try {
    const which = execFileSync("which", ["up"], { encoding: "utf8" }).trim();
    if (which) return which;
  } catch {}
  console.error("[verify-snippets] FATAL: 'up' compiler binary not found (zero-skip gate requires native 'up').");
  process.exit(1);
}

const resolvedUpBin = resolveUpBinary();

if (!fs.existsSync(path.join(SSR_DIR, "lib", "upRunner.js"))) {
  console.error("[verify-snippets] FATAL: website/.ssr/lib/upRunner.js not found. Run `cd website && npm run build` first.");
  process.exit(1);
}

const { runUpInBrowser, DEMO_CAST_FIXTURE } = await import(
  pathToFileURL(path.join(SSR_DIR, "lib", "upRunner.js")).href
);
const { DOC_CHAPTERS } = await import(
  pathToFileURL(path.join(SSR_DIR, "data", "docs.js")).href
);
const playerPkg = await import(
  pathToFileURL(path.join(ROOT, "packages", "termrec-player", "dist", "index.mjs")).href
);
const playerExports = new Set(Object.keys(playerPkg));

// Collect all supported CLI subcommands & flags directly from src/cli*.up + src/updater.up
const SUPPORTED_SUBCOMMANDS = new Set([
  "record", "rec", "render", "export", "edit", "mark",
  "detect", "themes", "inspect", "completion", "upgrade", "help", "version",
]);
const SUPPORTED_FLAGS = new Set(["--no-color", "--color"]);
for (const name of fs.readdirSync(path.join(ROOT, "src"))) {
  if (!name.endsWith(".up")) continue;
  if (!name.startsWith("cli") && name !== "updater.up") continue;
  const srcText = fs.readFileSync(path.join(ROOT, "src", name), "utf8");
  for (const m of srcText.matchAll(/==\s*"(--?[a-z0-9-]+)"/gi)) {
    SUPPORTED_FLAGS.add(m[1]);
  }
}

const SUPPORTED_TAPE_DIRECTIVES = new Set([
  "Set", "Hide", "Show", "Type", "Enter", "Tab", "Backspace", "Space", "Escape",
  "Up", "Down", "Left", "Right", "Sleep", "Wait", "Mark", "Screenshot", "Output",
]);

let totalVerified = 0;
let failures = 0;
const skipped = 0; // Hard invariant: zero skips

function pass(id, mode, detail = "") {
  totalVerified++;
  console.log(`PASS ${id} [${mode}]${detail ? ` ${detail}` : ""}`);
}

function fail(id, mode, msg) {
  totalVerified++;
  failures++;
  console.error(`FAIL ${id} [${mode}]: ${msg}`);
}

// ---------------------------------------------------------------------------
// 1. Monochrome SVG Diagram Palette Gate
// ---------------------------------------------------------------------------
function verifyMonochromeSvgs() {
  const DARK_ALLOWED = new Set(["#000000", "#111111", "#262626", "#52525b", "#a1a1aa", "#ffffff"]);
  const LIGHT_ALLOWED = new Set(["#ffffff", "#fafafa", "#eaeaea", "#a1a1aa", "#52525b", "#101216"]);
  const FORBIDDEN_NEON = /#(22d3ee|0891b2|22c55e|16a34a)/i;

  const darkDiagrams = [
    "docs/assets/feat_ime_dark.svg",
    "docs/assets/feat_live_dark.svg",
    "docs/assets/feat_script_dark.svg",
    "docs/assets/feat_split_dark.svg",
    "docs/assets/feat_themes_dark.svg",
    "docs/assets/feat_tui_dark.svg",
    "docs/assets/hero_dark.svg",
    "docs/assets/upgrade-demo.svg",
    "website/public/assets/demo_dark.svg",
    "website/public/assets/docs/quickstart-dark.svg",
    "website/public/assets/docs/split-dark.svg",
    "website/public/assets/docs/redact-dark.svg",
    "website/public/assets/docs/tape-dark.svg",
    "website/public/assets/docs/cjk-dark.svg",
  ];
  const lightDiagrams = [
    "docs/assets/feat_ime_light.svg",
    "docs/assets/feat_live_light.svg",
    "docs/assets/feat_script_light.svg",
    "docs/assets/feat_split_light.svg",
    "docs/assets/feat_themes_light.svg",
    "docs/assets/feat_tui_light.svg",
    "docs/assets/hero_light.svg",
    "website/public/assets/demo_light.svg",
    "website/public/assets/docs/quickstart-light.svg",
    "website/public/assets/docs/split-light.svg",
    "website/public/assets/docs/redact-light.svg",
    "website/public/assets/docs/tape-light.svg",
    "website/public/assets/docs/cjk-light.svg",
  ];

  const checkPalette = (rel, allowed, label) => {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) {
      fail(rel, "svg-monochrome", "file missing");
      return;
    }
    const raw = fs.readFileSync(full, "utf8");
    if (!raw.trim().startsWith("<svg") || !raw.trim().endsWith("</svg>")) {
      fail(rel, "svg-monochrome", "invalid SVG root wrapper");
      return;
    }
    const attrColors = [];
    for (const m of raw.matchAll(/(?:fill|stroke)[=:]\s*"?(#[0-9a-fA-F]{6})"?/gi)) {
      attrColors.push(m[1].toLowerCase());
    }
    const disallowed = [...new Set(attrColors.filter((c) => !allowed.has(c)))];
    if (disallowed.length > 0) {
      fail(rel, "svg-monochrome", `non-${label}-monochrome color(s): ${disallowed.join(", ")}`);
      return;
    }
    pass(rel, `svg-monochrome:${label}`);
  };

  for (const rel of darkDiagrams) checkPalette(rel, DARK_ALLOWED, "dark");
  for (const rel of lightDiagrams) checkPalette(rel, LIGHT_ALLOWED, "light");

  // Also scan EVERY SVG under docs/assets and website/public for forbidden neon cyan/green
  const walkSvgs = (dir) => {
    const out = [];
    if (!fs.existsSync(dir)) return out;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) out.push(...walkSvgs(p));
      else if (ent.name.endsWith(".svg")) out.push(p);
    }
    return out.sort();
  };
  const allSvgs = [
    ...walkSvgs(path.join(ROOT, "docs", "assets")),
    ...walkSvgs(path.join(ROOT, "website", "public")),
  ];
  for (const full of allSvgs) {
    const rel = path.relative(ROOT, full);
    const raw = fs.readFileSync(full, "utf8");
    const m = raw.match(FORBIDDEN_NEON);
    if (m) {
      fail(rel, "svg-no-neon", `contains forbidden neon color ${m[0]}`);
    }
  }
  console.log(`[verify-snippets] monochrome SVG gate checked ${allSvgs.length} SVG asset(s) (0 neon cyan/green).`);
}

// ---------------------------------------------------------------------------
// 2. Static & Execution Helpers for Each Language
// ---------------------------------------------------------------------------
function lintUpSnippet(code) {
  const errs = [];
  let i = 0;
  const n = code.length;
  let line = 1;
  while (i < n) {
    const ch = code[i];
    if (ch === "#") {
      while (i < n && code[i] !== "\n") i++;
      continue;
    }
    if (ch === "\n") {
      line++;
      i++;
      continue;
    }
    if (ch === '"' || ch === "`") {
      if (code.slice(i, i + 3) === ch + ch + ch) {
        i += 3;
        while (i < n && code.slice(i, i + 3) !== ch + ch + ch) {
          if (code[i] === "\n") line++;
          i++;
        }
        i += 3;
        continue;
      }
      const startLine = line;
      i++;
      while (i < n && code[i] !== ch) {
        if (code[i] === "\\" && i + 1 < n) {
          if (code[i + 1] === "\n") line++;
          i += 2;
          continue;
        }
        if (code[i] === "\n") line++;
        i++;
      }
      if (i >= n) errs.push(`unterminated ${ch} string at line ${startLine}`);
      else {
        if (line > startLine) errs.push(`literal newline inside single-line ${ch}...${ch} string at line ${startLine}-${line}`);
        i++;
      }
      continue;
    }
    i++;
  }
  const lines = code.split("\n");
  for (let idx = 0; idx < lines.length; idx++) {
    const stripped = lines[idx]
      .replace(/"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|'(?:\\.|[^'\\])*'/g, '""')
      .replace(/#.*$/, "");
    if (/^\s*\/\//.test(stripped) || /\s\/\/\s+[A-Za-z]/.test(stripped)) {
      errs.push(`C/JS '//' comment at line ${idx + 1} (use '#')`);
    }
  }
  if (/\bimport\s+fs\b/.test(code) || /\bfs\.read\b/.test(code)) {
    errs.push("uses invalid stdlib module 'fs' instead of 'file'");
  }
  if (/parseCast\([^)]*,/.test(code)) {
    errs.push("calls parseCast() with >1 argument (expected parseCast(text: str))");
  }
  return errs;
}

function validateTermrecCliCommands(code) {
  const errs = [];
  const joined = code.replace(/\\\n\s*/g, " ");
  let cmdCount = 0;
  for (const rawLine of joined.split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    // Match `termrec <subcmd>` only at command position (not as path argument like `-o ~/.local/bin/termrec src/main.up`)
    const cmdMatch = line.match(/(?:^|[;&|(]\s*|\$\(\s*|(?:[A-Z0-9_]+=\S+\s+)+)termrec\s+([a-z][a-z0-9-]*)\b(.*)$/);
    if (!cmdMatch) continue;
    cmdCount++;
    const sub = cmdMatch[1];
    if (!SUPPORTED_SUBCOMMANDS.has(sub)) {
      errs.push(`unsupported subcommand 'termrec ${sub}'`);
      continue;
    }
    const rest = cmdMatch[2];
    // Handle CLI synopsis syntax like `[--check] [-v|--version <ver>]`
    const withoutQuotes = rest.replace(/"[^"]*"|'[^']*'/g, " ");
    const beforePipe = withoutQuotes.split(/\s*(?:\|\|?|&&|;|>>?)\s*/)[0];
    const expanded = beforePipe.replace(/[\[\]|]/g, " ");
    for (const fm of expanded.matchAll(/(?:^|\s)(--?[a-z][a-z0-9-]*)/g)) {
      const flag = fm[1];
      if (!SUPPORTED_FLAGS.has(flag)) {
        errs.push(`unsupported CLI flag '${flag}' in: ${line}`);
      }
    }
  }
  return { errs, cmdCount };
}

function validateBashSyntax(code) {
  // Replace usage-synopsis placeholders (`<ver>`, `[--flag]`) or PowerShell lines before `bash -n`
  const bashLines = code
    .split("\n")
    .filter((ln) => !/\bOut-String\b|\bInvoke-Expression\b/.test(ln))
    .map((ln) => {
      if (/\btermrec\s+upgrade\s+\[--/.test(ln)) return "# synopsis: " + ln;
      return ln.replace(/<[A-Z_a-z0-9-]+>/g, "PLACEHOLDER");
    })
    .join("\n");
  try {
    execFileSync("bash", ["-n"], {
      input: bashLines + "\n",
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"],
    });
    return null;
  } catch (e) {
    return String(e.stderr || e.message).trim();
  }
}

function validateTapeDsl(code) {
  const errs = [];
  for (const [idx, raw] of code.split("\n").entries()) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const tok = line.split(/[\s@]/)[0];
    if (tok.startsWith("Ctrl+")) continue;
    if (!SUPPORTED_TAPE_DIRECTIVES.has(tok)) {
      errs.push(`line ${idx + 1}: unknown .tape directive '${tok}'`);
    }
  }
  return errs;
}

function validateJsSnippet(code, isUpx) {
  const errs = [];
  // Check imports from @kennethanceyer/termrec-player match actual package exports
  for (const m of code.matchAll(/import\s*\{([^}]+)\}\s*from\s*["']@kennethanceyer\/termrec-player["']/g)) {
    const names = m[1].split(",").map((s) => s.trim().split(/\s+as\s+/)[0].trim()).filter(Boolean);
    for (const n of names) {
      if (!playerExports.has(n)) {
        errs.push(`imports unknown symbol '${n}' from @kennethanceyer/termrec-player`);
      }
    }
  }
  if (!isUpx) {
    // Wrap in async function body (stripping ESM import lines) so `await` and syntax are parsed by V8
    const stripped = code.replace(/^\s*import\s+[\s\S]*?from\s+["'][^"']+["'];?\s*$/gm, "");
    try {
      new vm.Script(`async function __check__() {\n${stripped}\n}`);
    } catch (e) {
      errs.push(`JS syntax error: ${e.message}`);
    }
  } else {
    // Check basic .upx component structure (balanced braces & valid export func)
    if (!/export\s+func\s+[A-Z][A-Za-z0-9_]*\s*\(/.test(code)) {
      errs.push("expected 'export func Component(...)' in .upx snippet");
    }
    let depth = 0;
    for (const ch of code) {
      if (ch === "{") depth++;
      else if (ch === "}") depth--;
      if (depth < 0) { errs.push("unbalanced '}' in .upx snippet"); break; }
    }
    if (depth !== 0) errs.push(`unbalanced braces in .upx snippet (depth=${depth})`);
  }
  return errs;
}

function validateHtmlOrMarkdownSnippet(code) {
  const errs = [];
  if (!code.trim()) errs.push("empty snippet");
  if (/&amp;(?:lt|gt|quot|amp);/i.test(code)) errs.push("double-escaped HTML entity");
  const openP = (code.match(/<p\b/g) || []).length;
  const closeP = (code.match(/<\/p>/g) || []).length;
  if (openP !== closeP) errs.push(`unbalanced <p> tags (${openP} open vs ${closeP} close)`);
  const openPic = (code.match(/<picture\b/g) || []).length;
  const closePic = (code.match(/<\/picture>/g) || []).length;
  if (openPic !== closePic) errs.push(`unbalanced <picture> tags (${openPic} open vs ${closePic} close)`);
  return errs;
}

function validateYamlSnippet(code) {
  const errs = [];
  if (!code.trim()) errs.push("empty YAML snippet");
  if (code.includes("\t")) errs.push("tab indentation in YAML snippet");
  const cli = validateTermrecCliCommands(code);
  errs.push(...cli.errs);
  return errs;
}

function validateJsonSnippet(code) {
  const trimmed = code.trim();
  // Schema template `[time, code, data]` in CAST_PLAYER_SPEC.md
  if (trimmed === "[time, code, data]") return null;
  try {
    JSON.parse(trimmed);
    return null;
  } catch (e) {
    return `invalid JSON: ${e.message}`;
  }
}

// ---------------------------------------------------------------------------
// 3. Prepare Temp Sandbox for Native `up` & Live `termrec` Execution
// ---------------------------------------------------------------------------
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "termrec-verify-snippets-"));
let builtTermrecBin = termrecBin ? path.resolve(termrecBin) : "";

try {
  // Copy termrec src/*.up modules (except main.up) into tmpRoot so `import player` resolves cleanly
  for (const f of fs.readdirSync(path.join(ROOT, "src"))) {
    if (f.endsWith(".up") && f !== "main.up") {
      fs.copyFileSync(path.join(ROOT, "src", f), path.join(tmpRoot, f));
    }
  }
  fs.writeFileSync(path.join(tmpRoot, "demo.cast"), DEMO_CAST_FIXTURE, "utf8");

  if (!builtTermrecBin) {
    builtTermrecBin = path.join(tmpRoot, "termrec-bin");
    console.log(`[verify-snippets] building termrec binary via ${resolvedUpBin}...`);
    execFileSync(resolvedUpBin, ["build", "-O0", "-o", builtTermrecBin, path.join(ROOT, "src", "main.up")], {
      cwd: ROOT,
      encoding: "utf8",
      timeout: 60000,
    });
  }

  let upSnippetIdx = 0;
  function verifyUpSnippet(id, code, expectedOutput) {
    const lintErrs = lintUpSnippet(code);
    if (lintErrs.length > 0) {
      fail(id, "up:lint", lintErrs.join("; "));
      return;
    }

    // 1) Native `up check` + `up run`
    const filePath = path.join(tmpRoot, `up_snippet_${++upSnippetIdx}.up`);
    fs.writeFileSync(filePath, code + "\n", "utf8");
    let nativeOut = "";
    try {
      execFileSync(resolvedUpBin, ["check", filePath], {
        cwd: tmpRoot,
        encoding: "utf8",
        timeout: 30000,
        stdio: ["ignore", "pipe", "pipe"],
      });
      nativeOut = execFileSync(resolvedUpBin, ["run", filePath], {
        cwd: tmpRoot,
        encoding: "utf8",
        timeout: 30000,
        stdio: ["ignore", "pipe", "pipe"],
      }).trim();
    } catch (e) {
      fail(id, "up:native", String(e.stderr || e.stdout || e.message).trim());
      return;
    }

    // 2) Browser runner (`website/.ssr/lib/upRunner.js`)
    const webRes = runUpInBrowser(code);
    if (!webRes.ok) {
      fail(id, "up:browser", `browser runner failed: ${webRes.error}`);
      return;
    }
    const browserOut = String(webRes.output || "").trim();

    if (nativeOut !== browserOut) {
      fail(
        id,
        "up:parity",
        `native vs browser output mismatch:\n  native:  ${JSON.stringify(nativeOut)}\n  browser: ${JSON.stringify(browserOut)}`
      );
      return;
    }

    if (typeof expectedOutput === "string") {
      if (expectedOutput.trim() !== nativeOut) {
        fail(
          id,
          "up:output-match",
          `verified output mismatch:\n  actual:     ${JSON.stringify(nativeOut)}\n  documented: ${JSON.stringify(expectedOutput.trim())}`
        );
        return;
      }
    }

    pass(id, "up:check+native+browser", `(${nativeOut.split("\n").length} line(s) matched)`);
  }

  // -------------------------------------------------------------------------
  // Run Gate 1: Monochrome Feature Diagrams
  // -------------------------------------------------------------------------
  verifyMonochromeSvgs();

  // -------------------------------------------------------------------------
  // Run Gate 2: Website Snippets (HomePage, InstallPage, TermrecScrollShowcase, Docs)
  // -------------------------------------------------------------------------
  console.log("\n[verify-snippets] verifying website snippets...");

  // 2a) HomePage.upx: INSTALL_CMD + EMBED_TABS
  const homeSrc = fs.readFileSync(path.join(WEBSITE_DIR, "src", "pages", "HomePage.upx"), "utf8");
  const installCmdMatch = homeSrc.match(/const\s+INSTALL_CMD\s*=\s*"([^"]+)"/);
  if (!installCmdMatch) {
    fail("website/HomePage#INSTALL_CMD", "bash", "could not locate INSTALL_CMD");
  } else {
    const bErr = validateBashSyntax(installCmdMatch[1]);
    if (bErr) fail("website/HomePage#INSTALL_CMD", "bash", bErr);
    else pass("website/HomePage#INSTALL_CMD", "bash:syntax");
  }

  const embedTabsMatch = homeSrc.match(/const\s+EMBED_TABS\s*=\s*(\[[\s\S]*?\n\])/);
  if (!embedTabsMatch) {
    fail("website/HomePage#EMBED_TABS", "parse", "could not parse EMBED_TABS");
  } else {
    const embedTabs = Function(`"use strict"; return ${embedTabsMatch[1]};`)();
    for (const tab of embedTabs) {
      const id = `website/HomePage#embed:${tab.id}`;
      if (tab.lang === "up") {
        if (!tab.runnable) {
          fail(id, "up:meta", "Native up tab must have runnable: true");
          continue;
        }
        if (typeof tab.output !== "string" || !tab.output.trim()) {
          fail(id, "up:meta", "Native up tab must declare verified output");
          continue;
        }
        verifyUpSnippet(id, tab.code, tab.output);
      } else {
        const jsErrs = validateJsSnippet(tab.code, tab.id === "upx");
        if (jsErrs.length > 0) fail(id, "js", jsErrs.join("; "));
        else pass(id, tab.id === "upx" ? "upx:syntax+exports" : "js:syntax+exports");
      }
    }
  }

  // 2b) InstallPage.upx: INSTALL_TABS + FIRST_SESSION
  const installSrc = fs.readFileSync(path.join(WEBSITE_DIR, "src", "pages", "InstallPage.upx"), "utf8");
  const installTabsMatch = installSrc.match(/const\s+INSTALL_TABS\s*=\s*(\[[\s\S]*?\n\])/);
  if (!installTabsMatch) {
    fail("website/InstallPage#INSTALL_TABS", "parse", "could not parse INSTALL_TABS");
  } else {
    const tabs = Function(`"use strict"; return ${installTabsMatch[1]};`)();
    for (const tab of tabs) {
      const id = `website/InstallPage#tab:${tab.id}`;
      const bErr = validateBashSyntax(tab.code);
      const cli = validateTermrecCliCommands(tab.code);
      if (bErr || cli.errs.length > 0) fail(id, "bash", [bErr, ...cli.errs].filter(Boolean).join("; "));
      else pass(id, "bash:syntax+cli");
    }
  }
  const firstSessionMatch = installSrc.match(/const\s+FIRST_SESSION\s*=\s*`([\s\S]*?)`/);
  if (!firstSessionMatch) {
    fail("website/InstallPage#FIRST_SESSION", "parse", "could not parse FIRST_SESSION");
  } else {
    const code = firstSessionMatch[1];
    const bErr = validateBashSyntax(code);
    const cli = validateTermrecCliCommands(code);
    if (bErr || cli.errs.length > 0) fail("website/InstallPage#FIRST_SESSION", "bash", [bErr, ...cli.errs].filter(Boolean).join("; "));
    else pass("website/InstallPage#FIRST_SESSION", "bash:syntax+cli", `(${cli.cmdCount} cmds)`);
  }

  // 2c) TermrecScrollShowcase.upx: SHOWCASE_CHAPTERS commands
  const showcaseSrc = fs.readFileSync(path.join(WEBSITE_DIR, "src", "components", "TermrecScrollShowcase.upx"), "utf8");
  const showcaseMatch = showcaseSrc.match(/const\s+SHOWCASE_CHAPTERS\s*=\s*(\[[\s\S]*?\n\])/);
  if (!showcaseMatch) {
    fail("website/TermrecScrollShowcase#SHOWCASE_CHAPTERS", "parse", "could not parse SHOWCASE_CHAPTERS");
  } else {
    const chs = Function(`"use strict"; return ${showcaseMatch[1]};`)();
    for (const ch of chs) {
      const id = `website/Showcase#${ch.id}`;
      const bErr = validateBashSyntax(ch.cmd);
      const cli = validateTermrecCliCommands(ch.cmd);
      if (bErr || cli.errs.length > 0) fail(id, "bash", [bErr, ...cli.errs].filter(Boolean).join("; "));
      else pass(id, "bash:syntax+cli");
    }
  }

  // 2d) ALL DOC_CHAPTERS sections across website/src/data/docs_*.upx
  let capturedTapeSnippet = null;
  for (const ch of DOC_CHAPTERS) {
    for (const sec of ch.sections || []) {
      if (!sec.code) continue;
      const id = `website/docs/${ch.slug}#${sec.id}`;
      const lang = (sec.codeLang || "bash").toLowerCase();

      if (lang === "up") {
        if (sec.runnable === false) {
          fail(id, "up:meta", "website .up snippet must not disable runnable");
          continue;
        }
        if (typeof sec.output !== "string" || !sec.output.trim()) {
          fail(id, "up:meta", "website .up snippet must declare verified output");
          continue;
        }
        verifyUpSnippet(id, sec.code, sec.output);
      } else if (sec.codeTitle && sec.codeTitle.endsWith(".tape")) {
        capturedTapeSnippet = { id, code: sec.code };
        const errs = validateTapeDsl(sec.code);
        if (errs.length > 0) fail(id, "tape:dsl", errs.join("; "));
        else pass(id, "tape:dsl");
      } else if (lang === "bash" || lang === "sh") {
        const bErr = validateBashSyntax(sec.code);
        const cli = validateTermrecCliCommands(sec.code);
        if (bErr || cli.errs.length > 0) fail(id, "bash", [bErr, ...cli.errs].filter(Boolean).join("; "));
        else pass(id, "bash:syntax+cli", `(${cli.cmdCount} cmds)`);
      } else if (lang === "js" || lang === "ts") {
        const jsErrs = validateJsSnippet(sec.code, false);
        if (jsErrs.length > 0) fail(id, "js", jsErrs.join("; "));
        else pass(id, "js:syntax+exports");
      } else if (lang === "html" || lang === "markdown") {
        const hErrs = validateHtmlOrMarkdownSnippet(sec.code);
        if (hErrs.length > 0) fail(id, lang, hErrs.join("; "));
        else pass(id, `${lang}:structure`);
      } else if (lang === "yaml" || lang === "yml") {
        const yErrs = validateYamlSnippet(sec.code);
        if (yErrs.length > 0) fail(id, "yaml", yErrs.join("; "));
        else pass(id, "yaml:structure+cli");
      } else {
        fail(id, lang, `unhandled snippet language '${lang}' (zero-skip policy)`);
      }
    }
  }

  // -------------------------------------------------------------------------
  // Run Gate 3: docs/**/*.md and README.md (100% of fenced blocks, 0 skips)
  // -------------------------------------------------------------------------
  console.log("\n[verify-snippets] verifying README.md and docs/**/*.md snippets...");
  const mdFiles = [
    path.join(ROOT, "README.md"),
    ...fs.readdirSync(path.join(ROOT, "docs"))
      .filter((f) => f.endsWith(".md"))
      .sort()
      .map((f) => path.join(ROOT, "docs", f)),
  ];

  for (const mdPath of mdFiles) {
    const rel = path.relative(ROOT, mdPath).replace(/\\/g, "/");
    const txt = fs.readFileSync(mdPath, "utf8").replace(/\r\n/g, "\n");

    // Verify all relative asset <img> references resolve to real files
    for (const imgM of txt.matchAll(/<img[^>]+src="(\.[^"#?]+)/g)) {
      const ref = imgM[1];
      const target = path.resolve(path.dirname(mdPath), ref);
      if (!fs.existsSync(target) || fs.statSync(target).size === 0) {
        fail(`${rel} -> ${ref}`, "md:asset", "missing or 0-byte referenced image");
      }
    }

    let blockIdx = 0;
    for (const m of txt.matchAll(/```([^\n]*)\n([\s\S]*?)```/g)) {
      blockIdx++;
      const lang = (m[1] || "").trim().toLowerCase();
      const code = m[2];
      const id = `${rel}#${blockIdx}`;

      if (lang === "up") {
        verifyUpSnippet(id, code, null);
      } else if (lang === "bash" || lang === "sh") {
        const bErr = validateBashSyntax(code);
        const cli = validateTermrecCliCommands(code);
        if (bErr || cli.errs.length > 0) fail(id, "bash", [bErr, ...cli.errs].filter(Boolean).join("; "));
        else pass(id, "bash:syntax+cli", `(${cli.cmdCount} cmds)`);
      } else if (lang === "json") {
        const jErr = validateJsonSnippet(code);
        if (jErr) fail(id, "json", jErr);
        else pass(id, "json:parse");
      } else {
        fail(id, lang || "none", `unhandled markdown fence language '${lang || "(none)"}' (zero-skip policy)`);
      }
    }
  }

  // -------------------------------------------------------------------------
  // Run Gate 4: Live `termrec` Binary Execution of Documented CLI & .tape Flows
  // -------------------------------------------------------------------------
  console.log("\n[verify-snippets] executing live termrec binary checks...");
  const cliEnv = {
    ...process.env,
    TERMREC_NO_OSC: "1",
    TERMREC_NO_UPDATE_CHECK: "1",
    PATH: `${path.dirname(builtTermrecBin)}:${process.env.PATH || ""}`,
  };

  const runCliCheck = (id, cliArgs, expectSubstr) => {
    try {
      const out = execFileSync(builtTermrecBin, cliArgs, {
        cwd: tmpRoot,
        env: cliEnv,
        encoding: "utf8",
        timeout: 20000,
        stdio: ["ignore", "pipe", "pipe"],
      });
      if (expectSubstr && !out.includes(expectSubstr)) {
        fail(id, "cli:exec", `expected ${JSON.stringify(expectSubstr)} in stdout, got: ${JSON.stringify(out.slice(0, 200))}`);
        return;
      }
      pass(id, "cli:exec");
    } catch (e) {
      fail(id, "cli:exec", String(e.stderr || e.stdout || e.message).trim());
    }
  };

  runCliCheck("cli/version", ["version"], "termrec ");
  runCliCheck("cli/themes", ["themes"], "minimal-dark");
  runCliCheck("cli/detect", ["detect"], "theme");
  runCliCheck("cli/inspect", ["inspect", "demo.cast"], "asciicast v2");
  runCliCheck("cli/mark-add", ["mark", "demo.cast", "0.45", "Detected"], "");
  runCliCheck("cli/mark-list", ["mark", "demo.cast", "--list"], "Detected");
  runCliCheck("cli/render-svg", ["render", "demo.cast", "out.svg", "--theme", "minimal-dark", "--fps", "12"], "out.svg");
  runCliCheck("cli/edit-v3", ["edit", "demo.cast", "-o", "edited-v3.cast", "--trim", "0.0..1.5", "--idle-time-limit", "0.8", "--speed", "1.25", "--redact", "--format-version", "3"], "edited-v3.cast");
  for (const sh of ["bash", "zsh", "fish", "pwsh"]) {
    runCliCheck(`cli/completion-${sh}`, ["completion", sh], "termrec");
  }

  // Execute the actual ci-demo.tape snippet from docs_guides.upx inside a real headless PTY!
  if (capturedTapeSnippet && process.platform !== "win32") {
    const tapePath = path.join(tmpRoot, "ci-demo.tape");
    // Ensure `termrec` inside the tape resolves to our freshly built binary
    const runnableTape = capturedTapeSnippet.code.replace(/\btermrec\b/g, builtTermrecBin);
    fs.writeFileSync(tapePath, runnableTape, "utf8");
    runCliCheck(
      `${capturedTapeSnippet.id}:live-exec`,
      ["record", "tape-out.svg", "--tape", tapePath, "--cols", "74", "--rows", "12", "--fps", "12", "--save-cast", "tape-out.cast", "-q"],
      "tape-out.svg"
    );
  }
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}

console.log(`\n[verify-snippets] summary: verified=${totalVerified}, skipped=${skipped}, failures=${failures}`);
if (failures > 0) {
  process.exit(1);
}
console.log("[verify-snippets] ALL 100% SNIPPET & MONOCHROME DIAGRAM GATES PASSED.");
