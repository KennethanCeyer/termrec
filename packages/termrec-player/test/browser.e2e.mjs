// Headless Chromium CDP E2E test suite for @kennethanceyer/termrec-player (zero external npm deps)
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(here, "..");
const umdPath = path.join(pkgRoot, "dist", "index.umd.js");

function findChromiumBin() {
  const candidates = [
    process.env.CHROMIUM_BIN,
    process.env.CHROME_BIN,
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
  ].filter(Boolean);

  const pwCache = path.join(os.homedir(), ".cache", "ms-playwright");
  if (fs.existsSync(pwCache)) {
    for (const entry of fs.readdirSync(pwCache)) {
      if (entry.startsWith("chromium-")) {
        candidates.push(path.join(pwCache, entry, "chrome-linux64", "chrome"));
        candidates.push(path.join(pwCache, entry, "chrome-linux", "chrome"));
      } else if (entry.startsWith("chromium_headless_shell-")) {
        candidates.push(path.join(pwCache, entry, "chrome-headless-shell-linux64", "chrome-headless-shell"));
      }
    }
  }
  for (const c of candidates) {
    try {
      fs.accessSync(c, fs.constants.X_OK);
      return c;
    } catch {}
  }
  return null;
}

class CdpClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evalJs(expression) {
    const res = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(
        `Browser JS error: ${res.exceptionDetails.exception?.description || res.exceptionDetails.text}`
      );
    }
    return res.result?.value;
  }

  close() {
    try { this.ws?.close(); } catch {}
  }
}

async function waitForDebuggerUrl(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        const targets = await res.json();
        const page = targets.find((t) => t.type === "page" && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("Timed out waiting for Chromium CDP endpoint");
}

function createHarnessHtml() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>termrec-player Chromium E2E</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 16px; background: #09090b; color: #fff; font-family: sans-serif; }
    .wrap { max-width: 100%; }
    .spacer { height: 2600px; }
  </style>
</head>
<body>
  <div class="wrap">
    <div id="player-dom"></div>
    <div style="height:24px"></div>
    <div id="player-canvas"></div>
    <div class="spacer"></div>
  </div>
  <script src="/index.umd.js"></script>
  <script>
    window.__copied = [];
    window.__errors = [];
    window.addEventListener("error", (e) => window.__errors.push(String(e.message || e)));
    window.addEventListener("unhandledrejection", (e) => window.__errors.push(String(e.reason || e)));
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (txt) => { window.__copied.push(String(txt)); } },
    });

    window.__v3Cast = [
      "# asciicast v3 browser E2E fixture",
      JSON.stringify({
        version: 3,
        term: { cols: 80, rows: 12, theme: { name: "minimal-dark", bg: "#000000", fg: "#ffffff" } },
        title: "termrec browser e2e demo --long-command-title-for-ellipsis-verification",
      }),
      JSON.stringify([0.0, "m", "Init"]),
      JSON.stringify([0.05, "o", "\\u001b[1;32m$ termrec record demo.svg\\u001b[0m\\r\\n"]),
      JSON.stringify([1.95, "m", "Build"]),
      JSON.stringify([0.1, "o", "\\u001b[38;2;96;165;250mSELECT_ME_TOKEN\\u001b[0m 한글/CJK OK\\r\\n"]),
      JSON.stringify([3.9, "m", "Finish"]),
      JSON.stringify([0.2, "o", "\\u001b[32mALL_DONE_OK\\u001b[0m\\r\\n"]),
      JSON.stringify([3.8, "o", "tail-frame\\r\\n"]),
    ].join("\\n");

    window.__domHandle = window.TermrecPlayer.mount(document.getElementById("player-dom"), window.__v3Cast, {
      theme: "minimal-dark",
      autoplay: false,
      autoPause: true,
      autoScale: true,
    });

    window.__canvasHandle = window.TermrecPlayer.mount(document.getElementById("player-canvas"), window.__v3Cast, {
      theme: "tokyo-night",
      renderer: "canvas",
      autoplay: false,
      autoPause: false,
      autoScale: true,
    });
    window.__canvasHandle.seek(6.5);
  </script>
