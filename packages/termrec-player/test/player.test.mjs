import test from "node:test";
import assert from "node:assert/strict";
import {
  BUILTIN_THEMES,
  resolveTheme,
  parseCast,
  castDuration,
  castFrameAt,
  renderAnsiToHtml,
  createTerminalEmulator,
  createCastPlayerEngine,
  createTermrecStyles,
  mountTermrecPlayer,
  TermrecPlayer,
} from "../src/index.mjs";

test("parseCast parses asciicast v2 header, theme, font, and o/i/r events", () => {
  const raw = [
    JSON.stringify({
      version: 2,
      width: 90,
      height: 28,
      timestamp: 1735689600,
      title: "deploy-demo",
      theme: {
        name: "minimal-light",
        bg: "#ffffff",
        fg: "#101216",
        fontFamily: "Roboto Mono, monospace",
        fontSize: 15,
      },
      font: { family: "Roboto Mono", size: 16 },
    }),
    JSON.stringify([0.1, "o", "$ echo ok\r\n"]),
    "",
    "malformed line that should be skipped",
    JSON.stringify([0.25, "i", "echo ok\n"]),
    JSON.stringify([0.4, "r", "100x32"]),
    JSON.stringify([0.8, "o", "ok\r\n"]),
  ].join("\n");

  const rec = parseCast(raw);
  assert.equal(rec.header.version, 2);
  assert.equal(rec.cols, 90);
  assert.equal(rec.rows, 28);
  assert.equal(rec.header.timestamp, 1735689600);
  assert.equal(rec.header.title, "deploy-demo");
  assert.equal(rec.header.font.family, "Roboto Mono");
  assert.equal(rec.header.font.size, 16);
  assert.equal(rec.header.theme.mode, "light");
  assert.equal(rec.events.length, 4);
  assert.deepEqual(
    rec.events.map((e) => e.code),
    ["o", "i", "r", "o"]
  );
  assert.equal(castDuration(rec), 0.8);
});

test("parseCast rejects empty input, invalid JSON, and unsupported versions", () => {
  assert.throws(() => parseCast(""), /missing header/i);
  assert.throws(() => parseCast("{not-json"), /Invalid asciicast header/i);
  assert.throws(() => parseCast('{"version":1,"width":80,"height":24}\n'), /Unsupported asciicast version/i);
});

test("parseCast applies header idle_time_limit and runtime idleTimeLimit overrides", () => {
  const raw = [
    JSON.stringify({ version: 2, width: 80, height: 24, idle_time_limit: 1.5 }),
    JSON.stringify([0.5, "o", "a"]),
    JSON.stringify([10.5, "o", "b"]),
    JSON.stringify([20.5, "o", "c"]),
  ].join("\n");

  const recHeaderLimit = parseCast(raw);
  assert.equal(recHeaderLimit.events[0].time, 0.5);
  assert.equal(recHeaderLimit.events[1].time, 2.0);
  assert.equal(recHeaderLimit.events[2].time, 3.5);
  assert.equal(recHeaderLimit.duration, 3.5);

  const recOverride = parseCast(raw, { idleTimeLimit: 0.25 });
  assert.equal(recOverride.events[0].time, 0.25);
  assert.equal(recOverride.events[1].time, 0.5);
  assert.equal(recOverride.events[2].time, 0.75);

  const recDisabled = parseCast(raw, { idleTimeLimit: 0 });
  assert.equal(recDisabled.events[2].time, 20.5);
  assert.equal(recDisabled.duration, 20.5);
});

test("renderAnsiToHtml escapes HTML safely and renders SGR 16/256/RGB styles", () => {
  const input =
    "\x1b[1;32m<ok>&\"'\x1b[0m \x1b[2;3;4mstyled\x1b[22;23;24m " +
    "\x1b[38;5;196mR256\x1b[0m \x1b[38;2;10;20;30m\x1b[48;2;250;250;250mRGB\x1b[0m" +
    "\x1b]0;Window Title\x07";
  const html = renderAnsiToHtml(input, { theme: "minimal-dark" });

  assert.ok(!html.includes("<ok>"));
  assert.ok(html.includes("&lt;ok&gt;&amp;&quot;&#39;"));
  assert.ok(html.includes("font-weight:700"));
  assert.ok(html.includes(`color:${BUILTIN_THEMES["minimal-dark"].palette[2]}`));
  assert.ok(html.includes("opacity:0.65"));
  assert.ok(html.includes("font-style:italic"));
  assert.ok(html.includes("text-decoration:underline"));
  assert.ok(html.includes("color:#ff0000"));
  assert.ok(html.includes("color:#0a141e"));
  assert.ok(html.includes("background-color:#fafafa"));
  assert.ok(!html.includes("Window Title"));
});

