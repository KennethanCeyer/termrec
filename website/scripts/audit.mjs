import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseCast, createCastPlayerEngine } from "@kennethanceyer/termrec-player";
import { verifyHtmlEntities } from "./verify-entities.mjs";

const websiteDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoDir = path.resolve(websiteDir, "..");
const distDir = path.join(websiteDir, "dist");
const ssrDir = path.join(websiteDir, ".ssr");

const errors = [];

function fail(msg) {
  errors.push(msg);
  console.error(`[audit] FAIL: ${msg}`);
}

function pass(msg) {
  console.log(`[audit] OK: ${msg}`);
}

function walkFiles(dir, extFilter) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, extFilter));
    } else if (!extFilter || extFilter(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function findUpBinary() {
  const candidates = [
    process.env.UP_BIN,
    path.join(os.homedir(), ".local/share/up/versions/0.5.16/bin/up"),
    path.join(os.homedir(), ".local/bin/up"),
  ].filter(Boolean);
  for (const c of candidates) {
    try {
      fs.accessSync(c, fs.constants.X_OK);
      return c;
    } catch {}
  }
  try {
    const resolved = execFileSync("which", ["up"], { encoding: "utf8" }).trim();
    if (resolved) return resolved;
  } catch {}
  return null;
}

// 1. Check built CSS for unresolved @import directives or broken local url()
function auditCss() {
  const cssFiles = walkFiles(distDir, (n) => n.endsWith(".css"));
  if (cssFiles.length === 0) {
    fail("No built .css files found in website/dist/");
    return;
  }
  for (const file of cssFiles) {
    const css = fs.readFileSync(file, "utf8");
    const rel = path.relative(websiteDir, file);
    const imports = css.match(/@import\s+[^;]+;/gi) || [];
    if (imports.length > 0) {
      fail(`${rel} contains unresolved @import directive(s): ${imports.join(", ")}`);
    }
    const urlMatches = [...css.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi)];
    for (const m of urlMatches) {
      const target = m[2].trim();
      if (/^(data:|https?:|#|\/\/)/i.test(target)) continue;
      const resolved = target.startsWith("/")
        ? path.join(distDir, target.slice(1))
        : path.resolve(path.dirname(file), target);
      if (!fs.existsSync(resolved)) {
        fail(`${rel} references missing CSS asset: ${target}`);
      }
    }
  }
  pass(`CSS audit passed (${cssFiles.length} stylesheet(s), 0 unresolved @import/url)`);
}

// 2. Check pre-rendered HTML files for broken local assets, SEO tags, and leaked internal text
function auditHtml() {
  const htmlFiles = walkFiles(distDir, (n) => n.endsWith(".html"));
  if (htmlFiles.length === 0) {
    fail("No built .html files found in website/dist/");
    return;
  }
  const leakedPatterns = [
    /\bhost_actions_record\b/i,
    /\bMandatory Git Delivery Gate\b/i,
    /\bRequired Deliverables\b/i,
    /\bKnown audit findings\b/i,
  ];
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, "utf8");
    const rel = path.relative(websiteDir, file);
    if (!/<title>[^<]+<\/title>/.test(html)) {
      fail(`${rel} missing non-empty <title>`);
    }
    if (!/<meta property="og:image" content="https:\/\/termrec\.uplang\.dev\/og-image\.png"/.test(html)) {
      fail(`${rel} missing canonical og:image meta tag`);
    }
    // Check local href/src asset links (excluding SPA routes which map to <route>/index.html)
    const assetRefs = [...html.matchAll(/\b(?:src|href)="(\/[^"#?]+)"/g)];
    for (const m of assetRefs) {
      const ref = m[1];
      if (ref === "/") continue;
      const asFile = path.join(distDir, ref.slice(1));
      const asRoute = path.join(distDir, ref.slice(1), "index.html");
      if (!fs.existsSync(asFile) && !fs.existsSync(asRoute)) {
        fail(`${rel} references missing local path: ${ref}`);
      }
    }
    for (const pat of leakedPatterns) {
      if (pat.test(html)) {
        fail(`${rel} contains leaked internal text matching ${pat}`);
      }
    }
  }
  pass(`HTML audit passed (${htmlFiles.length} pre-rendered route(s))`);
}

// 3. Validate all .cast fixtures via @kennethanceyer/termrec-player
async function auditCastFixtures() {
  const castsJs = path.join(ssrDir, "data", "casts.js");
  if (!fs.existsSync(castsJs)) {
    fail("Missing .ssr/data/casts.js — run `npm run build` first");
    return;
  }
  const mod = await import(pathToFileURL(castsJs).href);
  const keys = Object.keys(mod).filter((k) => k.endsWith("_CAST"));
  if (keys.length === 0) {
    fail("No *_CAST exports found in .ssr/data/casts.js");
    return;
  }
  for (const key of keys) {
    const raw = mod[key];
    try {
      const rec = parseCast(raw);
      if (!rec || !rec.events || rec.events.length === 0) {
        fail(`Cast fixture ${key} parsed with 0 events`);
        continue;
      }
      const engine = createCastPlayerEngine(rec);
      engine.play();
      const frame = engine.step(rec.duration + 1);
      if (!frame || typeof frame.text !== "string" || frame.text.trim() === "") {
        fail(`Cast fixture ${key} produced empty frame text`);
      }
      if (!frame.html || frame.html.trim() === "") {
        fail(`Cast fixture ${key} produced empty frame HTML`);
      }
    } catch (err) {
      fail(`Cast fixture ${key} failed playback: ${err.message}`);
    }
  }
  pass(`Cast fixtures audit passed (${keys.length} fixture(s) verified via termrec-player)`);
}

// 4. Validate all Native up snippets in HomePage.upx and docs.upx (static + browser VM + live `up` execution)
async function auditUpSnippets() {
  const runnerMod = await import(pathToFileURL(path.join(ssrDir, "lib", "upRunner.js")).href);
  const { runUpInBrowser, DEMO_CAST_FIXTURE } = runnerMod;
  const snippets = [];

  const homeSrc = fs.readFileSync(path.join(websiteDir, "src/pages/HomePage.upx"), "utf8");
  const embedTabsMatch = homeSrc.match(/const\s+EMBED_TABS\s*=\s*(\[[\s\S]*?\n\])/);
  if (embedTabsMatch) {
    const embedTabs = Function(`"use strict"; return ${embedTabsMatch[1]};`)();
    for (const tab of embedTabs) {
      if (tab.lang === "up") {
        snippets.push({
          name: `HomePage Native up (${tab.id})`,
          code: tab.code,
          output: typeof tab.output === "string" ? tab.output.trim() : "",
          runnable: !!tab.runnable,
        });
      }
    }
  } else {
    fail("Could not locate EMBED_TABS Native up snippet in HomePage.upx");
  }

  const docsJs = path.join(ssrDir, "data", "docs.js");
  if (fs.existsSync(docsJs)) {
    const docsMod = await import(pathToFileURL(docsJs).href);
    for (const ch of docsMod.DOC_CHAPTERS || []) {
      for (const sec of ch.sections || []) {
        if (sec.codeLang === "up" && sec.code) {
          snippets.push({
            name: `docs/${ch.slug}#${sec.id}`,
            code: sec.code,
            output: typeof sec.output === "string" ? sec.output.trim() : "",
            runnable: sec.runnable !== false,
          });
        }
      }
    }
  }

  for (const s of snippets) {
    if (/\bimport\s+fs\b/.test(s.code) || /\bfs\.read\b/.test(s.code)) {
      fail(`Snippet "${s.name}" uses invalid stdlib module 'fs' instead of 'file'`);
    }
    if (/parseCast\([^)]*,/.test(s.code)) {
      fail(`Snippet "${s.name}" calls parseCast() with >1 argument (expected parseCast(text: str))`);
    }
    if (!s.runnable) {
      fail(`Snippet "${s.name}" must be runnable in CodeBlock`);
    }
    if (!s.output) {
      fail(`Snippet "${s.name}" missing verified compiler output`);
    }
    const webRes = runUpInBrowser(s.code);
    if (!webRes.ok) {
      fail(`Snippet "${s.name}" failed browser upx VM execution: ${webRes.error}`);
    } else if (s.output && webRes.output.trim() !== s.output) {
      fail(
        `Snippet "${s.name}" browser output mismatch: got ${JSON.stringify(webRes.output.trim())}, documented ${JSON.stringify(s.output)}`
      );
    }
  }

  const upBin = findUpBinary();
  if (!upBin) {
    if (process.env.UP_REQUIRED === "1") {
      fail("UP_REQUIRED=1 is set but 'up' compiler binary was not found");
      return;
    }
    pass(`Native up snippets verified via browser upx VM (${snippets.length} snippet(s); 'up' compiler not in PATH)`);
    return;
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "termrec-snippet-audit-"));
  try {
    for (const f of fs.readdirSync(path.join(repoDir, "src"))) {
      if (f.endsWith(".up") && f !== "main.up") {
        fs.copyFileSync(path.join(repoDir, "src", f), path.join(tmpDir, f));
      }
    }
    fs.writeFileSync(path.join(tmpDir, "demo.cast"), DEMO_CAST_FIXTURE, "utf8");

    for (let i = 0; i < snippets.length; i++) {
      const s = snippets[i];
      const entryFile = path.join(tmpDir, `snippet_${i}.up`);
      fs.writeFileSync(entryFile, s.code + "\n", "utf8");
      try {
        const out = execFileSync(upBin, ["run", entryFile], {
          cwd: tmpDir,
          encoding: "utf8",
          timeout: 30000,
        }).trim();
        if (s.output && out !== s.output) {
          fail(
            `Snippet "${s.name}" native 'up run' output mismatch: got ${JSON.stringify(out)}, documented ${JSON.stringify(s.output)}`
          );
        }
      } catch (err) {
        fail(`Snippet "${s.name}" failed 'up run': ${err.stderr || err.message}`);
      }
    }
    pass(`Native up snippets verified across browser VM + native compiler (${snippets.length} snippet(s) via ${upBin})`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

// 4b. Verify monochrome SVG feature/docs diagrams (zero neon cyan/green)
function auditMonochromeSvgs() {
  const forbidden = /#(22d3ee|0891b2|22c55e|16a34a)/i;
  const svgFiles = [
    ...walkFiles(path.join(repoDir, "docs", "assets"), (n) => n.endsWith(".svg")),
    ...walkFiles(path.join(websiteDir, "public"), (n) => n.endsWith(".svg")),
  ];
  let checked = 0;
  for (const file of svgFiles) {
    checked++;
    const raw = fs.readFileSync(file, "utf8");
    const m = raw.match(forbidden);
    if (m) {
      fail(`${path.relative(repoDir, file)} contains forbidden neon color ${m[0]}`);
    }
  }
  pass(`Monochrome SVG palette audit passed (${checked} SVG asset(s), 0 neon cyan/green)`);
}

// 5. Verify all termrec CLI flags referenced in docs.upx & PlaygroundPage.upx exist in src/cli.up
async function auditCliFlags() {
  const supportedFlags = new Set();
  for (const name of fs.readdirSync(path.join(repoDir, "src"))) {
    if (!name.endsWith(".up")) continue;
    if (!name.startsWith("cli") && name !== "updater.up") continue;
    const srcText = fs.readFileSync(path.join(repoDir, "src", name), "utf8");
    for (const m of srcText.matchAll(/==\s*"(--?[a-z0-9-]+)"/gi)) {
      supportedFlags.add(m[1]);
    }
  }
  // Known global color flags
  supportedFlags.add("--no-color");
  supportedFlags.add("--color");

  const docsJs = path.join(ssrDir, "data", "docs.js");
  const docsMod = await import(pathToFileURL(docsJs).href);
  let checkedCmds = 0;
  for (const ch of docsMod.DOC_CHAPTERS || []) {
    for (const sec of ch.sections || []) {
      if (sec.codeLang !== "bash" || !sec.code) continue;
      // Join line continuations
      const joined = sec.code.replace(/\\\n\s*/g, " ");
      for (const line of joined.split("\n")) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const cmdMatch = trimmed.match(/\btermrec\s+(?:record|rec|render|edit|mark|detect|themes|inspect|completion|upgrade|help|version)\b(.*)$/);
        if (!cmdMatch) continue;
        checkedCmds++;
        const rest = cmdMatch[1];
        // Strip quoted strings and stop at shell pipeline/redirect/chain operators before scanning flags
        const unquoted = rest.replace(/"[^"]*"|'[^']*'/g, " ").split(/\s*(?:\|\|?|&&|;|>>?)\s*/)[0];
        for (const fm of unquoted.matchAll(/(?:^|\s)(--?[a-z][a-z0-9-]*)/g)) {
          const flag = fm[1];
          if (!supportedFlags.has(flag)) {
            fail(`docs/${ch.slug}#${sec.id} uses unsupported termrec CLI flag: ${flag}`);
          }
        }
      }
    }
  }
  pass(`CLI flag parity audit passed (${checkedCmds} doc command(s) verified against src/cli.up)`);
}

// 6. Verify Docs v2 structure, related-doc graph, live cast keys, and zero 404 media assets
async function auditDocsAssetsAndGraph() {
  const docsJs = path.join(ssrDir, "data", "docs.js");
  const castsJs = path.join(ssrDir, "data", "casts.js");
  const docsMod = await import(pathToFileURL(docsJs).href);
  const castsMod = await import(pathToFileURL(castsJs).href);
  const chapters = docsMod.DOC_CHAPTERS || [];
  if (chapters.length < 14) {
    fail(`Expected >=14 doc chapters for Docs v2, found ${chapters.length}`);
    return;
  }
  const slugSet = new Set(chapters.map((c) => c.slug));
  let mediaAssetsChecked = 0;
  let liveCastEmbeds = 0;
  let cliOutputsCount = 0;

  const checkDistAsset = (ctx, ref) => {
    if (!ref || !ref.startsWith("/")) return;
    mediaAssetsChecked++;
    const full = path.join(distDir, ref.slice(1));
    if (!fs.existsSync(full)) {
      fail(`${ctx} references missing doc asset in dist/: ${ref}`);
    } else if (fs.statSync(full).size === 0) {
      fail(`${ctx} references empty 0-byte doc asset: ${ref}`);
    }
  };

  for (const ch of chapters) {
    if (!Array.isArray(ch.related) || ch.related.length < 2) {
      fail(`docs/${ch.slug} must declare >=2 related docs`);
    } else {
      for (const rel of ch.related) {
        if (!slugSet.has(rel)) {
          fail(`docs/${ch.slug} related slug does not exist: ${rel}`);
        }
      }
    }
    for (const sec of ch.sections || []) {
      const ctx = `docs/${ch.slug}#${sec.id}`;
      if (sec.output) cliOutputsCount++;
      if (!sec.media) continue;
      const m = sec.media;
      checkDistAsset(ctx, m.src);
      checkDistAsset(ctx, m.darkSrc);
      checkDistAsset(ctx, m.lightSrc);
      checkDistAsset(ctx, m.downloadSrc);
      if (Array.isArray(m.items)) {
        for (const it of m.items) {
          checkDistAsset(ctx, it.src);
        }
      }
      if (m.kind === "cast-player") {
        liveCastEmbeds++;
        if (!castsMod[m.castKey]) {
          fail(`${ctx} references unknown castKey: ${m.castKey}`);
        }
      }
    }
  }
  if (mediaAssetsChecked === 0) {
    fail("Zero real termrec media assets found in DOC_CHAPTERS");
  }
  if (liveCastEmbeds === 0) {
    fail("Zero live inline TermrecCastPlayer embeds found in DOC_CHAPTERS");
  }
  pass(
    `Docs v2 audit passed (${chapters.length} chapters, ${mediaAssetsChecked} media asset refs 0 404s, ${liveCastEmbeds} live cast embeds, ${cliOutputsCount} real CLI outputs)`
  );
}

async function main() {
  if (!fs.existsSync(distDir)) {
    fail("website/dist/ does not exist — run `npm run build` first");
  } else {
    auditCss();
    auditHtml();
    const ent = verifyHtmlEntities(websiteDir);
    if (!ent.ok) {
      for (const e of ent.errors) fail(`HTML entity guard: ${e}`);
    } else {
      pass(
        `HTML entity guard passed (${ent.counts.upx} .upx, ${ent.counts.ssrJs} .ssr js, ${ent.counts.html} html, ${ent.counts.distJs} dist js)`
      );
    }
    await auditCastFixtures();
    await auditUpSnippets();
    auditMonochromeSvgs();
    await auditCliFlags();
    await auditDocsAssetsAndGraph();
  }

  if (errors.length > 0) {
    console.error(`\n[audit] FAILED with ${errors.length} error(s).`);
    process.exit(1);
  }
  console.log("\n[audit] ALL CHECKS PASSED (0 errors).");
}

main().catch((err) => {
  console.error("[audit] fatal:", err);
  process.exit(1);
});
