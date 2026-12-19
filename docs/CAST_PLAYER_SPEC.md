# termrec .cast Playback Specification

This specification defines the `.cast` file format, terminal emulation rules, idle time clamping, playback state machine, and public API contracts shared across `termrec`, the `@kennethanceyer/termrec-player` JavaScript/TypeScript package, and the native `up` player module (`src/player.up`).

## 1. File Format (Asciicast v2 NDJSON)

A `.cast` file is a UTF-8 newline-delimited JSON (NDJSON) stream. Line 1 is a JSON object header. Every subsequent non-empty line is a 3-element JSON array representing one timed terminal event. Control bytes below `0x20` are encoded using RFC 8259 JSON escapes (`\n`, `\r`, `\t`, or `\u00xx`), and `\uXXXX` sequences including UTF-16 surrogate pairs must be decoded into standard Unicode code points.

### 1.1 Header Object

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `version` | integer | Yes | `2` | Format version. Must equal `2`. |
| `width` | integer | Yes | `80` | Initial terminal column count (`>= 1`). |
| `height` | integer | Yes | `24` | Initial terminal row count (`>= 1`). |
| `timestamp` | integer | No | `0` | Unix epoch start timestamp in seconds. |
| `idle_time_limit` | float | No | `0` | Maximum allowed gap in seconds between consecutive events (`<= 0` disables clamping). |
| `title` | string | No | `""` | Human-readable session title. |
| `theme` | object | No | `{}` | Color and font metadata. |
| `font` | object or string | No | `{}` | Optional standalone font metadata (`{ family, size }` or family name string). |

`termrec` emits `theme` with the following keys and also accepts standard asciinema `theme` fields (`fg`, `bg`, `palette` as a colon-delimited hex string or 16-item array):

```json
{
  "version": 2,
  "width": 80,
  "height": 24,
  "timestamp": 1735689600,
  "idle_time_limit": 2.0,
  "title": "demo",
  "theme": {
    "name": "minimal-dark",
    "bg": "#000000",
    "fg": "#ffffff",
    "fontFamily": "Roboto Mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
    "fontSize": 14,
    "palette": ["#111111", "#ef4444", "#22c55e", "#eab308", "#60a5fa", "#c084fc", "#22d3ee", "#e5e7eb", "#6b7280", "#f87171", "#4ade80", "#facc15", "#93c5fd", "#d8b4fe", "#67e8f9", "#ffffff"]
  },
  "font": {
    "family": "Roboto Mono",
    "size": 14
  }
}
```

When both `font` and `theme.fontFamily` / `theme.fontSize` are present, explicit values in `font` take precedence over `theme`, which in turn overrides the active preset default.

### 1.2 Event Tuples

Each event line is a JSON array with three elements:

```json
[time, code, data]
```

| Index | Field | Type | Description |
| --- | --- | --- | --- |
| `0` | `time` | float | Elapsed timestamp in seconds from session start (`>= 0`). |
| `1` | `code` | string | Event type: `"o"` (output), `"i"` (input), or `"r"` (resize). |
| `2` | `data` | string | Payload string for the event. |

Event codes behave as follows:

- `"o"`: Terminal stdout/stderr stream chunk fed directly into the VT/ANSI screen emulator.
- `"i"`: Recorded user stdin chunk. Stored in the parsed event stream for inspection, ignored during visual screen replay.
- `"r"`: Terminal resize formatted as `"<cols>x<rows>"` (for example `"120x40"`). Updates the emulator grid dimensions at that timestamp.

Blank lines are skipped. Malformed event lines that fail tuple parsing are ignored rather than aborting playback.

## 2. Idle Time Clamping

Long pauses in recorded sessions degrade interactive playback. When `idle_time_limit` is set to a positive number `L` in the header (or overridden by a positive runtime `idleTimeLimit` option), the parser normalizes event timestamps monotonically as follows:

1. Initialize `prevRaw = 0.0` and `clampedTime = 0.0`.
2. For each parsed event with raw timestamp `rawTime`:
   - Compute `raw = max(0.0, rawTime)`.
   - Compute `delta = max(0.0, raw - prevRaw)`.
   - If `L > 0` and `delta > L`, set `delta = L`.
   - Set `clampedTime = clampedTime + delta`.
   - Set `prevRaw = max(prevRaw, raw)`.
   - Store `clampedTime` as the event timestamp.

Runtime `idleTimeLimit` overrides the header `idle_time_limit` when provided. Setting `idleTimeLimit` to `0` or a negative value disables clamping even if the header specifies a limit.

## 3. Terminal Emulation and ANSI Rendering

Consistent rendering across web players and native `up` consumers requires shared terminal control handling and SGR attribute resolution.

### 3.1 Control Characters and Cursor Sequences

