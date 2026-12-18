// Asciicast v2 & v3 (.cast) NDJSON parser preserving o (output), i (input), r (resize), and m (marker) events
import { DEFAULT_FONT_FAMILY, clampInt, resolveTheme } from "./themes.mjs";

export function parseResizePayload(data) {
  if (typeof data !== "string") return null;
  const idx = data.toLowerCase().indexOf("x");
  if (idx <= 0) return null;
  const cols = parseInt(data.slice(0, idx).trim(), 10);
  const rows = parseInt(data.slice(idx + 1).trim(), 10);
  if (!Number.isFinite(cols) || !Number.isFinite(rows) || cols < 1 || rows < 1) {
    return null;
  }
  return { cols, rows };
}

export function parseCast(input, options = {}) {
  if (typeof input !== "string") {
    throw new Error("parseCast expects an asciicast v2 or v3 NDJSON string");
  }
  const lines = input.split(/\r?\n/);
  let headerLineIdx = -1;
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i].trim();
    if (trimmed !== "" && !trimmed.startsWith("#")) {
      headerLineIdx = i;
      break;
    }
  }
  if (headerLineIdx < 0) {
    throw new Error("Empty asciicast input: missing header line");
  }

  let rawHeader;
  try {
    rawHeader = JSON.parse(lines[headerLineIdx].trim());
  } catch (err) {
    throw new Error(`Invalid asciicast header JSON: ${err.message}`);
  }

  if (!rawHeader || typeof rawHeader !== "object" || Array.isArray(rawHeader)) {
    throw new Error("Invalid asciicast header: expected JSON object");
  }
  const version = rawHeader.version;
  if (version !== 2 && version !== 3) {
    throw new Error(`Unsupported asciicast version: ${String(version)}`);
  }

  const rawTerm =
    rawHeader.term && typeof rawHeader.term === "object" && !Array.isArray(rawHeader.term)
      ? rawHeader.term
      : null;

  const width =
    rawTerm && typeof rawTerm.cols === "number" && rawTerm.cols >= 1
      ? Math.trunc(rawTerm.cols)
      : typeof rawHeader.width === "number" && rawHeader.width >= 1
        ? Math.trunc(rawHeader.width)
        : 80;
  const height =
    rawTerm && typeof rawTerm.rows === "number" && rawTerm.rows >= 1
      ? Math.trunc(rawTerm.rows)
      : typeof rawHeader.height === "number" && rawHeader.height >= 1
        ? Math.trunc(rawHeader.height)
        : 24;
  const timestamp =
    typeof rawHeader.timestamp === "number" && Number.isFinite(rawHeader.timestamp)
      ? Math.trunc(rawHeader.timestamp)
      : 0;
  const headerIdleLimit =
    typeof rawHeader.idle_time_limit === "number" &&
    Number.isFinite(rawHeader.idle_time_limit) &&
    rawHeader.idle_time_limit > 0
      ? rawHeader.idle_time_limit
      : 0;
  const title = typeof rawHeader.title === "string" ? rawHeader.title : "";

  const rawTheme =
    rawHeader.theme && typeof rawHeader.theme === "object" && !Array.isArray(rawHeader.theme)
      ? rawHeader.theme
      : rawTerm && rawTerm.theme && typeof rawTerm.theme === "object" && !Array.isArray(rawTerm.theme)
        ? rawTerm.theme
        : null;

  let fontFamily =
    rawTheme && typeof rawTheme.fontFamily === "string" && rawTheme.fontFamily.trim() !== ""
      ? rawTheme.fontFamily.trim()
      : "";
  let fontSize =
    rawTheme && typeof rawTheme.fontSize === "number" && rawTheme.fontSize > 0
      ? clampInt(rawTheme.fontSize, 10, 28)
      : 0;

  if (typeof rawHeader.font === "string" && rawHeader.font.trim() !== "") {
    fontFamily = rawHeader.font.trim();
  } else if (rawHeader.font && typeof rawHeader.font === "object" && !Array.isArray(rawHeader.font)) {
    if (typeof rawHeader.font.family === "string" && rawHeader.font.family.trim() !== "") {
      fontFamily = rawHeader.font.family.trim();
    }
    if (typeof rawHeader.font.size === "number" && rawHeader.font.size > 0) {
      fontSize = clampInt(rawHeader.font.size, 10, 28);
    }
  }

  const font = {
    family: fontFamily || DEFAULT_FONT_FAMILY,
    size: fontSize || 14,
  };

  const theme = rawTheme
    ? resolveTheme({ ...rawTheme, fontFamily: font.family, fontSize: font.size })
    : null;

  const effectiveIdleLimit =
    typeof options.idleTimeLimit === "number" && Number.isFinite(options.idleTimeLimit)
      ? Math.max(0, options.idleTimeLimit)
      : headerIdleLimit;

  const events = [];
  let prevRaw = 0;
  let clampedTime = 0;

  for (let i = headerLineIdx + 1; i < lines.length; i += 1) {
    const trimmed = lines[i].trim();
    if (trimmed === "" || trimmed.startsWith("#")) continue;
    let row;
    try {
      row = JSON.parse(trimmed);
    } catch {
      continue;
    }
    if (!Array.isArray(row) || row.length < 3) continue;
    const rawTime = row[0];
    const code = row[1];
    const data = row[2];
    if (typeof rawTime !== "number" || !Number.isFinite(rawTime)) continue;
    if (code !== "o" && code !== "i" && code !== "r" && code !== "m") continue;
    if (typeof data !== "string") continue;

    const clampedRaw = rawTime < 0 ? 0 : rawTime;
    let delta;
    if (version === 3) {
      // Asciicast v3 stores relative delta interval since previous event
      delta = clampedRaw;
    } else {
      delta = clampedRaw - prevRaw;
      if (delta < 0) delta = 0;
      if (clampedRaw > prevRaw) prevRaw = clampedRaw;
    }
    if (effectiveIdleLimit > 0 && delta > effectiveIdleLimit) {
      delta = effectiveIdleLimit;
    }
    clampedTime += delta;

    const normalizedTime = Math.round(clampedTime * 1_000_000) / 1_000_000;
    events.push({ time: normalizedTime, code, data });
  }

  const duration = events.length > 0 ? events[events.length - 1].time : 0;
  const markers = [];
  for (let i = 0; i < events.length; i += 1) {
    if (events[i].code === "m") {
      markers.push({ time: events[i].time, label: events[i].data });
    }
  }

  const header = {
    version,
    width,
    height,
    timestamp,
    idleTimeLimit: effectiveIdleLimit,
    title,
    theme,
    font,
  };

  return {
    header,
    events,
    markers,
    duration,
    cols: width,
    rows: height,
  };
}

export function castDuration(recording) {
  if (!recording || typeof recording !== "object") return 0;
  if (typeof recording.duration === "number" && Number.isFinite(recording.duration)) {
    return Math.max(0, recording.duration);
  }
  if (Array.isArray(recording.events) && recording.events.length > 0) {
    return Math.max(0, recording.events[recording.events.length - 1].time || 0);
  }
  return 0;
}