test("createTerminalEmulator handles CR/LF, cursor movement, clear display/line, SGR, and alt screen", () => {
  const emu = createTerminalEmulator(40, 6, { theme: "minimal-dark" });

  emu.feed("hello world\rHI\r\n");
  assert.equal(emu.getLines()[0], "HIllo world");

  // Clear to end of line (\x1b[K) and home (\x1b[H)
  emu.feed("\x1b[1;6H\x1b[K");
  assert.equal(emu.getLines()[0], "HIllo");

  // Clear entire screen (\x1b[2J) and home (\x1b[H)
  emu.feed("\x1b[2J\x1b[H\x1b[1;36mready\x1b[0m\r\nsecond");
  assert.equal(emu.getPlainText(), "ready\nsecond");
  assert.ok(emu.toHtml({ showCursor: false }).includes("font-weight:700"));

  // Split CSI escape sequence across two chunks
  emu.feed("\x1b[");
  emu.feed("3;1Hthird");
  assert.equal(emu.getLines()[2], "third");

  // Alternate screen buffer preserves primary screen
  emu.feed("\x1b[?1049h\x1b[?25lALT");
  assert.equal(emu.getState().cursorVisible, false);
  assert.equal(emu.getLines()[0], "ALT");
  emu.feed("\x1b[?25h\x1b[?1049l");
  assert.equal(emu.getState().cursorVisible, true);
  assert.equal(emu.getLines()[0], "ready");
});

test("castFrameAt and createCastPlayerEngine handle resize events, seeking, stepping, speed, and themes", () => {
  const raw = [
    JSON.stringify({ version: 2, width: 20, height: 4 }),
    JSON.stringify([0.0, "o", "\x1b[32mboot\x1b[0m\r\n"]),
    JSON.stringify([1.0, "r", "32x6"]),
    JSON.stringify([1.5, "o", "resized\r\n"]),
    JSON.stringify([3.0, "o", "done"]),
  ].join("\n");

  const rec = parseCast(raw);
  const f0 = castFrameAt(rec, 0.5);
  assert.equal(f0.cols, 20);
  assert.equal(f0.rows, 4);
  assert.equal(f0.text, "boot");

  const f2 = castFrameAt(rec, 2.0);
  assert.equal(f2.cols, 32);
  assert.equal(f2.rows, 6);
  assert.equal(f2.text, "boot\nresized");

  const engine = createCastPlayerEngine(rec, { theme: "minimal-dark", speed: 2 });
  assert.equal(engine.isFinished(), false);
  engine.play();
  engine.step(0.5); // 0.5s * 2x = 1.0s
  assert.equal(engine.getState().time, 1.0);
  assert.equal(engine.getState().cols, 32);
  assert.equal(engine.getState().rows, 6);

  engine.step(1.0); // +2.0s -> 3.0s (finished)
  assert.equal(engine.isFinished(), true);
  assert.equal(engine.getFrame().text, "boot\nresized\ndone");

  // Seek backward restores earlier dimensions and text
  const back = engine.seek(0.2);
  assert.equal(back.cols, 20);
  assert.equal(back.rows, 4);
  assert.equal(back.text, "boot");
  assert.equal(engine.isFinished(), false);

  // Theme switch re-renders palette colors
  engine.setTheme("minimal-light");
  assert.equal(engine.getState().mode, "light");
  assert.ok(engine.getFrame({ showCursor: false }).html.includes(BUILTIN_THEMES["minimal-light"].palette[2]));

  // Reset clears state
  engine.reset();
  assert.equal(engine.getState().time, 0);
  assert.equal(engine.getFrame().text, "");
});

