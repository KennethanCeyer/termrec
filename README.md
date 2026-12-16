<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="76" alt="termrec icon" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="76" alt="termrec icon" />
</p>

<h1 align="center">termrec</h1>

<p align="center">
  Record your terminal session into animated WebP, GIF, or SVG.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/termrec/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/termrec/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="https://github.com/KennethanCeyer/termrec/releases"><img src="https://img.shields.io/github/v/release/KennethanCeyer/termrec?style=flat&label=release&labelColor=222222&color=555555" alt="Release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/termrec?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://github.com/KennethanCeyer/up"><img src="https://img.shields.io/badge/built%20with-up-555555?style=flat&labelColor=222222" alt="Built with up" /></a>
</p>

<p align="center">
  <img src="./docs/assets/hero_dark.webp#gh-dark-mode-only" width="720" alt="termrec live demo" />
  <img src="./docs/assets/hero_light.webp#gh-light-mode-only" width="720" alt="termrec live demo" />
</p>

## Install

```bash
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/termrec/main/install.sh | sh
```

<details>
<summary>Other install options (wget, custom path, build from source)</summary>

With `wget`:

```bash
wget -qO- https://raw.githubusercontent.com/KennethanCeyer/termrec/main/install.sh | sh
```

Pin a version or pick another directory:

```bash
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/termrec/main/install.sh | TERMREC_REF=v0.2.0 TERMREC_INSTALL_DIR=~/.local/bin sh
```

