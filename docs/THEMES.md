# Theme and Font Detection

When `--theme auto` is active (the default), `termrec` inspects the surrounding terminal environment in priority order so recordings match what you actually see on screen.

## Supported Terminal Interfaces

| Terminal | Sources Checked | Extracted Fields |
| --- | --- | --- |
| upterm | `TERMREC_UPTERM_CONFIG`, `~/.config/upterm/config.json`, `~/.upterm/theme.json` | Background, foreground, cursor, 16-color palette, font family, font size |
| iTerm2 | `TERMREC_ITERM_PROFILE`, `~/Library/Application Support/iTerm2/DynamicProfiles/*.json` | Background, foreground, cursor, ANSI 0..15 RGB components, Normal Font face and size |
| PuTTY | `TERMREC_PUTTY_SESSION`, `~/.putty/sessions/Default%20Settings` | `Colour0`, `Colour2`, `Colour5`, `Colour6..Colour21`, `Font`, `FontHeight` |
| Windows Terminal | `TERMREC_WT_SETTINGS`, `WT_PROFILE_ID`, native and WSL `LocalState/settings.json` | Active profile `colorScheme`, matched `schemes[]` colors, per-profile color overrides, `font.face`, `font.size` |
| Live TTY (OSC) | OSC 10 (foreground), OSC 11 (background), OSC 12 (cursor) queries | Exact runtime RGB colors when attached to an interactive terminal |
| Environment fallback | `COLORFGBG` | Light or dark polarity selection |

Set `TERMREC_NO_OSC=1` to skip live OSC escape queries in restricted or non-standard terminals, or `TERMREC_WT_SETTINGS=none` to disable Windows Terminal auto-discovery on WSL.

## Built-In Presets

Pass any preset name with `--theme <name>` to override auto-detection:

- `minimal-dark`: Pure dark canvas (`#000000` background, `#ffffff` foreground)
- `minimal-light`: Clean light canvas (`#ffffff` background, `#101216` foreground)
- `nord`: Cool muted slate palette (`#2e3440` background, `#d8dee9` foreground)
- `dracula`: Vivid dark palette (`#282a36` background, `#f8f8f2` foreground)
- `tokyo-night`: Deep indigo dark palette (`#1a1b26` background, `#c0caf5` foreground)