test("createTermrecStyles enforces flat monochrome rules with zero shadows and zero emojis", () => {
  const css = createTermrecStyles();
  assert.ok(!/box-shadow/i.test(css));
  assert.ok(!/drop-shadow/i.test(css));
  assert.ok(!/text-shadow/i.test(css));
  assert.ok(css.includes("Roboto Mono"));
  assert.ok(css.includes('font-feature-settings: "tnum"'));
  assert.ok(css.includes('[data-theme="light"]'));
  assert.ok(css.includes("container-type: inline-size"));
  assert.ok(css.includes("@container (max-width: 420px)"));
  assert.ok(css.includes("flex-wrap: wrap"));
  assert.ok(css.includes("min-width: 0"));
  assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(css));
});

test("mountTermrecPlayer and TermrecPlayer.bindRef mount and control interactive playback", () => {
  function createMockElement(tag, doc) {
    const attrs = new Map();
    const listeners = new Map();
    const styles = new Map();
    let htmlValue = "";
    const el = {
      tagName: tag.toUpperCase(),
      ownerDocument: doc,
      children: [],
      className: "",
      type: "",
      min: "",
      max: "",
      value: "",
      textContent: "",
      get innerHTML() { return htmlValue; },
      set innerHTML(v) {
        htmlValue = String(v);
        if (htmlValue === "") this.children = [];
      },
      style: {
        setProperty(k, v) { styles.set(k, v); },
        getPropertyValue(k) { return styles.get(k) || ""; },
      },
      appendChild(child) {
        this.children.push(child);
        return child;
      },
      setAttribute(k, v) { attrs.set(k, String(v)); },
      getAttribute(k) { return attrs.get(k) ?? null; },
      addEventListener(evt, fn) {
        if (!listeners.has(evt)) listeners.set(evt, []);
        listeners.get(evt).push(fn);
      },
      removeEventListener(evt, fn) {
        const list = listeners.get(evt) || [];
        listeners.set(evt, list.filter((x) => x !== fn));
      },
      dispatch(evt) {
        for (const fn of listeners.get(evt) || []) fn();
      },
    };
    return el;
  }

  const headChildren = [];
  const mockDoc = {
    head: {
      appendChild(el) { headChildren.push(el); return el; },
    },
    querySelector(sel) {
      if (sel.includes("data-termrec-player-styles") && headChildren.length > 0) return headChildren[0];
      return null;
    },
    createElement(tag) { return createMockElement(tag, mockDoc); },
  };

  const container = createMockElement("div", mockDoc);
  const sampleCast = [
    JSON.stringify({ version: 2, width: 40, height: 6, title: "sample" }),
    JSON.stringify([0.0, "o", "start"]),
    JSON.stringify([2.0, "o", "\r\nend"]),
  ].join("\n");

  const handle = mountTermrecPlayer(container, sampleCast, { theme: "dark" });
  assert.equal(headChildren.length, 1);
  assert.equal(handle.getPlainText(), "start");

  handle.seek(2.0);
  assert.equal(handle.getPlainText(), "start\nend");

  handle.setSpeed(2);
  assert.equal(handle.getState().speed, 2);

  handle.setTheme("light");
  assert.equal(handle.getState().mode, "light");

  // Exercise speed button click cycling (2x -> 3x -> 4x -> 0.5x)
  const rootEl = container.children[0];
  const controlsEl = rootEl.children[rootEl.children.length - 1];
  const speedBtn = controlsEl.children[3];
  speedBtn.dispatch("click");
  assert.equal(handle.getState().speed, 3);
  speedBtn.dispatch("click");
  assert.equal(handle.getState().speed, 4);
  speedBtn.dispatch("click");
  assert.equal(handle.getState().speed, 0.5);

  handle.destroy();
  assert.equal(container.innerHTML, "");

  // TermrecPlayer.bindRef mounts and cleans up cleanly
  const refFn = TermrecPlayer.bindRef(sampleCast, { theme: "minimal-light" });
  const cleanup = refFn(container);
  assert.equal(typeof cleanup, "function");
  assert.equal(container.children.length, 1);
  cleanup();
  assert.equal(container.innerHTML, "");
});

