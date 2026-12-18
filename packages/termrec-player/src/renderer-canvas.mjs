// Responsive terminal viewport renderer with text drag-selection, DPR-aware canvas mode, and 320px-4K auto-scaling

export function getSelectedTerminalText(screenEl, doc) {
  if (!screenEl) return "";
  try {
    const win = (doc && doc.defaultView) || (typeof window !== "undefined" ? window : null);
    if (!win || typeof win.getSelection !== "function") return "";
    const sel = win.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return "";
    const anchor = sel.anchorNode;
    const focus = sel.focusNode;
    const inAnchor = anchor && typeof screenEl.contains === "function" && screenEl.contains(anchor);
    const inFocus = focus && typeof screenEl.contains === "function" && screenEl.contains(focus);
    if (!inAnchor && !inFocus) return "";
    return String(sel.toString() || "");
  } catch {
    return "";
  }
}

export function computeResponsiveFontSize(containerWidth, cols, baseFontSize, minFontSize = 9, maxFontSize = 22) {
  const safeBase = Number.isFinite(baseFontSize) && baseFontSize > 0 ? baseFontSize : 14;
  if (!Number.isFinite(containerWidth) || containerWidth <= 0 || !Number.isFinite(cols) || cols <= 0) {
    return safeBase;
  }
  const padX = containerWidth <= 420 ? 24 : 32;
  const avail = Math.max(120, containerWidth - padX);
  // Monospace character aspect ratio ~0.605 * fontSize
  const idealFit = avail / (cols * 0.605);
  // On 4K / very wide containers (> 1400px), scale gently up to maxFontSize; on narrow mobile, shrink smoothly
  if (containerWidth >= 1400) {
    const hi = Math.min(maxFontSize, Math.max(safeBase, Math.round(safeBase * Math.min(1.35, containerWidth / 1280) * 10) / 10));
    return Math.min(hi, Math.round(idealFit * 10) / 10);
  }
  if (idealFit >= safeBase) return safeBase;
  return Math.max(minFontSize, Math.round(idealFit * 10) / 10);
}

export function attachResponsiveScaler(rootEl, viewportEl, getCols, getBaseFontSize, onScale) {
  if (!viewportEl || typeof ResizeObserver === "undefined") {
    return () => {};
  }
  let lastSize = -1;
  let rafId = null;
  let stopped = false;
  const applyNow = () => {
    rafId = null;
    if (stopped) return;
    const rect = typeof viewportEl.getBoundingClientRect === "function" ? viewportEl.getBoundingClientRect() : null;
    const w = rect && rect.width > 0 ? rect.width : viewportEl.clientWidth || 0;
    if (w <= 0) return;
    const nextSz = computeResponsiveFontSize(w, getCols(), getBaseFontSize());
    if (Math.abs(nextSz - lastSize) >= 0.2) {
      lastSize = nextSz;
      rootEl.style.setProperty("--trp-font-size", `${nextSz}px`);
      if (typeof onScale === "function") onScale(nextSz, w);
    }
  };
  const schedule = () => {
    if (stopped || rafId !== null) return;
    if (typeof requestAnimationFrame === "function") {
      rafId = requestAnimationFrame(applyNow);
    } else {
      applyNow();
    }
  };
  const ro = new ResizeObserver(schedule);
  ro.observe(viewportEl);
  applyNow();
  return () => {
    stopped = true;
    if (rafId !== null && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
    try { ro.disconnect(); } catch { /* ignore */ }
  };
}

export function renderCellsToCanvas(canvasEl, frame, fontSize, fontFamily) {
  if (!canvasEl || !frame || !frame.cells || typeof canvasEl.getContext !== "function") return;
  const { cols, rows, glyphs, fgs, bgs, attrs, curRow, curCol, cursorVisible } = frame.cells;
  const theme = frame.theme;
  const dpr = typeof window !== "undefined" && Number.isFinite(window.devicePixelRatio)
    ? Math.max(1, Math.min(window.devicePixelRatio, 3))
    : 1;

  const charW = fontSize * 0.605;
  const lineH = Math.ceil(fontSize * 1.45);
  const cssW = Math.max(1, Math.ceil(cols * charW));
  const cssH = Math.max(1, Math.ceil(rows * lineH));

  if (canvasEl.width !== Math.round(cssW * dpr) || canvasEl.height !== Math.round(cssH * dpr)) {
    canvasEl.width = Math.round(cssW * dpr);
    canvasEl.height = Math.round(cssH * dpr);
    canvasEl.style.width = `${cssW}px`;
    canvasEl.style.height = `${cssH}px`;
  }

  const ctx = canvasEl.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, cssW, cssH);
  ctx.textBaseline = "top";

  for (let r = 0; r < rows; r += 1) {
    const base = r * cols;
    const y = r * lineH;
    for (let c = 0; c < cols; c += 1) {
      const idx = base + c;
      const g = glyphs[idx];
      if (g === "") continue;
      const wide = c + 1 < cols && glyphs[idx + 1] === "";
      const cellW = wide ? charW * 2 : charW;
      const x = c * charW;
      const at = attrs[idx];
      let fg = fgs[idx] || theme.fg;
      let bg = bgs[idx];
      if ((at & 16) !== 0) {
        const tmp = fg;
        fg = bg || theme.bg;
        bg = tmp;
      }
      if (bg) {
        ctx.fillStyle = bg;
        ctx.fillRect(x, y, cellW + 0.5, lineH);
      }
      if (g !== " ") {
        const weight = (at & 1) !== 0 ? "600 " : "";
        const italic = (at & 4) !== 0 ? "italic " : "";
        ctx.font = `${italic}${weight}${fontSize}px ${fontFamily}`;
        ctx.globalAlpha = (at & 2) !== 0 ? 0.58 : 1;
        ctx.fillStyle = fg;
        ctx.fillText(g, x, y + Math.max(1, (lineH - fontSize) * 0.35));
        ctx.globalAlpha = 1;
        if ((at & 8) !== 0) {
          ctx.fillRect(x, y + lineH - 2, cellW, 1);
        }
        if ((at & 32) !== 0) {
          ctx.fillRect(x, y + Math.round(lineH * 0.52), cellW, 1);
        }
      }
    }
  }

  if (cursorVisible && curRow >= 0 && curRow < rows && curCol >= 0 && curCol < cols) {
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = theme.cursor;
    ctx.fillRect(curCol * charW, curRow * lineH + 1, charW, lineH - 2);
    ctx.globalAlpha = 1;
  }
}
