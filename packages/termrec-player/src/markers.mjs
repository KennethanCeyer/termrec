// Chapter markers utilities and timeline tick/pill UI builders for @kennethanceyer/termrec-player

export function formatClock(sec) {
  const safe = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function extractMarkers(recording) {
  if (!recording || typeof recording !== "object") return [];
  if (Array.isArray(recording.markers)) return recording.markers.slice();
  if (!Array.isArray(recording.events)) return [];
  return recording.events
    .filter((ev) => ev && ev.code === "m")
    .map((ev) => ({ time: ev.time, label: ev.data }));
}

export function findActiveMarkerIndex(markers, currentTime) {
  let active = -1;
  for (let i = 0; i < markers.length; i += 1) {
    if (markers[i].time <= currentTime + 0.0001) active = i;
    else break;
  }
  return active;
}

export function resolveMarkerTarget(markers, indexOrLabel) {
  if (typeof indexOrLabel === "number") {
    return indexOrLabel >= 0 && indexOrLabel < markers.length ? markers[indexOrLabel] : null;
  }
  if (typeof indexOrLabel === "string") {
    for (let i = 0; i < markers.length; i += 1) {
      if (markers[i].label === indexOrLabel) return markers[i];
    }
  }
  return null;
}

export function findNextMarker(markers, currentTime) {
  for (let i = 0; i < markers.length; i += 1) {
    if (markers[i].time > currentTime + 0.0001) return markers[i];
  }
  return null;
}

export function findPrevMarker(markers, currentTime) {
  let found = null;
  for (let i = 0; i < markers.length; i += 1) {
    if (markers[i].time < currentTime - 0.0001) found = markers[i];
  }
  return found;
}

export function computeMarkerPct(markerTime, duration) {
  if (!duration || duration <= 0) return 0;
  return Math.max(0, Math.min(100, (markerTime / duration) * 100));
}

export function buildMarkerPills(doc, markers, onSelect, listeners) {
  if (!markers || markers.length === 0) return { bar: null, pills: [] };
  const bar = doc.createElement("div");
  bar.className = "trp-markers";
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Chapter markers");
  const pills = [];
  for (let mi = 0; mi < markers.length; mi += 1) {
    const mk = markers[mi];
    const pill = doc.createElement("button");
    pill.type = "button";
    pill.className = "trp-marker-pill";
    pill.textContent = `${String(mi + 1).padStart(2, "0")} ${mk.label}`;
    pill.setAttribute("aria-label", `Jump to chapter ${mi + 1}: ${mk.label} (${formatClock(mk.time)})`);
    const fn = () => onSelect(mi, mk);
    pill.addEventListener("click", fn);
    listeners.push({ el: pill, fn });
    pills.push(pill);
    bar.appendChild(pill);
  }
  return { bar, pills };
}

export function buildMarkerTicks(doc, scrubberWrap, markers, duration, onSelect, listeners) {
  const dots = [];
  if (!markers || markers.length === 0 || !duration || duration <= 0) return dots;
  for (let mi = 0; mi < markers.length; mi += 1) {
    const mk = markers[mi];
    const dot = doc.createElement("button");
    dot.type = "button";
    dot.className = "trp-marker-dot";
    dot.style.left = `${computeMarkerPct(mk.time, duration).toFixed(2)}%`;
    dot.setAttribute("title", `${mk.label} (${formatClock(mk.time)})`);
    dot.setAttribute("aria-label", `Chapter marker: ${mk.label} at ${formatClock(mk.time)}`);
    const fn = () => onSelect(mi, mk);
    dot.addEventListener("click", fn);
    listeners.push({ el: dot, fn });
    dots.push(dot);
    scrubberWrap.appendChild(dot);
  }
  return dots;
}

export function createPlayerKeyHandler(ctx) {
  return (event) => {
    if (ctx.isDestroyed() || !event) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    const tag = target && typeof target.tagName === "string" ? target.tagName.toUpperCase() : "";
    if (tag === "TEXTAREA" || tag === "SELECT" || (tag === "INPUT" && target.type !== "range")) return;

    const key = event.key;
    const prevent = () => { if (typeof event.preventDefault === "function") event.preventDefault(); };
    if (key === " " || key === "Spacebar" || key === "k" || key === "K") {
      if (tag === "BUTTON" && (key === " " || key === "Spacebar")) return;
      prevent(); ctx.onPlayToggle();
    } else if (key === "ArrowLeft" || key === "j" || key === "J") {
      prevent();
      const next = Math.max(0, ctx.engine.getState().time - 5);
      ctx.engine.seek(next); ctx.render(); ctx.announce(`Rewound to ${formatClock(next)}`);
    } else if (key === "ArrowRight" || key === "l" || key === "L") {
      prevent();
      const st = ctx.engine.getState();
      const next = Math.min(st.duration, st.time + 5);
      ctx.engine.seek(next); ctx.render(); ctx.announce(`Forwarded to ${formatClock(next)}`);
    } else if (key >= "0" && key <= "9") {
      prevent();
      const pct = Number(key) / 10;
      const next = ctx.engine.recording.duration * pct;
      ctx.engine.seek(next); ctx.render(); ctx.announce(`Seeked to ${Math.round(pct * 100)}% (${formatClock(next)})`);
    } else if (key === "Home") {
      prevent(); ctx.engine.seek(0); ctx.render(); ctx.announce("Jumped to start");
    } else if (key === "End") {
      prevent(); ctx.engine.seek(ctx.engine.recording.duration); ctx.render(); ctx.announce("Jumped to end");
    } else if (key === "m" || key === "]" || key === "n" || key === "N") {
      const mk = ctx.engine.nextMarker() || (ctx.markers.length > 0 ? ctx.engine.seekToMarker(0) : null);
      if (mk) { prevent(); ctx.render(); ctx.announce(`Chapter: ${mk.label} at ${formatClock(mk.time)}`); }
    } else if (key === "M" || key === "[" || key === "p" || key === "P") {
      const mk = ctx.engine.prevMarker();
      if (mk) { prevent(); ctx.render(); ctx.announce(`Chapter: ${mk.label} at ${formatClock(mk.time)}`); }
    } else if (key === "f" || key === "F") {
      prevent(); ctx.onToggleFullscreen();
    } else if (key === "Escape" && ctx.isCssFullscreen()) {
      prevent(); ctx.onToggleFullscreen();
    } else if (key === "s" || key === "S" || key === ">" || key === ".") {
      prevent(); ctx.onCycleSpeed();
    } else if (key === "c" || key === "C") {
      prevent(); ctx.onCopy();
    }
  };
}
