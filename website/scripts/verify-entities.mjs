import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const websiteDir = path.resolve(__dirname, "..");

const ENTITY_RE = /&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]+);/g;
const DOUBLE_ESCAPED_RE = /&amp;(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]+);/g;
const XML_ESCAPE_ENTITIES = new Set(["&amp;", "&lt;", "&gt;", "&quot;", "&#x27;", "&#39;", "&apos;"]);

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

function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index; i++) {
    if (text.charCodeAt(i) === 10) line++;
  }
  return line;
}

/**
 * Check whether an HTML entity occurrence inside a bundled JS file is strictly
 * a runtime character-escaping implementation (e.g. `if (ch === "<") out += "&lt;"`).
 */
function isAllowedRuntimeHtmlEscaper(jsText, matchIndex, entity) {
  if (!XML_ESCAPE_ENTITIES.has(entity)) return false;
  const before = jsText.slice(Math.max(0, matchIndex - 1), matchIndex);
  const after = jsText.slice(matchIndex + entity.length, matchIndex + entity.length + 1);
  // Must be the entire quoted string literal, never embedded in larger UI copy like "&lt;img&gt;"
  if ((before !== '"' && before !== "'") || after !== before) return false;
  const ctx = jsText.slice(Math.max(0, matchIndex - 60), matchIndex + entity.length + 12);
  const escaperMap = {
    "&amp;": /===?\s*["']&["']/,
    "&lt;": /===?\s*["']<["']/,
    "&gt;": /===?\s*["']>["']/,
    "&quot;": /===?\s*['"]\\?"['"]/,
    "&#39;": /===?\s*["']\\?'["']/,
    "&#x27;": /===?\s*["']\\?'["']/,
    "&apos;": /===?\s*["']\\?'["']/,
  };
  return Boolean(escaperMap[entity] && escaperMap[entity].test(ctx));
}

export function verifyHtmlEntities(baseDir = websiteDir) {
  const errors = [];
  const srcDir = path.join(baseDir, "src");
  const ssrDir = path.join(baseDir, ".ssr");
  const distDir = path.join(baseDir, "dist");

  // 1. Source .upx audit: zero raw HTML entities in JSX or string literals
  const upxFiles = walkFiles(srcDir, (n) => n.endsWith(".upx"));
  for (const file of upxFiles) {
    const content = fs.readFileSync(file, "utf8");
    const rel = path.relative(baseDir, file);
    for (const m of content.matchAll(ENTITY_RE)) {
      const line = lineNumberAt(content, m.index);
      errors.push(`${rel}:${line} contains raw HTML entity "${m[0]}" in .upx source`);
    }
  }

  // 2. Emitted .ssr/*.js audit: zero literal HTML entities in compiled app code
  const ssrFiles = walkFiles(ssrDir, (n) => n.endsWith(".js"));
  for (const file of ssrFiles) {
    const content = fs.readFileSync(file, "utf8");
    const rel = path.relative(baseDir, file);
    for (const m of content.matchAll(ENTITY_RE)) {
      const line = lineNumberAt(content, m.index);
      errors.push(`${rel}:${line} contains literal HTML entity "${m[0]}" in emitted SSR JS`);
    }
  }

  // 3. Built dist/**/*.html audit: zero double-escaped, non-standard, or JSON-LD entities
  const htmlFiles = walkFiles(distDir, (n) => n.endsWith(".html"));
  if (htmlFiles.length === 0) {
    errors.push("No built .html files found in dist/ — run `npm run build` first");
  }
  for (const file of htmlFiles) {
    const content = fs.readFileSync(file, "utf8");
    const rel = path.relative(baseDir, file);

    for (const m of content.matchAll(DOUBLE_ESCAPED_RE)) {
      const line = lineNumberAt(content, m.index);
      errors.push(`${rel}:${line} contains double-escaped HTML entity "${m[0]}"`);
    }

    for (const m of content.matchAll(ENTITY_RE)) {
      if (!XML_ESCAPE_ENTITIES.has(m[0])) {
        const line = lineNumberAt(content, m.index);
        errors.push(`${rel}:${line} contains non-standard literal HTML entity "${m[0]}"`);
      }
    }

    for (const ld of content.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      for (const m of ld[1].matchAll(ENTITY_RE)) {
        errors.push(`${rel} contains literal HTML entity "${m[0]}" inside JSON-LD script`);
      }
    }
  }

  // 4. Built dist/**/*.js audit: zero double-escaped or literal UI HTML entities
  const jsFiles = walkFiles(distDir, (n) => n.endsWith(".js"));
  if (jsFiles.length === 0) {
    errors.push("No built .js bundles found in dist/ — run `npm run build` first");
  }
  for (const file of jsFiles) {
    const content = fs.readFileSync(file, "utf8");
    const rel = path.relative(baseDir, file);

    for (const m of content.matchAll(DOUBLE_ESCAPED_RE)) {
      errors.push(`${rel} contains double-escaped HTML entity "${m[0]}"`);
    }

    for (const m of content.matchAll(ENTITY_RE)) {
      if (!isAllowedRuntimeHtmlEscaper(content, m.index, m[0])) {
        const snippet = content
          .slice(Math.max(0, m.index - 24), Math.min(content.length, m.index + m[0].length + 24))
          .replace(/\s+/g, " ");
        errors.push(`${rel} contains literal HTML entity "${m[0]}" in JS bundle (...${snippet}...)`);
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    counts: {
      upx: upxFiles.length,
      ssrJs: ssrFiles.length,
      html: htmlFiles.length,
      distJs: jsFiles.length,
    },
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const res = verifyHtmlEntities(websiteDir);
  if (!res.ok) {
    for (const err of res.errors) {
      console.error(`[verify-entities] FAIL: ${err}`);
    }
    console.error(`[verify-entities] FAILED with ${res.errors.length} error(s).`);
    process.exit(1);
  }
  console.log(
    `[verify-entities] OK: 0 literal/double-escaped HTML entities (${res.counts.upx} .upx, ${res.counts.ssrJs} .ssr js, ${res.counts.html} html, ${res.counts.distJs} dist js)`
  );
}