The emulator maintains a `cols x rows` character grid, cursor coordinates `(cursorRow, cursorCol)`, `cursorVisible` flag, active SGR state, saved cursor state, and an alternate screen buffer.

| Sequence | Behavior |
| --- | --- |
| `\r` (CR) | Move cursor to column `0` of the current row. |
| `\n` (LF) | Advance cursor down one row; scroll up by one line if at bottom row. |
| `\r\n` (CRLF) | Move to column `0` and advance down one row. |
| `\b` (BS) | Move cursor left by one column if `cursorCol > 0`. |
| `\t` (TAB) | Advance cursor to next 8-column tab stop, clamped to `cols - 1`. |
| `\x1b[H`, `\x1b[row;colH`, `\x1b[row;colf` | Move cursor to 1-based `(row, col)`, defaulting to `(1, 1)`, clamped to screen bounds. |
| `\x1b[nA` / `B` / `C` / `D` | Move cursor up / down / right / left by `n` cells (default `1`), clamped to bounds. |
| `\x1b[nE` / `F` | Move cursor down / up `n` rows and set column to `0`. |
| `\x1b[nG` / `\x1b[nd` | Set 1-based column (`G`) or row (`d`). |
| `\x1b[0J` / `1J` / `2J` / `3J` | Erase from cursor to end (`0`), start to cursor (`1`), or entire display (`2`, `3`). |
| `\x1b[0K` / `1K` / `2K` | Erase from cursor to end of line (`0`), start of line to cursor (`1`), or entire line (`2`). |
| `\x1b[s`, `\x1b[u`, `\x1b7`, `\x1b8` | Save and restore cursor position and active SGR attributes. |
| `\x1b[?25h` / `\x1b[?25l` | Show or hide the terminal cursor. |
| `\x1b[?1049h` / `\x1b[?1049l` | Switch to alternate screen buffer and restore primary screen buffer on exit. |
| `\x1b]...(\x07\|\x1b\\)` | OSC sequences (such as window title updates) are consumed silently without printing. |
| `\x1b(B` (and `\x1b)` / `*` / `+`) | Charset designation sequences are skipped cleanly across chunk boundaries. |
| `\x1bc` | Full terminal reset (clear screen, reset cursor, reset SGR state, exit alternate screen). |

Parser state persists across event chunk boundaries so escape sequences split between two `"o"` events decode accurately.

### 3.2 ANSI SGR Attributes and Color Resolution

SGR sequences (`\x1b[<params>m`, empty parameter treated as `0`) update text formatting attributes:

| Code | Effect |
| --- | --- |
| `0` | Reset foreground, background, and all text attributes. |
| `1` / `2` / `3` / `4` / `7` | Enable bold, dim, italic, underline, or inverse video. |
| `22` / `23` / `24` / `27` | Disable bold+dim (`22`), italic (`23`), underline (`24`), or inverse (`27`). |
| `30`..`37` | Standard foreground ANSI palette index `0`..`7`. |
| `39` | Reset foreground to theme default. |
| `40`..`47` | Standard background ANSI palette index `0`..`7`. |
| `49` | Reset background to theme default. |
| `90`..`97` | Bright foreground ANSI palette index `8`..`15`. |
| `100`..`107` | Bright background ANSI palette index `8`..`15`. |
| `38;5;n` / `48;5;n` | 256-color foreground or background index `n` (`0`..`255`). |
| `38;2;r;g;b` / `48;2;r;g;b` | 24-bit RGB truecolor foreground or background (`0`..`255` per channel). |

256-color index resolution uses the active theme palette for indices `0`..`15`, the 6x6x6 color cube with channel levels `[0, 95, 135, 175, 215, 255]` for indices `16`..`231`, and the 24-step grayscale ramp `8 + (n - 232) * 10` for indices `232`..`255`.

### 3.3 Built-in Theme Presets

All players support the five built-in `termrec` themes:

- `minimal-dark` (alias `dark`): `#000000` background, `#ffffff` foreground, `#111111` surface, `#262626` hairline border
- `minimal-light` (alias `light`): `#ffffff` background, `#101216` foreground, `#fafafa` surface, `#eaeaea` hairline border
- `nord`: `#2e3440` background, `#d8dee9` foreground
- `dracula`: `#282a36` background, `#f8f8f2` foreground
- `tokyo-night`: `#1a1b26` background, `#c0caf5` foreground

### 3.4 Safe HTML Rendering

When rendering terminal text or screen buffers to HTML (`renderAnsiToHtml` and emulator `toHtml`), every literal character must escape `&`, `<`, `>`, `"`, and `'` before wrapping styled segments in `<span style="...">...</span>`. Non-SGR escape sequences are stripped so raw terminal control bytes never leak into HTML output.

## 4. Playback Controls and State Machine

A player maintains the current playback time `currentTime` (`0 <= currentTime <= duration`), `playing` state (`bool`), playback `speed` multiplier (`> 0`, default `1.0`), active `theme`, and cursor index into the event list.