</body>
</html>`;
}

async function run() {
  const bin = findChromiumBin();
  if (!bin) {
    console.log("[browser.e2e] Chromium binary not found; skipping browser E2E.");
    process.exit(0);
  }
  assert.ok(fs.existsSync(umdPath), "dist/index.umd.js must be built before running browser E2E");

  const umdBytes = fs.readFileSync(umdPath, "utf8");
  const html = createHarnessHtml();
  const server = http.createServer((req, res) => {
    if (req.url === "/index.umd.js") {
      res.writeHead(200, { "content-type": "application/javascript; charset=utf-8" });
      res.end(umdBytes);
      return;
    }
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(html);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const httpPort = server.address().port;

  const debugPort = 19222 + Math.floor(Math.random() * 10000);
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "termrec-cdp-"));
  const chrome = spawn(
    bin,
    [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userDataDir}`,
      `http://127.0.0.1:${httpPort}/`,
    ],
    { stdio: "ignore" }
  );

  let cdp = null;
  let assertions = 0;
  const check = (cond, msg) => {
    assertions += 1;
    assert.ok(cond, msg);
  };

  try {
    const wsUrl = await waitForDebuggerUrl(debugPort);
    cdp = new CdpClient(wsUrl);
    await cdp.connect();
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 1440, height: 900, deviceScaleFactor: 2, mobile: false,
    });
    await cdp.send("Page.navigate", { url: `http://127.0.0.1:${httpPort}/` });
    await new Promise((r) => setTimeout(r, 600));

    // 1. Verify mount, asciicast v3 parsing, markers, and zero errors
    const init = await cdp.evalJs(`(() => {
      const h = window.__domHandle;
      return {
        errors: window.__errors.slice(),
        state: h.getState(),
        pills: document.querySelectorAll("#player-dom .trp-marker-pill").length,
        dots: document.querySelectorAll("#player-dom .trp-marker-dot").length,
      };
    })()`);
    check(init.errors.length === 0, `Unexpected browser errors: ${init.errors.join("; ")}`);
    check(init.state.duration === 10, `Expected v3 duration 10, got ${init.state.duration}`);
    check(init.state.markers.length === 3, `Expected 3 markers, got ${init.state.markers.length}`);
    check(init.pills === 3 && init.dots === 3, "Expected 3 marker pills and 3 timeline dots");

    // 2. Play / Pause + real requestAnimationFrame progression
    const afterPlay = await cdp.evalJs(`(async () => {
      const root = document.querySelector("#player-dom .trp-root");
      root.focus();
      root.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true }));
      const playing0 = window.__domHandle.getState().playing;
      await new Promise((r) => setTimeout(r, 220));
      const t1 = window.__domHandle.getState().time;
      root.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true }));
      const playing1 = window.__domHandle.getState().playing;
      return { playing0, t1, playing1 };
    })()`);
    check(afterPlay.playing0 === true, "Space must start playback");
    check(afterPlay.t1 > 0.05, `Expected RAF to advance playback time, got ${afterPlay.t1}`);
    check(afterPlay.playing1 === false, "Second Space must pause playback");

    // 3. Keyboard seek (ArrowRight/ArrowLeft/0-9) and chapter marker clicks/jumps (M, [, ])
    const nav = await cdp.evalJs(`(() => {
      const root = document.querySelector("#player-dom .trp-root");
      const h = window.__domHandle;
      root.dispatchEvent(new KeyboardEvent("keydown", { key: "5", bubbles: true, cancelable: true }));
      const t5 = h.getState().time;
      root.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
      const t10 = h.getState().time;
      root.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, cancelable: true }));
      const tBack5 = h.getState().time;
      root.dispatchEvent(new KeyboardEvent("keydown", { key: "0", bubbles: true, cancelable: true }));
      const t0 = h.getState().time;
      // Click marker pill #2 ("Build" at 2.0s)
      const pills = document.querySelectorAll("#player-dom .trp-marker-pill");
      pills[1].click();
      const mkBuild = h.getState().time;
      const buildActive = pills[1].classList.contains("is-active");
      // Press M to jump to next marker ("Finish" at 6.0s)
      root.dispatchEvent(new KeyboardEvent("keydown", { key: "m", bubbles: true, cancelable: true }));
      const mkFinish = h.getState().time;
      const finishActive = pills[2].classList.contains("is-active");
      return { t5, t10, tBack5, t0, mkBuild, buildActive, mkFinish, finishActive };
    })()`);
    check(nav.t5 === 5, `Key '5' expected 5s, got ${nav.t5}`);
    check(nav.t10 === 10, `ArrowRight expected 10s, got ${nav.t10}`);
    check(nav.tBack5 === 5, `ArrowLeft expected 5s, got ${nav.tBack5}`);
    check(nav.t0 === 0, `Key '0' expected 0s, got ${nav.t0}`);
    check(nav.mkBuild === 2 && nav.buildActive, `Marker pill click failed: ${JSON.stringify(nav)}`);
    check(nav.mkFinish === 6 && nav.finishActive, `Key 'm' marker jump failed: ${JSON.stringify(nav)}`);

    // 4. Text drag-selection & Copy vs full screen Copy
    const copyRes = await cdp.evalJs(`(async () => {
      const h = window.__domHandle;
      h.seek(6.5);
      const screen = document.querySelector("#player-dom .trp-screen");
      const userSelect = getComputedStyle(screen).userSelect;
      window.__copied.length = 0;
      // Full copy when no selection
      window.getSelection().removeAllRanges();
      await h.copySelectionOrAll();
      const fullCopied = window.__copied[0] || "";

      // Programmatic drag-selection inside .trp-screen covering SELECT_ME_TOKEN
      const walker = document.createTreeWalker(screen, NodeFilter.SHOW_TEXT);
      let targetNode = null;
      let node;
      while ((node = walker.nextNode())) {
        if (node.nodeValue && node.nodeValue.includes("SELECT_ME_TOKEN")) {
          targetNode = node;
          break;
        }
      }
      let selCopied = "";
      if (targetNode) {
        const idx = targetNode.nodeValue.indexOf("SELECT_ME_TOKEN");
        const range = document.createRange();
        range.setStart(targetNode, idx);
        range.setEnd(targetNode, idx + "SELECT_ME_TOKEN".length);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        await h.copySelectionOrAll();
        selCopied = window.__copied[1] || "";
        sel.removeAllRanges();
      }
      return { userSelect, fullCopied, selCopied };
    })()`);
    check(copyRes.userSelect === "text", `Expected user-select: text, got ${copyRes.userSelect}`);
    check(copyRes.fullCopied.includes("ALL_DONE_OK") && copyRes.fullCopied.includes("SELECT_ME_TOKEN"), "Full copy missing screen lines");
    check(copyRes.selCopied === "SELECT_ME_TOKEN", `Expected selected text copy 'SELECT_ME_TOKEN', got ${JSON.stringify(copyRes.selCopied)}`);

    // 5. Speed 0.5x~4x cycling & Fullscreen toggle (F + Escape)
    const speedFs = await cdp.evalJs(`(() => {
      const root = document.querySelector("#player-dom .trp-root");
      const h = window.__domHandle;
      const speeds = [h.getState().speed];
      for (let i = 0; i < 6; i += 1) {
        root.dispatchEvent(new KeyboardEvent("keydown", { key: "s", bubbles: true, cancelable: true }));
        speeds.push(h.getState().speed);
      }
      root.dispatchEvent(new KeyboardEvent("keydown", { key: "f", bubbles: true, cancelable: true }));
      const fsOn = h.isFullscreen();
      root.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
      const fsOff = h.isFullscreen();
      return { speeds, fsOn, fsOff };
    })()`);
    check(JSON.stringify(speedFs.speeds) === JSON.stringify([1, 1.5, 2, 3, 4, 0.5, 1]), `Unexpected speed cycle: ${speedFs.speeds}`);
    check(speedFs.fsOn === true && speedFs.fsOff === false, `Fullscreen toggle failed: ${JSON.stringify(speedFs)}`);

    // 6. IntersectionObserver viewport auto-pause & auto-resume in real Chromium
    const ioRes = await cdp.evalJs(`(async () => {
      const h = window.__domHandle;
      h.seek(0);
      h.play();
      const before = h.getState().playing;
      window.scrollTo(0, 2600);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 250))));
      const offRect = document.querySelector("#player-dom .trp-root").getBoundingClientRect();
      const offState = { playing: h.getState().playing, pausedByViewport: h.isPausedByViewport(), scrollY: window.scrollY, bottom: offRect.bottom, fs: h.isFullscreen() };
      window.scrollTo(0, 0);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 250))));
      const backState = { playing: h.getState().playing, pausedByViewport: h.isPausedByViewport(), scrollY: window.scrollY };
      h.pause();
      return { before, offState, backState };
    })()`);
    check(ioRes.before === true, "Player should be playing before scroll");
    check(ioRes.offState.playing === false && ioRes.offState.pausedByViewport === true, `Expected offscreen auto-pause, got ${JSON.stringify(ioRes.offState)}`);
    check(ioRes.backState.playing === true && ioRes.backState.pausedByViewport === false, `Expected onscreen auto-resume, got ${JSON.stringify(ioRes.backState)}`);

    // 7. Canvas renderer mode produces real non-blank multi-color pixels + selectable overlay
    const canvasRes = await cdp.evalJs(`(() => {
      const c = document.querySelector("#player-canvas canvas.trp-canvas");
      const overlay = document.querySelector("#player-canvas .trp-screen.is-canvas-overlay");
      if (!c || !overlay) return { ok: false };
      const ctx = c.getContext("2d");
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      const colors = new Set();
      for (let i = 0; i < data.length; i += 16) {
        colors.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
        if (colors.size >= 8) break;
      }
      return { ok: true, w: c.width, h: c.height, colorCount: colors.size, overlayText: overlay.textContent.includes("SELECT_ME_TOKEN") };
    })()`);
    check(canvasRes.ok && canvasRes.w > 100 && canvasRes.h > 50, `Canvas invalid: ${JSON.stringify(canvasRes)}`);
    check(canvasRes.colorCount >= 3, `Expected non-blank multi-color canvas, got ${canvasRes.colorCount} colors`);
    check(canvasRes.overlayText, "Canvas overlay missing selectable text");

    // 8. Responsive layout audit across 320px, 375px, 1440px, and 3840px (4K): 0px overflow & 0px control clipping
    const fontByWidth = {};
    for (const vp of [
      { w: 320, h: 568, mobile: true },
      { w: 375, h: 812, mobile: true },
      { w: 1440, h: 900, mobile: false },
      { w: 3840, h: 2160, mobile: false },
    ]) {
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: vp.w, height: vp.h, deviceScaleFactor: 2, mobile: vp.mobile,
      });
      await new Promise((r) => setTimeout(r, 150));
      const m = await cdp.evalJs(`(() => {
        const root = document.querySelector("#player-dom .trp-root");
        const screen = document.querySelector("#player-dom .trp-screen");
        const btns = Array.from(document.querySelectorAll("#player-dom .trp-controls .trp-btn"));
        const rr = root.getBoundingClientRect();
        const clippedBtns = btns.filter((b) => {
          const br = b.getBoundingClientRect();
          return br.right > rr.right + 1 || br.left < rr.left - 1;
        }).length;
        return {
          pageOverflow: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
          rootOverflow: Math.max(0, root.scrollWidth - root.clientWidth),
          clippedBtns,
          fontSize: parseFloat(getComputedStyle(screen).fontSize),
          errors: window.__errors.slice(),
        };
      })()`);
      fontByWidth[vp.w] = m.fontSize;
      check(m.pageOverflow === 0, `Viewport ${vp.w}px page overflow: ${m.pageOverflow}px`);
      check(m.rootOverflow === 0, `Viewport ${vp.w}px player root overflow: ${m.rootOverflow}px`);
      check(m.clippedBtns === 0, `Viewport ${vp.w}px clipped control buttons: ${m.clippedBtns}`);
      check(m.errors.length === 0, `Viewport ${vp.w}px JS errors: ${JSON.stringify(m.errors)}`);
    }
    check(fontByWidth[320] < fontByWidth[1440], `Expected responsive shrink at 320px (${fontByWidth[320]}) vs 1440px (${fontByWidth[1440]})`);
    check(fontByWidth[3840] >= fontByWidth[1440], `Expected sharp 4K font scaling (${fontByWidth[3840]} >= ${fontByWidth[1440]})`);

    console.log(`[browser.e2e] PASS: ${assertions} Chromium E2E assertions passed across 320px/375px/1440px/4K (fonts: ${JSON.stringify(fontByWidth)})`);
  } finally {
    cdp?.close();
    chrome.kill("SIGKILL");
    server.close();
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error("[browser.e2e] FAIL:", err);
  process.exit(1);
});
