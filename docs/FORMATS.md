# Output Formats

`termrec` replays recorded terminal streams through an internal VT100/xterm screen buffer supporting 16-color, 256-color, 24-bit RGB, UTF-8 box-drawing glyphs, and alternate screen buffers (`?1049h`/`?1049l`), then encodes deduplicated keyframes into your chosen format.

| Format | Extension | Resolution | GitHub README | Best Use Case |
| --- | --- | --- | --- | --- |
| Animated SVG | `.svg` | Infinite vector | Native (`<img>`, zero JS) | Documentation, READMEs, crisp dark/light adaptive demos |
| Animated WebP | `.webp` | HiDPI 1x / 2x lossless | Native (`<img>`) | High-resolution raster sharing with smaller size than GIF |
| Animated GIF89a | `.gif` | HiDPI 1x / 2x raster | Native (`<img>`) | Universal fallback for legacy viewers and chat tools |
| Asciicast v2 | `.cast` | Lossless text events | N/A (source archive) | Archiving sessions and re-rendering to multiple themes or formats |

## Animated SVG Details

Animated SVG files use pure CSS `@keyframes` step intervals with zero `<script>` tags, keeping them compatible with GitHub's image sanitizer and modern browsers. Adjacent cells sharing the same style are merged into single `<text>` spans so multi-second demos stay compact.

## GIF89a and WebP Details

GIF89a encoding runs purely in `up` using a built-in 8x16 monospace bitmap font, a 256-color theme-seeded palette, Netscape infinite looping, and a variable-width LZW compressor. Animated WebP builds HiDPI frames and encodes lossless `VP8X`/`ANIM`/`ANMF` WebP containers via `ffmpeg` (`libwebp_anim`) when present, with a valid RIFF/WEBP fallback when `ffmpeg` is not installed.
