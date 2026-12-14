<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="320" alt="termrec logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="320" alt="termrec logo" />
</p>

<p align="center">
  TUI-native terminal recorder written in <a href="https://github.com/KennethanCeyer/up">up</a>, exporting pure-CSS animated SVG, GIF89a, and animated WebP with automatic theme and font detection.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/termrec/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/termrec/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="https://github.com/KennethanCeyer/termrec/releases"><img src="https://img.shields.io/github/v/release/KennethanCeyer/termrec?style=flat&label=release&labelColor=222222&color=555555" alt="Release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/termrec?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://github.com/KennethanCeyer/up"><img src="https://img.shields.io/badge/built%20with-up-555555?style=flat&labelColor=222222" alt="Built with up" /></a>
</p>

`termrec` captures live interactive terminal sessions and command runs directly inside a [pseudo-terminal](https://en.wikipedia.org/wiki/Pseudoterminal) (PTY). It works over SSH, inside headless CI, in [WSL](https://github.com/microsoft/WSL), and across full-screen [TUI](https://en.wikipedia.org/wiki/Text-based_user_interface) applications that use alternate screen buffers, [24-bit color](https://en.wikipedia.org/wiki/ANSI_escape_code#24-bit), and multibyte [IME](https://en.wikipedia.org/wiki/Input_method) input.

Before rendering, `termrec` inspects your active terminal configuration to match your real background, foreground, [ANSI](https://en.wikipedia.org/wiki/ANSI_escape_code) palette, and font settings across [iTerm2](https://github.com/gnachman/iTerm2), [Windows Terminal](https://github.com/microsoft/terminal), [PuTTY](https://en.wikipedia.org/wiki/PuTTY), [upterm](https://github.com/KennethanCeyer/upterm), and live [OSC](https://en.wikipedia.org/wiki/ANSI_escape_code#OSC_(Operating_System_Command)_sequences)-capable terminals.

![termrec demo](./docs/assets/demo_dark.svg#gh-dark-mode-only)
![termrec demo](./docs/assets/demo_light.svg#gh-light-mode-only)

## Installation

Install `termrec` in one command with `curl` or `wget`. The installer clones `KennethanCeyer/termrec`, compiles an optimized binary with the [`up`](https://github.com/KennethanCeyer/up) compiler, and installs it to `~/.local/bin/termrec`.

```bash
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/termrec/main/install.sh | sh
```

With `wget`:

```bash
wget -qO- https://raw.githubusercontent.com/KennethanCeyer/termrec/main/install.sh | sh
```

To choose a custom install directory or pin a release tag, set `TERMREC_INSTALL_DIR` or `TERMREC_REF` (for example `curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/termrec/main/install.sh | TERMREC_REF=v0.2.0 sh`).

To build manually from a local clone instead:

```bash
git clone https://github.com/KennethanCeyer/termrec.git
cd termrec
up build -O2 -o ~/.local/bin/termrec src/main.up
```

## Live Interactive Recording

Run `termrec record` to start recording your interactive shell right away, type commands normally, and press `Ctrl+C` (or `Ctrl+D` / `exit`) to stop and save the session.

```bash
termrec record
termrec record demo.svg --title "live session"
termrec record demo.webp --ctrl-c forward --save-cast session.cast
```

When you omit an output filename, `termrec` writes a timestamped file (`termrec-YYYYMMDD-HHMMSS.svg`) in the current directory. Raw stdin bytes are forwarded atomically to the inner pseudo-terminal, preserving Korean Hangul, Japanese, and Chinese IME composition steps, combining marks, [ZWJ](https://en.wikipedia.org/wiki/Zero-width_joiner) emoji, arrow-key edits, and actual typing cadence. Use `--ctrl-c forward` when you want a single `Ctrl+C` to cancel a foreground command inside the shell and stop recording via `exit`, `Ctrl+D`, or double `Ctrl+C`.

See the [Interactive Recording Guide](./docs/INTERACTIVE_RECORDING.md) for full details on live controls, IME behavior, resize handling, and timing flags.

## Recording Single Commands and Scripts

Check what theme, colors, and font `termrec` automatically detects from your current terminal, or record a single command directly into SVG, GIF, or WebP.

```bash
termrec detect
termrec record demo.svg -c "upped doctor"
termrec record demo.gif -c "ls -la --color=always" --scale 2
```

For reproducible documentation demos, write one command per line in a script file and let `termrec` animate UTF-8 typing while executing every command inside a real PTY.

```bash
termrec record walkthrough.svg --script demo.script --cols 78 --rows 22
```

Lines beginning with `#` are ignored, and `:clear` resets the screen between sections.

## Lossless Casts and Re-Rendering

Save a lossless [RFC 8259](https://datatracker.ietf.org/doc/html/rfc8259) [asciicast v2](https://github.com/asciinema/asciinema) `.cast` recording alongside your export so you can change themes, playback speed, frame rate, or output format later without re-running the session. Add `--record-input` to keep raw keystroke and IME input events in the archive.

```bash
termrec record demo_dark.svg --theme minimal-dark --save-cast session.cast --record-input
termrec inspect session.cast
termrec render session.cast demo_light.svg --theme minimal-light
termrec render session.cast demo.webp --theme nord --scale 2
```

## Embedding High-Resolution Animations on GitHub

For GitHub `README.md` pages, animated SVG is the sharpest and smallest option. `termrec` generates pure CSS [`@keyframes`](https://developer.mozilla.org/en-US/docs/Web/CSS/@keyframes) SVGs with zero JavaScript, so they animate inside standard Markdown image tags at any zoom level. Pair a dark and light render to match each reader's GitHub theme automatically.

```markdown
![demo](./docs/assets/demo_dark.svg#gh-dark-mode-only)
![demo](./docs/assets/demo_light.svg#gh-light-mode-only)
```

When a raster format is required for social posts, issue comments, or slide decks, export with [WebP](https://en.wikipedia.org/wiki/WebP) (`.webp`) or [GIF89a](https://en.wikipedia.org/wiki/GIF) (`.gif`) and `--scale 2` for crisp HiDPI text.

## Security and Limitations

> [!WARNING]
> **Review recordings before sharing.** `termrec` records every visible byte written to the pseudo-terminal (and raw stdin when `--record-input` is enabled), including environment variables, API keys, tokens, hostnames, and local file paths if they appear on screen.

`termrec` does not automatically redact secrets or personal identifiers from captured output. Always inspect generated `.cast`, `.svg`, `.gif`, and `.webp` files before committing them to public repositories or sharing them externally. In addition, `termrec` is built on the experimental `up` toolchain and is provided as-is without warranty; you are responsible for managing the execution environment and verifying recorded outputs.

## Further Reading

See the [Interactive Recording Guide](./docs/INTERACTIVE_RECORDING.md) for live shell recording and IME details, the [Command Reference](./docs/COMMANDS.md) for all flags, the [Theme and Font Detection Guide](./docs/THEMES.md) for supported terminal interfaces, and the [Output Formats Guide](./docs/FORMATS.md) for details on SVG, GIF89a, WebP, and `.cast` files.

## License

Released under the [Apache License 2.0](LICENSE).
