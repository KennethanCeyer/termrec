# Interactive Recording Guide

`termrec record` launches your interactive shell inside a pseudo-terminal, mirrors your live terminal session in real time, and saves everything between launch and exit as an animated SVG, GIF89a, WebP, or asciicast v2 `.cast` file.

## Quick Start

Run `termrec record` with no arguments to start recording your default shell immediately.

```bash
termrec record
```

When you omit an output path, `termrec` generates a timestamped SVG filename in the current working directory (`termrec-YYYYMMDD-HHMMSS.svg`). You can also specify a path or format explicitly.

```bash
termrec record demo.svg
termrec record -o session.webp --scale 2
termrec record --format cast
```

Operate the terminal as you normally do: run commands, edit lines with arrow keys and backspace, switch into full-screen TUI tools, or type with an IME. Press `Ctrl+C`, press `Ctrl+D`, or run `exit` to finish recording and write the output file. Your outer terminal settings are restored automatically when recording ends.

## Stopping and Controlling Ctrl+C

By default (`--ctrl-c stop`), pressing `Ctrl+C` ends the recording cleanly, drains any pending terminal output, closes the inner shell, and writes the final file without leaving a broken terminal state.

When you plan to interrupt long-running commands inside the recorded session (for example stopping a dev server or `tail -f` with `Ctrl+C`), switch to forward mode.

```bash
termrec record demo.svg --ctrl-c forward
```

In `--ctrl-c forward` mode, a single `Ctrl+C` is forwarded directly to the foreground process inside the pseudo-terminal. To finish the recording in this mode, type `exit`, press `Ctrl+D`, or press `Ctrl+C` twice within 600 milliseconds. Sending `SIGTERM`, `SIGHUP`, or `SIGQUIT` also stops recording cleanly and saves all captured frames.

## IME and Unicode Input Fidelity

`termrec record` forwards raw stdin bytes atomically to the inner pseudo-terminal rather than splitting input through a single-byte ASCII key parser. Multibyte UTF-8 bursts, bracketed paste payloads, escape sequences, and IME pre-edit updates pass straight through to the shell and are captured exactly as echoed by the terminal.

The built-in VT100 emulator replays those streams with full Unicode width and line-editing accuracy:

- **IME composition and edits**: Korean Hangul syllable updates, Japanese kana-kanji conversions, and Chinese Pinyin edits that rely on double-column backspaces (`\b\b`), `CSI K` erase-line, `CSI P` delete-character, `CSI @` insert-character, and `CSI X` erase-character replay cleanly without leaving half-erased wide cells.
- **Combining clusters and emoji**: macOS NFD Hangul Jamo sequences, Japanese combining dakuten and handakuten marks, Latin combining diacritics, regional flag pairs, variation selectors, and ZWJ emoji sequences attach to their base cell without shifting subsequent columns.
- **Chunk-boundary reassembly**: Multibyte UTF-8 characters split across adjacent PTY read buffers are buffered and reassembled before decoding.
- **Exact grid alignment**: Animated SVG places wide glyphs at exact grid column offsets so mixed ASCII, Hangul, CJK, emoji, and the block cursor stay aligned across every frame. Animated WebP renders anti-aliased TrueType monospace and CJK/Hangul glyphs with geometric box-drawing borders and transparent rounded window chrome, while GIF89a synthesizes all 11,172 Hangul syllables and compatibility Jamo across 2-cell widths in addition to ASCII and box-drawing glyphs.

Make sure your shell locale uses UTF-8 (`LANG=en_US.UTF-8`, `LANG=ko_KR.UTF-8`, or `LANG=C.UTF-8`) so readline and full-screen TUI tools emit proper multibyte width updates.

## Capturing Input Events, Timing, and Lossless Casts

Save a lossless `.cast` file alongside your rendered animation whenever you want to re-render with another theme, playback speed, or format later. Add `--record-input` to include raw stdin events (`"i"`) alongside terminal output events (`"o"`).

```bash
termrec record demo.svg \
  --save-cast session.cast \
  --record-input \
  --max-idle 1.5 \
  --fps 30
```

Useful timing and capture flags:

| Flag | Default | Effect |
| --- | --- | --- |
| `--max-idle <sec>` | `2.0` | Caps long pauses between events (`0` disables idle capping) |
| `--fps <n>` | `30` | Target keyframe cadence between `5` and `60` frames per second |
| `--record-input` | false | Writes raw keystroke and IME input events (`"i"`) to `.cast` |
| `--save-cast <path>` | none | Saves a strict RFC 8259 asciicast v2 `.cast` archive alongside the export |
| `--speed <float>` | `1.0` | Multiplies playback speed during export |

Every saved `.cast` file escapes control bytes according to RFC 8259 while keeping UTF-8 text readable, so it interoperates with `termrec inspect`, `termrec render`, and external asciicast v2 players.

## Handling Terminal Resizes

When you do not pass `--cols` or `--rows`, `termrec record` matches your active terminal size on startup and forwards live `SIGWINCH` window resizes to the inner shell, recording `"r"` resize events in `.cast` archives.

Because SVG, GIF, and WebP use a fixed canvas size across all frames, pass explicit dimensions when recording directly for visual exports so layout remains consistent throughout the clip.

```bash
termrec record demo.svg --cols 80 --rows 24 --theme minimal-dark
```

## Inspecting and Re-Rendering a Recorded Session

Check dimensions, event counts, input event counts, resize counts, and duration with `termrec inspect`, then render the same `.cast` into any combination of theme and format.

```bash
termrec inspect session.cast
termrec render session.cast demo_dark.svg --theme minimal-dark
termrec render session.cast demo_light.svg --theme minimal-light
termrec render session.cast demo.webp --theme nord --scale 2
termrec render session.cast demo.gif --theme dracula --scale 2 --speed 1.25
```

Because re-rendering replays the exact recorded PTY byte stream through the VT100 emulator, the dark SVG, light SVG, GIF, and WebP outputs stay synchronized frame for frame with what appeared in your live terminal.
