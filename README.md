<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="320" alt="termrec logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="320" alt="termrec logo" />
</p>

<p align="center">
  TUI-native terminal recorder written in up, exporting pure-CSS animated SVG, GIF89a, and animated WebP with automatic theme and font detection.
</p>

`termrec` captures any TUI or command-line session directly inside a pseudo-terminal. It works over SSH, inside headless CI, in WSL, and across full-screen TUI applications that use alternate screen buffers and 24-bit color.

Before rendering, `termrec` inspects your active terminal configuration to match your real background, foreground, ANSI palette, and font settings across iTerm2, Windows Terminal, PuTTY, upterm, and live OSC-capable terminals.

![termrec demo](./docs/assets/demo_dark.svg#gh-dark-mode-only)
![termrec demo](./docs/assets/demo_light.svg#gh-light-mode-only)

## Installation

Install `termrec` in one command with `curl` or `wget`. The installer clones `KennethanCeyer/termrec`, compiles an optimized binary with the `up` compiler, and installs it to `~/.local/bin/termrec`.

```bash
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/termrec/main/install.sh | sh
```

With `wget`:

```bash
wget -qO- https://raw.githubusercontent.com/KennethanCeyer/termrec/main/install.sh | sh
```

To choose a custom install directory or pin a release tag, set `TERMREC_INSTALL_DIR` or `TERMREC_REF` (for example `curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/termrec/main/install.sh | TERMREC_REF=v0.1.0 sh`).

To build manually from a local clone instead:

```bash
git clone https://github.com/KennethanCeyer/termrec.git
cd termrec
up build -O2 -o ~/.local/bin/termrec src/main.up
```

## Getting Started

Check what theme, colors, and font `termrec` automatically detects from your current terminal.

```bash
termrec detect
```

Record a single command or an interactive shell directly into an animated SVG, GIF, or WebP file. The output format is inferred from the file extension.

```bash
termrec rec demo.svg -c "upped doctor"
termrec rec demo.gif -c "ls -la --color=always" --scale 2
termrec rec demo.webp --title "shell session"
```

When you omit `-c`, `termrec` launches your default shell inside a PTY and finishes recording as soon as you type `exit`.

## Recording Lossless Casts and Re-Rendering

Save a lossless asciicast v2 `.cast` recording alongside your export so you can change themes, playback speed, or output format later without re-running the session.

```bash
termrec rec demo_dark.svg -c "upped ls" --theme minimal-dark --save-cast session.cast
termrec render session.cast demo_light.svg --theme minimal-light
termrec render session.cast demo.webp --theme nord --scale 2
```

For reproducible documentation demos, write one command per line in a script file and let `termrec` animate typing while running every command inside a real PTY.

```bash
termrec rec walkthrough.svg --script demo.script --cols 78 --rows 22
```

Lines beginning with `#` are ignored, and `:clear` resets the screen between sections.

## Embedding High-Resolution Animations on GitHub

For GitHub `README.md` pages, animated SVG is the sharpest and smallest option. `termrec` generates pure CSS `@keyframes` SVGs with zero JavaScript, so they animate inside standard Markdown image tags at any zoom level. Pair a dark and light render to match each reader's GitHub theme automatically.

```markdown
![demo](./docs/assets/demo_dark.svg#gh-dark-mode-only)
![demo](./docs/assets/demo_light.svg#gh-light-mode-only)
```

When a raster format is required for social posts, issue comments, or slide decks, export with `.webp` or `.gif` and `--scale 2` for crisp HiDPI text.

## Security and Limitations

> [!WARNING]
> **Review recordings before sharing.** `termrec` records every visible byte written to the pseudo-terminal, including environment variables, API keys, tokens, hostnames, and local file paths if they appear on screen.

`termrec` does not automatically redact secrets or personal identifiers from captured output. Always inspect generated `.cast`, `.svg`, `.gif`, and `.webp` files before committing them to public repositories or sharing them externally. In addition, `termrec` is built on the experimental `up` toolchain and is provided as-is without warranty; you are responsible for managing the execution environment and verifying recorded outputs.

## Further Reading

See the [Command Reference](./docs/COMMANDS.md) for all flags, the [Theme and Font Detection Guide](./docs/THEMES.md) for supported terminal interfaces, and the [Output Formats Guide](./docs/FORMATS.md) for details on SVG, GIF89a, WebP, and `.cast` files.

## License

Released under the [Apache License 2.0](LICENSE).