test("resolveTheme handles presets, aliases, UpLight defaults, and custom asciinema colon palettes", () => {
  const autoTheme = resolveTheme("auto");
  assert.equal(autoTheme.name, "uplight-dark");
  assert.equal(autoTheme.bg, "#0A0C10");
  assert.equal(autoTheme.surfaceHover, "#161920");
  assert.equal(autoTheme.selectionBg, "#1A3252");
  const upLight = resolveTheme("uplight-light");
  assert.equal(upLight.bg, "#FFFFFF");
  assert.equal(upLight.surfaceHover, "#E8EAEE");
  assert.equal(upLight.selectionBg, "#CCE2FF");
  assert.equal(resolveTheme("dark").bg, "#000000");
  assert.equal(resolveTheme("light").bg, "#ffffff");
  assert.equal(resolveTheme("nord").bg, "#2e3440");
  const custom = resolveTheme({
    bg: "#101010",
    fg: "#f0f0f0",
    palette: "#000000:#ff0000:#00ff00",
  });
  assert.equal(custom.bg, "#101010");
  assert.equal(custom.palette[1], "#ff0000");
  assert.equal(custom.palette[2], "#00ff00");
});

test("play/pause button DOM is not recreated on steady-state frames so clicks are never swallowed", () => {
  function makeEl(tag, ownerDocument) {
    const attrs = new Map();
    const listeners = new Map();
    const styles = new Map();
    return {
      tagName: tag.toUpperCase(),
      ownerDocument,
      className: "",
      textContent: "",
      innerHTML: "",
      value: "",
      children: [],
      style: {
        setProperty(k, v) { styles.set(k, v); },
        getPropertyValue(k) { return styles.get(k) || ""; },
      },
      appendChild(child) { this.children.push(child); return child; },
      setAttribute(k, v) { attrs.set(k, String(v)); },
      getAttribute(k) { return attrs.get(k) ?? null; },
      addEventListener(evt, fn) {
        if (!listeners.has(evt)) listeners.set(evt, []);
        listeners.get(evt).push(fn);
      },
      removeEventListener(evt, fn) {
        listeners.set(evt, (listeners.get(evt) || []).filter((x) => x !== fn));
      },
      dispatch(evt) {
        for (const fn of listeners.get(evt) || []) fn();
      },
    };
  }
  const headChildren = [];
  const doc = {
    head: { appendChild(el) { headChildren.push(el); return el; } },
    querySelector(sel) { return sel.includes("data-termrec-player-styles") && headChildren.length > 0 ? headChildren[0] : null; },
    createElement(tag) { return makeEl(tag, doc); },
  };
  const sampleCast = [
    JSON.stringify({ version: 2, width: 40, height: 6, title: "sample" }),
    JSON.stringify([0.0, "o", "start"]),
    JSON.stringify([2.0, "o", "\r\nend"]),
  ].join("\n");
  const container = makeEl("div", doc);
  const handle = mountTermrecPlayer(container, sampleCast, {
    theme: "minimal-dark",
    autoplay: false,
    showHeader: false,
    showControls: true,
  });

  const rootEl = container.children[0];
  const controlsEl = rootEl.children[1];
  const playBtn = controlsEl.children[0];

  let iconWrites = 0;
  let storedHtml = playBtn.innerHTML;
  Object.defineProperty(playBtn, "innerHTML", {
    get() { return storedHtml; },
    set(val) { iconWrites += 1; storedHtml = val; },
  });

  // Start playing -> exactly 1 icon swap (Play -> Pause)
  playBtn.dispatch("click");
  assert.equal(handle.getState().playing, true);
  assert.equal(iconWrites, 1);

  // Repeated renders while playing must NOT rewrite playBtn.innerHTML
  handle.seek(0.2);
  handle.seek(0.5);
  handle.setSpeed(1.5);
  assert.equal(iconWrites, 1);

  // Clicking pause toggles immediately -> exactly 1 more icon swap (Pause -> Play)
  playBtn.dispatch("click");
  assert.equal(handle.getState().playing, false);
  assert.equal(iconWrites, 2);

  handle.destroy();
});

