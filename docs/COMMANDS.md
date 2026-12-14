# Command Reference

`termrec` provides focused subcommands for live interactive recording, scripted capture, re-rendering, and cast inspection.

## Commands

| Command | Description |
| --- | --- |
| `termrec record [out] [-c cmd]` | Record a live PTY session to `.svg`, `.gif`, `.webp`, or `.cast` (alias: `rec`) |
| `termrec render <in.cast> <out>` | Re-render a saved `.cast` file with any theme, speed, frame rate, or format |
| `termrec detect` | Print the detected terminal theme, colors, font family, and font size |
| `termrec themes` | List built-in color presets |
| `termrec inspect <file.cast>` | Print dimensions, output/input/resize event counts, duration, and theme metadata |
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

For live shell usage, IME input handling, and `Ctrl+C` stop workflows, see the [Interactive Recording Guide](./INTERACTIVE_RECORDING.md).
