// Interactive player UI, controls, keyboard shortcuts, fullscreen, and IntersectionObserver viewport auto-pause
import { SPEED_PRESETS, clampInt } from "./themes.mjs";
import { createCastPlayerEngine } from "./vt-engine.mjs";
import { formatClock, buildMarkerPills, buildMarkerTicks, createPlayerKeyHandler } from "./markers.mjs";
import { getSelectedTerminalText, attachResponsiveScaler, renderCellsToCanvas } from "./renderer-canvas.mjs";
import { ensureStylesInjected } from "./styles.mjs";

const PLAY_ICON_SVG =
  '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M3 2l7 4-7 4V2z"/></svg>';
const PAUSE_ICON_SVG =
  '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><rect x="2.5" y="2" width="2.5" height="8"/><rect x="7" y="2" width="2.5" height="8"/></svg>';
const FULLSCREEN_ICON_SVG =
  '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M1.5 4.5V1.5h3M7.5 1.5h3v3M10.5 7.5v3h-3M4.5 10.5h-3v-3"/></svg>';
const EXIT_FS_ICON_SVG =
  '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M4.5 1.5v3h-3M10.5 4.5h-3v-3M7.5 10.5v-3h3M1.5 7.5h3v3"/></svg>';

export function mountTermrecPlayer(container, cast, options = {}) {
  if (!container || typeof container.appendChild !== "function") {
    throw new Error("mountTermrecPlayer requires a valid DOM container element");
  }

  const doc = container.ownerDocument || (typeof document !== "undefined" ? document : null);
  if (!doc) throw new Error("mountTermrecPlayer requires a browser DOM environment");

  ensureStylesInjected(doc);

  const engine = createCastPlayerEngine(cast, options);
  const initialTheme = engine.getFrame().theme;
  const showHeader = options.showHeader !== false;
  const showControls = options.showControls !== false;
  const useCanvas = options.renderer === "canvas";
  const autoPause = options.autoPause !== false;
  const autoScale = options.autoScale !== false;
  const displayTitle =
    typeof options.title === "string"
      ? options.title
      : engine.recording.header.title || "termrec";

  container.innerHTML = "";

  const root = doc.createElement("div");
  root.className = "trp-root";
  root.tabIndex = 0;
  root.setAttribute("role", "region");
  root.setAttribute("tabindex", "0");
  root.setAttribute("aria-label", `${displayTitle} terminal recording`);

  let dimsEl = null;
  if (showHeader) {
    const header = doc.createElement("div");
    header.className = "trp-header";
    const titleEl = doc.createElement("span");
    titleEl.className = "trp-title";
    titleEl.textContent = displayTitle;
    dimsEl = doc.createElement("span");
    dimsEl.className = "trp-dims";
    header.appendChild(titleEl);
    header.appendChild(dimsEl);
    root.appendChild(header);
  }

  const viewport = doc.createElement("div");
  viewport.className = "trp-viewport";
  const stage = doc.createElement("div");
  stage.className = "trp-stage";

  let canvasEl = null;
  if (useCanvas) {
    canvasEl = doc.createElement("canvas");
    canvasEl.className = "trp-canvas";
    canvasEl.setAttribute("aria-hidden", "true");
    stage.appendChild(canvasEl);
  }

  const screen = doc.createElement("pre");
  screen.className = useCanvas ? "trp-screen is-canvas-overlay" : "trp-screen";
  stage.appendChild(screen);

  const liveRegion = doc.createElement("div");
  liveRegion.className = "trp-sr-only";
  liveRegion.setAttribute("aria-live", "polite");
  liveRegion.setAttribute("aria-atomic", "true");
  viewport.appendChild(stage);
  viewport.appendChild(liveRegion);
  root.appendChild(viewport);

  function announce(msg) {
    if (!liveRegion || destroyed) return;
    liveRegion.textContent = msg;
  }

  let playBtn = null;
  let scrubber = null;
  let timeEl = null;
  let speedBtn = null;
  let copyBtn = null;
  let fsBtn = null;
  let copyTimer = null;
  const markers = engine.getMarkers();
  let markerDots = [];
  let markerPills = [];
  const markerListeners = [];

  const jumpMarker = (mi, mk) => {
    engine.seekToMarker(mi);
    render();
    announce(`Chapter ${mi + 1}: ${mk.label} at ${formatClock(mk.time)}`);
  };

  if (showControls) {
    if (markers.length > 0) {
      const built = buildMarkerPills(doc, markers, jumpMarker, markerListeners);
      markerPills = built.pills;
      if (built.bar) root.appendChild(built.bar);
    }

    const controls = doc.createElement("div");
    controls.className = "trp-controls";

    playBtn = doc.createElement("button");
    playBtn.type = "button";
    playBtn.className = "trp-btn trp-btn-icon";
    playBtn.setAttribute("aria-label", "Play");
    playBtn.setAttribute("title", "Play / Pause (Space)");
    playBtn.innerHTML = PLAY_ICON_SVG;

    const scrubberWrap = doc.createElement("div");
    scrubberWrap.className = "trp-scrubber-wrap";

    scrubber = doc.createElement("input");
    scrubber.type = "range";
    scrubber.className = "trp-scrubber";
    scrubber.min = "0";
    scrubber.max = "1000";
    scrubber.value = "0";
    scrubber.setAttribute("aria-label", "Seek recording (Left/Right arrows seek 5s, 0-9 seek 0%-90%)");
    scrubberWrap.appendChild(scrubber);

    markerDots = buildMarkerTicks(doc, scrubberWrap, markers, engine.recording.duration, jumpMarker, markerListeners);

    timeEl = doc.createElement("span");
    timeEl.className = "trp-time";

    speedBtn = doc.createElement("button");
    speedBtn.type = "button";
    speedBtn.className = "trp-btn";
    speedBtn.setAttribute("aria-label", "Playback speed");
    speedBtn.setAttribute("title", "Cycle speed (0.5x / 1x / 1.5x / 2x / 3x / 4x)");

    copyBtn = doc.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "trp-btn";
    copyBtn.textContent = "Copy";
    copyBtn.setAttribute("aria-label", "Copy selected or full terminal text");
    copyBtn.setAttribute("title", "Copy selection or full screen (C)");

    fsBtn = doc.createElement("button");
    fsBtn.type = "button";
    fsBtn.className = "trp-btn trp-btn-icon";
    fsBtn.setAttribute("aria-label", "Enter fullscreen");
    fsBtn.setAttribute("title", "Toggle fullscreen (F)");
    fsBtn.innerHTML = FULLSCREEN_ICON_SVG;

    controls.appendChild(playBtn);
    controls.appendChild(scrubberWrap);
    controls.appendChild(timeEl);
    controls.appendChild(speedBtn);
    controls.appendChild(copyBtn);
    controls.appendChild(fsBtn);
    root.appendChild(controls);
  }

  container.appendChild(root);

  let rafId = null;
  let lastTickMs = 0;
  let destroyed = false;
  let pausedByViewport = false;
  let cssFullscreen = false;
  let fsSeq = 0;
  let activeFontSize = 14;
  let activeFontFamily = initialTheme.fontFamily;
  let lastRenderedHtml = null;
  let lastRenderedDims = null;
  let lastRenderedPlaying = null;
  let lastRenderedScrub = null;
  let lastRenderedTime = null;
  let lastRenderedSpeed = null;
  let lastRenderedMarkerIdx = -2;

  function getBaseFontSize(th) {
    if (typeof options.fontSize === "number" && options.fontSize > 0) {
      return clampInt(options.fontSize, 10, 28);
    }
    return engine.recording.header.font.size || th.fontSize || 14;
  }

  function applyThemeVars(th) {
    root.setAttribute("data-theme", th.mode === "light" ? "light" : "dark");
    root.style.setProperty("--trp-bg", th.bg);
    root.style.setProperty("--trp-fg", th.fg);
    root.style.setProperty("--trp-surface", th.chromeBg);
    if (th.surfaceHover) root.style.setProperty("--trp-surface-hover", th.surfaceHover);
    root.style.setProperty("--trp-border", th.border);
    root.style.setProperty("--trp-muted", th.muted);
    root.style.setProperty("--trp-cursor-bg", th.cursor);
    root.style.setProperty("--trp-cursor-fg", th.bg);
    if (th.selectionBg) root.style.setProperty("--trp-selection-bg", th.selectionBg);

    activeFontFamily =
      typeof options.fontFamily === "string" && options.fontFamily.trim() !== ""
        ? options.fontFamily.trim()
        : engine.recording.header.font.family || th.fontFamily;
    activeFontSize = getBaseFontSize(th);
    root.style.setProperty("--trp-font-mono", activeFontFamily);
    root.style.setProperty("--trp-font-size", `${activeFontSize}px`);
  }

  function isFullscreen() {
    const nativeFs = doc && (doc.fullscreenElement === root || doc.webkitFullscreenElement === root);
    return Boolean(nativeFs || cssFullscreen);
  }

  function syncFullscreenButton() {
    const fs = isFullscreen();
    if (root.classList) root.classList.toggle("is-fullscreen", cssFullscreen);
    if (fsBtn) {
      fsBtn.innerHTML = fs ? EXIT_FS_ICON_SVG : FULLSCREEN_ICON_SVG;
      fsBtn.setAttribute("aria-label", fs ? "Exit fullscreen" : "Enter fullscreen");
      fsBtn.setAttribute("aria-pressed", fs ? "true" : "false");
    }
  }

  function toggleFullscreen() {
    if (destroyed) return false;
    fsSeq += 1;
    const seq = fsSeq;
    if (isFullscreen()) {
      cssFullscreen = false;
      if (doc && (doc.fullscreenElement === root || doc.webkitFullscreenElement === root)) {
        try {
          if (typeof doc.exitFullscreen === "function") doc.exitFullscreen().catch(() => {});
          else if (typeof doc.webkitExitFullscreen === "function") doc.webkitExitFullscreen();
        } catch { /* ignore */ }
      }
      syncFullscreenButton();
      announce("Exited fullscreen");
      return false;
    }
    cssFullscreen = true;
    if (typeof root.requestFullscreen === "function") {
      try {
        const p = root.requestFullscreen();
        if (p && typeof p.then === "function") {
          p.then(() => { if (seq === fsSeq && !destroyed) { cssFullscreen = false; syncFullscreenButton(); } })
            .catch(() => { if (seq === fsSeq && !destroyed) { cssFullscreen = true; syncFullscreenButton(); } });
        }
      } catch {
        cssFullscreen = true;
      }
    }
    syncFullscreenButton();
    announce("Entered fullscreen");
    return true;
  }

  function render() {
    if (destroyed) return;
    const frame = engine.getFrame();
    if (frame.html !== lastRenderedHtml) {
      screen.innerHTML = frame.html;
      lastRenderedHtml = frame.html;
    }
    if (canvasEl) {
      renderCellsToCanvas(canvasEl, frame, activeFontSize, activeFontFamily);
    }
    if (dimsEl) {
      const dimsText = `${frame.cols}x${frame.rows}`;
      if (dimsText !== lastRenderedDims) { dimsEl.textContent = dimsText; lastRenderedDims = dimsText; }
    }
    if (playBtn && frame.playing !== lastRenderedPlaying) {
      playBtn.innerHTML = frame.playing ? PAUSE_ICON_SVG : PLAY_ICON_SVG;
      playBtn.setAttribute("aria-label", frame.playing ? "Pause" : "Play");
      lastRenderedPlaying = frame.playing;
    }
    if (scrubber) {
      const ratio = frame.duration > 0 ? frame.time / frame.duration : 0;
      const scrubVal = String(Math.round(ratio * 1000));
      if (scrubVal !== lastRenderedScrub) { scrubber.value = scrubVal; lastRenderedScrub = scrubVal; }
    }
    if (timeEl) {
      const timeText = `${formatClock(frame.time)} / ${formatClock(frame.duration)}`;
      if (timeText !== lastRenderedTime) { timeEl.textContent = timeText; lastRenderedTime = timeText; }
    }
    if (speedBtn) {
      const speedText = `${frame.speed}x`;
      if (speedText !== lastRenderedSpeed) {
        speedBtn.textContent = speedText;
        speedBtn.setAttribute("aria-label", `Playback speed ${speedText}`);
        lastRenderedSpeed = speedText;
      }
    }
    if (markerPills.length > 0 || markerDots.length > 0) {
      const activeMk = engine.getActiveMarkerIndex();
      if (activeMk !== lastRenderedMarkerIdx) {
        for (let mi = 0; mi < markerPills.length; mi += 1) {
          const isAct = mi === activeMk;
          markerPills[mi].className = isAct ? "trp-marker-pill is-active" : "trp-marker-pill";
          if (isAct) markerPills[mi].setAttribute("aria-current", "true");
          else markerPills[mi].removeAttribute("aria-current");
        }
        for (let mi = 0; mi < markerDots.length; mi += 1) {
          markerDots[mi].className = mi === activeMk ? "trp-marker-dot is-active" : "trp-marker-dot";
        }
        lastRenderedMarkerIdx = activeMk;
      }
    }
    if (typeof options.onStateChange === "function") options.onStateChange(engine.getState());
  }

  function stopLoop() {
    if (rafId !== null && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
    rafId = null;
    lastTickMs = 0;
  }

  function tick(nowMs) {
    if (destroyed || !engine.getState().playing) { stopLoop(); return; }
    const dt = lastTickMs > 0 ? (nowMs - lastTickMs) / 1000 : 0;
    lastTickMs = nowMs;
    engine.step(dt);
    render();
    if (engine.getState().playing && typeof requestAnimationFrame === "function") {
      rafId = requestAnimationFrame(tick);
    } else {
      stopLoop();
    }
  }

  function startLoop() {
    if (destroyed || rafId !== null) return;
    if (typeof requestAnimationFrame === "function") {
      lastTickMs = typeof performance !== "undefined" ? performance.now() : Date.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  const handlePlayClick = () => {
    pausedByViewport = false;
    const isNowPlaying = engine.toggle();
    render();
    announce(isNowPlaying ? "Playing" : "Paused");
    if (isNowPlaying) startLoop();
    else stopLoop();
  };

  const handleScrubInput = () => {
    if (!scrubber) return;
    engine.seek((Number(scrubber.value) / 1000) * engine.recording.duration);
    render();
  };

  const handleSpeedClick = () => {
    const cur = engine.getState().speed;
    const idx = SPEED_PRESETS.indexOf(cur);
    const next = SPEED_PRESETS[(idx + 1) % SPEED_PRESETS.length];
    engine.setSpeed(next);
    render();
    announce(`Playback speed ${next}x`);
  };

  async function copySelectionOrAll() {
    const selected = getSelectedTerminalText(screen, doc);
    const text = selected || engine.getFrame().text;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
      }
      if (copyBtn && !destroyed) {
        copyBtn.textContent = selected ? "Copied sel" : "Copied";
        announce(selected ? "Copied selected terminal text" : "Copied terminal text");
        if (copyTimer) clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
          if (copyBtn && !destroyed) copyBtn.textContent = "Copy";
        }, 1200);
      }
    } catch { /* ignore clipboard errors */ }
    return text;
  }

  const handleKeyDown = createPlayerKeyHandler({
    engine,
    markers,
    render,
    announce,
    isDestroyed: () => destroyed,
    isCssFullscreen: () => cssFullscreen,
    onPlayToggle: handlePlayClick,
    onToggleFullscreen: toggleFullscreen,
    onCycleSpeed: handleSpeedClick,
    onCopy: copySelectionOrAll,
  });

  const onFsChange = () => syncFullscreenButton();
  root.addEventListener("keydown", handleKeyDown);
  if (doc && typeof doc.addEventListener === "function") doc.addEventListener("fullscreenchange", onFsChange);
  if (playBtn) playBtn.addEventListener("click", handlePlayClick);
  if (scrubber) scrubber.addEventListener("input", handleScrubInput);
  if (speedBtn) speedBtn.addEventListener("click", handleSpeedClick);
  if (copyBtn) copyBtn.addEventListener("click", copySelectionOrAll);
  if (fsBtn) fsBtn.addEventListener("click", toggleFullscreen);

  let stopScaler = () => {};
  if (autoScale) {
    stopScaler = attachResponsiveScaler(
      root,
      viewport,
      () => engine.getState().cols,
      () => getBaseFontSize(engine.getFrame().theme),
      (nextSz) => {
        activeFontSize = nextSz;
        if (canvasEl && !destroyed) renderCellsToCanvas(canvasEl, engine.getFrame(), activeFontSize, activeFontFamily);
      },
    );
  }

  let io = null;
  if (autoPause && typeof IntersectionObserver !== "undefined") {
    io = new IntersectionObserver(
      (entries) => {
        if (destroyed || !entries || entries.length === 0) return;
        const visible = entries[entries.length - 1].isIntersecting;
        if (!visible && engine.getState().playing) {
          pausedByViewport = true;
          engine.pause();
          stopLoop();
          render();
        } else if (visible && pausedByViewport) {
          pausedByViewport = false;
          engine.play();
          render();
          startLoop();
        }
      },
      { threshold: 0.05 },
    );
    io.observe(root);
  }

  applyThemeVars(initialTheme);
  engine.seek(0);
  render();
  if (options.autoplay) { engine.play(); render(); startLoop(); }

  return {
    play() { if (destroyed) return; pausedByViewport = false; engine.play(); render(); startLoop(); },
    pause() { if (destroyed) return; pausedByViewport = false; engine.pause(); stopLoop(); render(); },
    toggle() { if (destroyed) return false; pausedByViewport = false; const p = engine.toggle(); render(); if (p) startLoop(); else stopLoop(); return p; },
    seek(t) { if (destroyed) return; engine.seek(t); render(); },
    reset() { if (destroyed) return; pausedByViewport = false; engine.reset(); stopLoop(); render(); },
    setSpeed(s) { if (destroyed) return; engine.setSpeed(s); render(); },
    setTheme(t) { if (destroyed) return; engine.setTheme(t); applyThemeVars(engine.getFrame().theme); render(); },
    getMarkers() { return engine.getMarkers(); },
    seekToMarker(id) { if (destroyed) return null; const mk = engine.seekToMarker(id); if (mk) { render(); announce(`Chapter: ${mk.label} at ${formatClock(mk.time)}`); } return mk; },
    nextMarker() { if (destroyed) return null; const mk = engine.nextMarker(); if (mk) { render(); announce(`Chapter: ${mk.label} at ${formatClock(mk.time)}`); } return mk; },
    prevMarker() { if (destroyed) return null; const mk = engine.prevMarker(); if (mk) { render(); announce(`Chapter: ${mk.label} at ${formatClock(mk.time)}`); } return mk; },
    toggleFullscreen, isFullscreen, copySelectionOrAll,
    getSelectedText() { return getSelectedTerminalText(screen, doc); },
    isPausedByViewport() { return pausedByViewport; },
    getState() { return { ...engine.getState(), fullscreen: isFullscreen(), pausedByViewport }; },
    getPlainText() { return engine.getFrame().text; },
    destroy() {
      if (destroyed) return;
      destroyed = true; stopLoop(); stopScaler();
      if (io) { try { io.disconnect(); } catch { /* ignore */ } io = null; }
      if (copyTimer) clearTimeout(copyTimer);
      root.removeEventListener("keydown", handleKeyDown);
      if (doc && typeof doc.removeEventListener === "function") doc.removeEventListener("fullscreenchange", onFsChange);
      for (let i = 0; i < markerListeners.length; i += 1) markerListeners[i].el.removeEventListener("click", markerListeners[i].fn);
      if (playBtn) playBtn.removeEventListener("click", handlePlayClick);
      if (scrubber) scrubber.removeEventListener("input", handleScrubInput);
      if (speedBtn) speedBtn.removeEventListener("click", handleSpeedClick);
      if (copyBtn) copyBtn.removeEventListener("click", copySelectionOrAll);
      if (fsBtn) fsBtn.removeEventListener("click", toggleFullscreen);
      container.innerHTML = "";
    },
  };
}