Build manually from a local clone with the [`up`](https://github.com/KennethanCeyer/up) compiler:

```bash
git clone https://github.com/KennethanCeyer/termrec.git
cd termrec
up build -O2 -o ~/.local/bin/termrec src/main.up
```

</details>

## Quick Start

Start recording your shell, run commands as usual, and press `Ctrl+C` (or `Ctrl+D` / `exit`) to save.

```bash
termrec record
```

Choose any format by file extension ([WebP](https://en.wikipedia.org/wiki/WebP) `.webp`, [GIF89a](https://en.wikipedia.org/wiki/GIF) `.gif`, SVG `.svg`, or [asciicast v2](https://github.com/asciinema/asciinema) `.cast`):

```bash
termrec record demo.webp
termrec record demo.svg --save-cast session.cast
termrec render session.cast demo_light.webp --theme minimal-light
```

## Features

Expand any section below to view the command and a live recording captured with `termrec`.

<details>
<summary>Live interactive recording (stop with Ctrl+C)</summary>

Run `termrec record`, operate your terminal normally, and press `Ctrl+C` when finished. Add `--ctrl-c forward` when you need `Ctrl+C` inside the session and want to stop via `exit`, `Ctrl+D`, or double `Ctrl+C`.

```bash
termrec record session.webp --save-cast session.cast
```

<img src="./docs/assets/feat_live_dark.webp#gh-dark-mode-only" width="720" alt="Live interactive recording" />
<img src="./docs/assets/feat_live_light.webp#gh-light-mode-only" width="720" alt="Live interactive recording" />

</details>

<details>
<summary>IME and Unicode typing (Korean, Japanese, Chinese, emoji)</summary>

Multibyte input, live [IME](https://en.wikipedia.org/wiki/Input_method) syllable composition, combining marks, and cursor edits are recorded directly as you type.

```bash
termrec record ime.webp --record-input --save-cast ime.cast
```

<img src="./docs/assets/feat_ime_dark.webp#gh-dark-mode-only" width="720" alt="IME and Unicode typing" />
<img src="./docs/assets/feat_ime_light.webp#gh-light-mode-only" width="720" alt="IME and Unicode typing" />

</details>

<details>
<summary>Automatic terminal detection and theme re-rendering</summary>

`termrec` reads your active terminal colors and font automatically across [iTerm2](https://github.com/gnachman/iTerm2), [Windows Terminal](https://github.com/microsoft/terminal), [PuTTY](https://en.wikipedia.org/wiki/PuTTY), and [upterm](https://github.com/KennethanCeyer/upterm), and lets you re-render any saved `.cast` into built-in presets such as `minimal-dark`, `minimal-light`, `nord`, `dracula`, and `tokyo-night`.

```bash
termrec themes
termrec render session.cast out.webp --theme tokyo-night
```

<img src="./docs/assets/feat_themes_dark.webp#gh-dark-mode-only" width="720" alt="Themes and instant re-rendering" />
<img src="./docs/assets/feat_themes_light.webp#gh-light-mode-only" width="720" alt="Themes and instant re-rendering" />

</details>

<details>
<summary>Scripted demos and typing speed control for docs and CI</summary>

Write commands in a script file (with `#` comments, `:clear` screen breaks, and multi-line `<< 'EOF'` heredoc blocks for typing source files) to generate repeatable demos automatically. Scripted typing defaults to 55 ms per character (about 18 chars/sec) and can be tuned with `--typing-speed`, `--typing-delay`, `--step-pause`, or overall playback `--speed`.

```bash
# Default brisk readable typing (18 chars/sec, 55 ms/char)
termrec record walkthrough.webp --script demo.script --cols 70 --rows 12

# Control typing speed in chars/sec or per-character delay in ms
termrec record fast.svg --script demo.script --typing-speed 24 --step-pause 700
termrec record relaxed.svg --script demo.script --typing-delay 75 --step-pause 1200

# Scale overall playback speed when recording or re-rendering
termrec render session.cast faster.svg --speed 1.5
```

<img src="./docs/assets/feat_script_dark.webp#gh-dark-mode-only" width="720" alt="Scripted demos" />
<img src="./docs/assets/feat_script_light.webp#gh-light-mode-only" width="720" alt="Scripted demos" />

</details>

<details>
<summary>Split-view recording (horizontal, vertical, and compound layouts)</summary>

Record multiple terminals concurrently in one synchronized canvas with automatic Unicode box-drawing borders and junctions (`│`, `─`, `├`, `┤`, `┬`, `┴`, `┼`). Use `--split h` (side-by-side), `--split v` (top/bottom), or `--layout` for arbitrary nested splits via DSL expressions or JSON files.

```bash
# Horizontal split (left | right)
termrec rec split.webp --split h \
  --pane "Host A::upcom host --chat" \
  --pane "Client B::upcom join <CODE>"

# Vertical split (top / bottom)
termrec rec stacked.webp --split v \
  --pane "Server::./server" \
  --pane "Client::curl http://127.0.0.1:8080/health"

# Compound nested split (left pane + right column split top/bottom)
termrec rec compound.webp --layout "h:0.46(0,v:0.5(1,2))" \
  --pane "Server::./api-server --port 8080" \
  --pane "Client::./client.sh" \
  --pane "Monitor::./monitor.sh" \
  --save-cast compound.cast
```

Saving `--save-cast` produces a standard theme-adaptive `.cast` recording so `termrec render` can re-export the split view in any light or dark preset or format.

<img src="./docs/assets/feat_split_dark.webp#gh-dark-mode-only" width="720" alt="Split-view recording with compound nested layout" />
<img src="./docs/assets/feat_split_light.webp#gh-light-mode-only" width="720" alt="Split-view recording with compound nested layout" />

</details>

<details>
<summary>Full-screen TUI and 24-bit color capture</summary>

Full-screen [TUI](https://en.wikipedia.org/wiki/Text-based_user_interface) apps, progress bars, alternate screens, and [24-bit colors](https://en.wikipedia.org/wiki/ANSI_escape_code#24-bit) record cleanly and restore your main screen on exit.

```bash
termrec record tui.webp -c "./monitor.sh"
```

<img src="./docs/assets/feat_tui_dark.webp#gh-dark-mode-only" width="720" alt="Full-screen TUI capture" />
<img src="./docs/assets/feat_tui_light.webp#gh-light-mode-only" width="720" alt="Full-screen TUI capture" />

</details>

## Upgrading & Auto-Update

`termrec` includes a built-in `upgrade` command (SHA256-verified prebuilt release download with automatic `--from-source` fallback) and a non-intrusive, 24-hour cached background update check on `stderr` (automatically suppressed during `termrec record`, pipes, `--json`, and CI).

<p align="center">
  <img src="./docs/assets/upgrade-demo.svg" width="800" alt="termrec auto-update notice and upgrade demo" />
</p>

```bash
termrec upgrade --check       # check latest CLI release (ignores player-v* tags)
termrec upgrade               # upgrade in place with SHA256 verification
termrec upgrade --version 0.2.0
TERMREC_NO_UPDATE_CHECK=1 termrec themes   # disable auto-update notice
```

See the full guide in [`docs/UPGRADING.md`](./docs/UPGRADING.md).

## Guides

- [Interactive Recording Guide](./docs/INTERACTIVE_RECORDING.md): `Ctrl+C` modes, IME details, resize tracking, and timing flags
- [Command Reference](./docs/COMMANDS.md): all subcommands and CLI options
- [Theme and Font Detection](./docs/THEMES.md): supported terminals and color presets
- [Output Formats](./docs/FORMATS.md): WebP, GIF89a, SVG, and `.cast` details

> [!WARNING]
> Review recordings before sharing. `termrec` captures everything printed on screen (and raw input when `--record-input` is set) without redacting secrets, tokens, or local paths.

## Code signing policy

Free code signing provided by [SignPath.io](https://signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).

- **Committers and reviewers**: [@KennethanCeyer](https://github.com/KennethanCeyer)
- **Approvers**: [@KennethanCeyer](https://github.com/KennethanCeyer)
- **Privacy policy**: This program will not transfer any information to other networked systems unless specifically requested by the user or the person installing or operating it.

## License

Released under the [Apache License 2.0](LICENSE).
