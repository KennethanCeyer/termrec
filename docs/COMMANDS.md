# Command Reference

`termrec` uses short subcommands for recording, re-rendering, and inspecting terminal captures.

## Commands

| Command | Description |
| --- | --- |
| `termrec rec <out> [-c cmd]` | Record a PTY session to `.svg`, `.gif`, `.webp`, or `.cast` |
| `termrec render <in.cast> <out>` | Re-render a saved `.cast` file with a new theme, speed, or format |
| `termrec detect` | Print the detected terminal theme, colors, font family, and font size |
| `termrec themes` | List built-in color presets |
| `termrec inspect <file.cast>` | Print dimensions, event count, duration, and stored theme metadata |
| `termrec help` | Print usage summary |
| `termrec version` | Print version |

## Recording and Rendering Options

| Flag | Default | Description |
| --- | --- | --- |
| `-c, --cmd <command>` | `$SHELL` | Command to execute inside the PTY |
| `--script <file>` | none | Record commands line-by-line from a script file inside a real PTY |
| `--prompt <text>` | `$ ` | Prompt prefix used in scripted mode |
| `--theme <name\|auto>` | `auto` | Theme preset or automatic terminal detection |
| `--cols <n> --rows <n>` | current TTY or `80x24` | Virtual terminal dimensions |
| `--font <face>` | detected | Override monospace font family |
| `--font-size <px>` | detected (`14`) | Override font size (`10` to `28`) |
| `--scale <1\|2>` | `2` | Pixel scale factor for GIF and WebP output |
| `--speed <float>` | `1.0` | Playback speed multiplier |
| `--title <text>` | empty | Title displayed in the minimal window header |
| `--format <svg\|gif\|webp\|cast>` | from extension | Explicit output format override |
| `--no-chrome` | false | Render without the top window header bar |
| `--save-cast <path>` | none | Also save a lossless asciicast v2 `.cast` file |
| `-q, --quiet` | false | Suppress live stdout passthrough during recording |
| `--no-color` / `--color` | auto | Force CLI status output color off or on |