test("parseCast & mountTermrecPlayer support chapter markers, keyboard shortcuts, 0.5x/1x/1.5x/2x speeds, and aria-live", () => {
  function makeEl(tag, ownerDoc) {
    const attrs = new Map();
    const listeners = new Map();
    const children = [];
    const el = {
      tagName: tag.toUpperCase(),
      ownerDocument: ownerDoc,
      className: "",
      innerHTML: "",
      textContent: "",
      tabIndex: -1,
      type: "",
      value: "",
      children,
      style: {
        props: new Map(),
        setProperty(k, v) { this.props.set(k, v); },
      },
      setAttribute(k, v) { attrs.set(k, String(v)); },
      getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
      removeAttribute(k) { attrs.delete(k); },
      appendChild(child) { children.push(child); return child; },
      addEventListener(evt, fn) {
        if (!listeners.has(evt)) listeners.set(evt, []);
        listeners.get(evt).push(fn);
      },
      removeEventListener(evt, fn) {
        listeners.set(evt, (listeners.get(evt) || []).filter((x) => x !== fn));
      },
      dispatch(evt, payload) {
        for (const fn of listeners.get(evt) || []) fn(payload);
      },
    };
    return el;
  }
  const headChildren = [];
  const doc = {
    head: { appendChild(el) { headChildren.push(el); return el; } },
    querySelector(sel) { return sel.includes("data-termrec-player-styles") && headChildren.length > 0 ? headChildren[0] : null; },
    createElement(tag) { return makeEl(tag, doc); },
  };
  const markedCast = [
    JSON.stringify({ version: 2, width: 60, height: 10, title: "marked-demo" }),
    JSON.stringify([0.5, "m", "Detect"]),
    JSON.stringify([0.5, "o", "$ termrec detect\r\n"]),
    JSON.stringify([6.0, "m", "Record"]),
    JSON.stringify([6.0, "o", "$ termrec record demo.svg\r\n"]),
    JSON.stringify([12.0, "m", "Render"]),
    JSON.stringify([12.0, "o", "$ termrec render demo.cast out.svg\r\n"]),
  ].join("\n");

  const parsed = parseCast(markedCast);
  assert.equal(parsed.markers.length, 3);
  assert.equal(parsed.markers[1].label, "Record");
  assert.equal(parsed.markers[2].time, 12);

  const container = makeEl("div", doc);
  const handle = mountTermrecPlayer(container, markedCast, {
    theme: "minimal-dark",
    autoplay: false,
    showHeader: true,
    showControls: true,
  });

  const rootEl = container.children[0];
  assert.equal(rootEl.tabIndex, 0);
  assert.equal(rootEl.getAttribute("role"), "region");
  const viewportEl = rootEl.children[1];
  const liveEl = viewportEl.children[1];
  assert.equal(liveEl.getAttribute("aria-live"), "polite");

  // Space toggles Play/Pause
  let prevented = false;
  rootEl.dispatch("keydown", { key: " ", target: rootEl, preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(handle.getState().playing, true);
  assert.equal(liveEl.textContent, "Playing");
  rootEl.dispatch("keydown", { key: " ", target: rootEl, preventDefault() {} });
  assert.equal(handle.getState().playing, false);
  assert.equal(liveEl.textContent, "Paused");

  // ArrowRight seeks +5s, ArrowLeft seeks -5s
  rootEl.dispatch("keydown", { key: "ArrowRight", target: rootEl, preventDefault() {} });
  assert.equal(handle.getState().time, 5);
  rootEl.dispatch("keydown", { key: "ArrowRight", target: rootEl, preventDefault() {} });
  assert.equal(handle.getState().time, 10);
  rootEl.dispatch("keydown", { key: "ArrowLeft", target: rootEl, preventDefault() {} });
  assert.equal(handle.getState().time, 5);

  // Chapter marker jumps via ] / [ and handle API
  rootEl.dispatch("keydown", { key: "]", target: rootEl, preventDefault() {} });
  assert.equal(handle.getState().time, 6);
  assert.equal(handle.getState().activeMarkerIndex, 1);
  assert.ok(liveEl.textContent.includes("Record"));

  rootEl.dispatch("keydown", { key: "[", target: rootEl, preventDefault() {} });
  assert.equal(handle.getState().time, 0.5);
  assert.equal(handle.getState().activeMarkerIndex, 0);

  handle.seekToMarker("Render");
  assert.equal(handle.getState().time, 12);
  assert.equal(handle.getState().activeMarkerIndex, 2);

  // Speed toggle cycles 1 -> 1.5 -> 2 -> 3 -> 4 -> 0.5 -> 1
  assert.equal(handle.getState().speed, 1);
  rootEl.dispatch("keydown", { key: "s", target: rootEl, preventDefault() {} });
  assert.equal(handle.getState().speed, 1.5);
  rootEl.dispatch("keydown", { key: "s", target: rootEl, preventDefault() {} });
  assert.equal(handle.getState().speed, 2);
  rootEl.dispatch("keydown", { key: "s", target: rootEl, preventDefault() {} });
  assert.equal(handle.getState().speed, 3);
  rootEl.dispatch("keydown", { key: "s", target: rootEl, preventDefault() {} });
  assert.equal(handle.getState().speed, 4);
  rootEl.dispatch("keydown", { key: "s", target: rootEl, preventDefault() {} });
  assert.equal(handle.getState().speed, 0.5);
  rootEl.dispatch("keydown", { key: "s", target: rootEl, preventDefault() {} });
  assert.equal(handle.getState().speed, 1);

  handle.destroy();
});

test("parseCast parses asciicast v3 delta intervals, term object, comments, and o/i/r/m events", () => {
  const v3 = [
    "# asciicast v3 comment header",
    JSON.stringify({
      version: 3,
      term: {
        cols: 92,
        rows: 26,
        type: "xterm-256color",
        theme: { name: "tokyo-night", bg: "#1a1b26", fg: "#c0caf5", fontSize: 15 },
      },
      title: "v3-demo",
      idle_time_limit: 1.0,
    }),
    "# delta timestamps",
    JSON.stringify([0.2, "o", "hello "]),
    JSON.stringify([0.3, "m", "Init"]),
    JSON.stringify([0.4, "i", "ls\r"]),
    JSON.stringify([5.0, "o", "world\r\n"]),
    JSON.stringify([0.1, "r", "100x30"]),
    JSON.stringify([0.2, "m", "Done"]),
  ].join("\n");

  const rec = parseCast(v3);
  assert.equal(rec.header.version, 3);
  assert.equal(rec.cols, 92);
  assert.equal(rec.rows, 26);
  assert.equal(rec.header.title, "v3-demo");
  assert.equal(rec.header.theme.bg, "#1a1b26");
  assert.equal(rec.header.font.size, 15);
  assert.equal(rec.events.length, 6);
  // Delta accumulation with idle_time_limit=1.0: 0.2, 0.5, 0.9, 1.9 (5.0 clamped to 1.0), 2.0, 2.2
  assert.equal(rec.events[0].time, 0.2);
  assert.equal(rec.events[1].time, 0.5);
  assert.equal(rec.events[2].time, 0.9);
  assert.equal(rec.events[3].time, 1.9);
  assert.equal(rec.events[4].time, 2.0);
  assert.equal(rec.events[5].time, 2.2);
  assert.equal(rec.markers.length, 2);
  assert.equal(rec.markers[0].label, "Init");
  assert.equal(rec.markers[1].label, "Done");
  assert.equal(rec.duration, 2.2);

  const frame = castFrameAt(rec, 2.5);
  assert.equal(frame.cols, 100);
  assert.equal(frame.rows, 30);
  assert.equal(frame.text, "hello world");
});

test("mountTermrecPlayer supports 0-9 seek, M/F/C shortcuts, fullscreen, selection copy, and IntersectionObserver auto-pause", async () => {
  const { computeResponsiveFontSize } = await import("../dist/index.mjs");
  assert.ok(computeResponsiveFontSize(320, 80, 14) >= 9 && computeResponsiveFontSize(320, 80, 14) < 14);
  assert.equal(computeResponsiveFontSize(960, 80, 14), 14);
  assert.ok(computeResponsiveFontSize(3840, 80, 14) > 14 && computeResponsiveFontSize(3840, 80, 14) <= 22);

  const listenersMap = new Map();
  let ioCallback = null;
  let ioDisconnected = false;
  const origIO = globalThis.IntersectionObserver;
  globalThis.IntersectionObserver = class FakeIO {
    constructor(cb) { ioCallback = cb; }
    observe() {}
    disconnect() { ioDisconnected = true; }
  };

  let copiedBuf = "";
  const origNav = globalThis.navigator;
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: { clipboard: { writeText: async (t) => { copiedBuf = t; } } },
  });

  const makeNode = (tag, doc) => {
    const el = {
      tagName: tag.toUpperCase(),
      ownerDocument: doc,
      children: [],
      attributes: new Map(),
      listeners: new Map(),
      className: "",
      classList: {
        _set: new Set(),
        toggle(c, force) { if (force === undefined) { if (this._set.has(c)) this._set.delete(c); else this._set.add(c); } else if (force) this._set.add(c); else this._set.delete(c); },
        contains(c) { return this._set.has(c); },
      },
      tabIndex: -1,
      style: { setProperty(k, v) { this[k] = v; } },
      _text: "",
      _html: "",
      get textContent() { return this._text; },
      set textContent(v) { this._text = String(v); },
      get innerHTML() { return this._html; },
      set innerHTML(v) { this._html = String(v); if (v === "") this.children = []; },
      appendChild(c) { this.children.push(c); return c; },
      setAttribute(k, v) { this.attributes.set(k, String(v)); },
      getAttribute(k) { return this.attributes.has(k) ? this.attributes.get(k) : null; },
      removeAttribute(k) { this.attributes.delete(k); },
      addEventListener(type, fn) { if (!this.listeners.has(type)) this.listeners.set(type, new Set()); this.listeners.get(type).add(fn); },
      removeEventListener(type, fn) { if (this.listeners.has(type)) this.listeners.get(type).delete(fn); },
      dispatch(type, ev = {}) { for (const fn of this.listeners.get(type) || []) fn(ev); },
      contains(node) { return node === this || this.children.some((c) => c.contains && c.contains(node)); },
    };
    return el;
  };

  let fakeSel = "";
  const doc = {
    head: { appendChild() {} },
    defaultView: {
      getSelection() {
        return fakeSel
          ? { isCollapsed: false, rangeCount: 1, anchorNode: screenNode, focusNode: screenNode, toString: () => fakeSel }
          : { isCollapsed: true, rangeCount: 0, toString: () => "" };
      },
    },
    querySelector() { return null; },
    createElement(tag) { return makeNode(tag, doc); },
    addEventListener(t, fn) { listenersMap.set(t, fn); },
    removeEventListener(t) { listenersMap.delete(t); },
  };
  let screenNode = null;

  const cast10 = [
    JSON.stringify({ version: 2, width: 60, height: 10, title: "shortcuts-test" }),
    JSON.stringify([0.0, "m", "Intro"]),
    JSON.stringify([0.1, "o", "line-one\r\n"]),
    JSON.stringify([4.0, "m", "Middle"]),
    JSON.stringify([5.0, "o", "line-two\r\n"]),
    JSON.stringify([10.0, "o", "line-ten\r\n"]),
  ].join("\n");

  try {
    const container = makeNode("div", doc);
    const handle = mountTermrecPlayer(container, cast10, { theme: "minimal-dark", autoplay: true });
    const rootEl = container.children[0];
    const viewportEl = rootEl.children[1];
    screenNode = viewportEl.children[0].children[0];

    // 0-9 percentage seek shortcuts
    rootEl.dispatch("keydown", { key: "5", target: rootEl, preventDefault() {} });
    assert.equal(handle.getState().time, 5);
    rootEl.dispatch("keydown", { key: "0", target: rootEl, preventDefault() {} });
    assert.equal(handle.getState().time, 0);

    // M jumps to next marker
    rootEl.dispatch("keydown", { key: "m", target: rootEl, preventDefault() {} });
    assert.equal(handle.getState().time, 4);

    // F toggles fullscreen (CSS fallback) and Escape exits
    rootEl.dispatch("keydown", { key: "f", target: rootEl, preventDefault() {} });
    assert.equal(handle.isFullscreen(), true);
    assert.equal(rootEl.classList.contains("is-fullscreen"), true);
    rootEl.dispatch("keydown", { key: "Escape", target: rootEl, preventDefault() {} });
    assert.equal(handle.isFullscreen(), false);

    // Copy full text when no selection, copy selection when text is dragged/selected
    handle.seek(10);
    await handle.copySelectionOrAll();
    assert.ok(copiedBuf.includes("line-one") && copiedBuf.includes("line-ten"));
    fakeSel = "line-two";
    await handle.copySelectionOrAll();
    assert.equal(copiedBuf, "line-two");
    fakeSel = "";

    // IntersectionObserver auto-pauses offscreen and resumes onscreen
    handle.play();
    assert.equal(handle.getState().playing, true);
    ioCallback([{ isIntersecting: false }]);
    assert.equal(handle.getState().playing, false);
    assert.equal(handle.isPausedByViewport(), true);
    ioCallback([{ isIntersecting: true }]);
    assert.equal(handle.getState().playing, true);
    assert.equal(handle.isPausedByViewport(), false);

    handle.destroy();
    assert.equal(ioDisconnected, true);
  } finally {
    globalThis.IntersectionObserver = origIO;
    Object.defineProperty(globalThis, "navigator", { configurable: true, value: origNav });
  }
});