| Control | Behavior |
| --- | --- |
| `play()` | Starts advancing playback time. If already at the end (`isFinished()`), resets to `0.0` before playing. |
| `pause()` | Stops advancing playback time without altering `currentTime` or screen state. |
| `seek(timeSec)` | Clamps `timeSec` into `[0.0, duration]`, resets the emulator to initial header dimensions, and replays all `"o"` and `"r"` events with `event.time <= timeSec`. |
| `step(deltaSec)` | Advances `currentTime` by `max(0, deltaSec) * speed`, clamped to `duration`, and feeds all newly elapsed events incrementally. |
| `reset()` | Resets `currentTime` to `0.0`, restores initial header dimensions, clears screen state, and sets `playing = false`. |
| `setSpeed(speed)` | Updates playback speed multiplier (must be `> 0`; common presets are `0.5`, `1`, and `2`). |
| `setTheme(theme)` | Switches the active theme by preset name or theme object and re-renders the current frame using the new palette. |
| `isFinished()` | Returns `true` when all events have been applied and `currentTime >= duration`. |

## 5. Cross-Language Public API Contracts

The JavaScript/TypeScript npm package (`@kennethanceyer/termrec-player`) and the native `up` module (`src/player.up`) expose aligned data structures and operations so recordings behave identically across browser embeds, Node tools, and native binaries.

### 5.1 Data Model Mapping

| Concept | JavaScript / TypeScript (`@kennethanceyer/termrec-player`) | Native `up` (`src/player.up`) |
| --- | --- | --- |
| Header | `CastHeader` (`version`, `width`, `height`, `timestamp`, `idleTimeLimit`, `title`, `theme`, `font`) | `CastHeader` (`version`, `width`, `height`, `timestamp`, `idleTimeLimit`, `title`, `themeName`, `themeBg`, `themeFg`, `fontFamily`, `fontSize`) |
| Event | `CastEvent` (`time: number`, `code: "o" \| "i" \| "r"`, `data: string`) | `CastEvent` (`time: float`, `code: str`, `data: str`) |
| Recording | `CastRecording` (`header`, `events`, `duration`, `cols`, `rows`) | `CastRecording` (`header`, `events`, `duration`) |

### 5.2 Function and Class Mapping

| Operation | JavaScript / TypeScript | Native `up` |
| --- | --- | --- |
| Parse NDJSON text | `parseCast(input, options?) -> CastRecording` | `parseCast(text: str) -> CastRecording` |
| Total duration | `recording.duration` / `castDuration(recording)` | `castDuration(rec: CastRecording) -> float` |
| Render frame at timestamp | `castFrameAt(recording, timeSec, options?)` | `castFrameAt(rec: CastRecording, timeSec: float) -> str` |
| Stateful player | `createCastPlayerEngine(recording, options?)` | `CastPlayer(rec: CastRecording)` |
| Player methods | `play()`, `pause()`, `seek(t)`, `step(dt)`, `reset()`, `setSpeed(s)`, `setTheme(th)`, `isFinished()` | `play()`, `pause()`, `seek(t)`, `step(dt)`, `reset()`, `setSpeed(s)`, `setTheme(name)`, `isFinished()` |
| ANSI HTML helper | `renderAnsiToHtml(text, options?) -> string` | N/A (terminal / SVG / WebP / GIF encoders) |
| Terminal emulator | `createTerminalEmulator(cols, rows, options?)` | `VtScreen(cols, rows, theme)` in `src/vt.up` |
| Interactive web mount | `mountTermrecPlayer(container, cast, options?)` and `TermrecPlayer` | N/A |

### 5.3 Native `up` Quick Example

```up
import file
import parseCast, castFrameAt, CastPlayer from player

func main() {
    rec = parseCast(file.readAll("demo.cast"))
    print(castFrameAt(rec, 2.0))

    p = CastPlayer(rec)
    p.setTheme("minimal-light")
    p.play()
    print(p.step(0.5))
}
```

## 6. Web Player UI Requirements

Interactive browser mounts created by `mountTermrecPlayer` follow the flat monochrome aesthetic of `termrec`:

- Adaptive Light (`#ffffff` canvas, `#101216` ink, `#eaeaea` hairline border) and Dark (`#000000` canvas, `#ffffff` ink, `#262626` hairline border) themes via `data-theme="light"` and `data-theme="dark"`.
- Zero drop shadows (`box-shadow: none`, no `drop-shadow`, no `text-shadow`) and zero emojis in controls or labels.
- `Roboto Mono` monospace font for terminal cells and `font-feature-settings: "tnum"` on elapsed/total timestamps and speed indicators.
- Built-in interactive controls: play/pause toggle, timeline scrubber, speed selector (`0.5x`, `1x`, `2x`), elapsed/total clock, and plain-text copy button.
