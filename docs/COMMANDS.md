# Command Reference

`termrec` provides focused subcommands for live interactive recording, scripted capture, re-rendering, and cast inspection.

## Commands

| Command | Description |
| --- | --- |
| `termrec record [out] [-c cmd]` | Record a live PTY session to `.svg`, `.gif`, `.webp`, or `.cast` (alias: `rec`) |
| `termrec render <in.cast> <out>` | Re-render a saved `.cast` file with any theme, speed, frame rate, or format |
| `termrec mark <file.cast> <sec> <label>` | Add, list (`--list`), or clear (`--clear`) timeline chapter markers (`"m"` events) |
| `termrec detect` | Print the detected terminal theme, colors, font family, and font size |
| `termrec themes` | List built-in color presets |
| `termrec inspect <file.cast>` | Print dimensions, output/input/resize/marker counts, file size, duration, and theme metadata |
| `termrec completion <bash\|zsh\|fish\|pwsh>` | Print shell tab-completion script for Bash, Zsh, Fish, or PowerShell |
| `termrec help` | Print usage summary |
| `termrec version` | Print version |

When `termrec record` is called without an output path, it saves to `termrec-YYYYMMDD-HHMMSS.svg` (or matches the extension passed to `--format`).

## Recording and Rendering Options

| Flag | Default | Description |
| --- | --- | --- |
| `-o, --output <path>` | auto timestamped | Explicit output file path |
| `-c, --cmd <command>` | `$SHELL` | Command to execute inside the PTY |
| `--ctrl-c <stop\|forward>` | `stop` | Stop recording cleanly on `Ctrl+C`, or forward single `Ctrl+C` to child and stop on double `Ctrl+C` / `Ctrl+D` / `exit` |
| `--max-idle <sec>` | `2.0` | Cap idle pauses in seconds (`0` disables idle capping; alias: `--idle-time-limit`) |
| `--record-input` | false | Record raw stdin keystroke and IME events (`"i"`) in `.cast` files (alias: `--stdin`) |
| `--redact` | false | Auto-mask API keys, Bearer/JWT tokens, AWS/GCP keys, `ghp_`/`sk-` secrets, URL credentials, and password prompts |
| `--redact-pattern <regex>` | none | Repeatable custom regex pattern whose matches are masked as `[REDACTED]` |
| `--mark <sec:label>` | none | Repeatable timeline chapter marker (`m` event) attached during `record` or `render` |
| `--fps <n>` | `30` | Target keyframe cadence from `5` to `60` |
| `--script <file>` | none | Record commands line-by-line (including multi-line `<< 'EOF'` heredocs) from a script file inside a real PTY |
| `--prompt <text>` | `$ ` | Prompt prefix used in scripted mode |
| `--typing-speed <cps>` | `18` | Scripted typing speed in characters per second (overrides `--typing-delay`) |
| `--typing-delay <ms>` | `55` | Scripted per-character typing delay in milliseconds (`5` to `2000`) |
| `--step-pause <ms>` | `900` | Pause duration after each scripted command in milliseconds (`0` to `10000`) |
| `--split <h\|v>` | none | Record multiple panes side-by-side (`h`) or stacked (`v`) in concurrent PTYs |
| `--layout <expr\|file.json>` | none | Compound split layout expression (such as `h(0,v(1,2))` or `h:0.4(0,v:0.6(1,2))`) or JSON layout file |
| `--pane <[title::]cmd>` | none | Repeatable pane specification with optional header title (`Title::command`) |
| `--theme <name\|auto>` | `auto` | Theme preset or automatic terminal detection |
| `--cols <n> --rows <n>` | current TTY or `80x24` | Virtual terminal dimensions (locks size and disables `SIGWINCH` resize tracking) |
| `--font <face>` | detected | Override monospace font family |
| `--font-size <px>` | detected (`14`) | Override font size (`10` to `28`) |
| `--scale <1\|2>` | `2` | Pixel scale factor for GIF and WebP output |
| `--speed <float>` | `1.0` | Playback speed multiplier |
| `--title <text>` | empty | Title displayed in the minimal window header |
| `--format <svg\|gif\|webp\|cast>` | from extension | Explicit output format override |
| `--no-chrome` | false | Render without the top window header bar |
| `--save-cast <path>` | none | Also save a lossless RFC 8259 asciicast v2 `.cast` file |
| `-q, --quiet` | false | Suppress live stdout passthrough during recording |
| `--no-color` / `--color` | auto | Force CLI status output color off or on |

## Split-View Layouts

Record multiple concurrent PTY panes in one synchronized canvas using `--split` for simple layouts or `--layout` for compound nested layouts:

- `--split h` or `--split v`: evenly divides the canvas horizontally or vertically across all `--pane` entries.
- `--layout "<expr>"`: nests horizontal (`h`) and vertical (`v`) splits with optional ratio prefixes and zero-based pane indices, such as `h:0.46(0,v:0.5(1,2))` or `v(h(0,1),h(2,3))`.
- `--layout layout.json`: loads a JSON tree with `split` (`"h"` or `"v"`), optional `ratio`, and `children` containing nested splits or leaf panes (`{"title": "Server", "cmd": "./server"}`).

Combine `--save-cast` with split-view recording to re-render the synchronized multi-pane canvas in any theme or format via `termrec render`.

For live shell usage, IME input handling, and `Ctrl+C` stop workflows, see the [Interactive Recording Guide](./INTERACTIVE_RECORDING.md).


## `termrec upgrade`

Check for newer CLI releases or upgrade `termrec` in place (downloads the matching prebuilt tarball, verifies `SHA256SUMS.txt`, and atomically replaces the binary).

```bash
termrec upgrade [--check] [-v|--version <ver>] [--force] [--from-source] [--dry-run] [--pre] [--json]
```

See [`docs/UPGRADING.md`](./UPGRADING.md) for environment variables and auto-update check behavior.
