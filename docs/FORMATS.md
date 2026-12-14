# Output Formats

`termrec` replays recorded terminal streams through an internal VT100/xterm screen buffer supporting 16-color, 256-color, 24-bit RGB, Unicode wide characters (Hangul, CJK, emoji), combining grapheme clusters, readline CSI line editing, and alternate screen buffers (`?1049h`/`?1049l`), then encodes deduplicated keyframes into your chosen format.

| Format | Extension | Resolution | GitHub README | Best Use Case |
| --- | --- | --- | --- | --- |
| Animated SVG | `.svg` | Infinite vector | Native (`<img>`, zero JS) | Documentation, READMEs, crisp dark/light adaptive demos |
| Animated WebP | `.webp` | HiDPI 1x / 2x lossless | Native (`<img>`) | High-resolution raster sharing with smaller size than GIF |
| Animated GIF89a | `.gif` | HiDPI 1x / 2x raster | Native (`<img>`) | Universal fallback for legacy viewers and chat tools |
| Asciicast v2 | `.cast` | Lossless text events | N/A (source archive) | Archiving sessions and re-rendering to multiple themes or formats |

## Animated SVG Details

Animated SVG files use pure CSS `@keyframes` step intervals with zero `<script>` tags, keeping them compatible with GitHub's image sanitizer and modern browsers. Adjacent ASCII cells sharing the same style are merged into compact `<text>` runs, while double-width Unicode glyphs are placed at exact column coordinates so mixed ASCII, Hangul, CJK, emoji, and cursor blocks stay aligned.

## GIF89a and WebP Details

GIF89a encoding runs purely in `up` using a built-in 8x16 monospace bitmap font, built-in 2-cell Hangul syllable and Jamo synthesis, a 256-color theme-seeded palette, Netscape infinite looping, and a variable-width LZW compressor. Animated WebP renders 2x supersampled RGBA frames with anti-aliased TrueType monospace fonts (prioritizing Menlo/Meslo and CJK fallbacks), geometric Unicode box-drawing borders, and transparent rounded window chrome (`rx=10`) matching the SVG layout, then encodes lossless `VP8X`/`ANIM`/`ANMF` WebP containers with automatic fallback when system encoders are unavailable.

## Asciicast v2 Details

Saved `.cast` files follow strict RFC 8259 JSON line encoding, escaping control characters below `0x20` as `\u00xx` while keeping UTF-8 text intact. Recordings store output (`"o"`), optional raw input (`"i"` with `--record-input`), and live resize (`"r"`) events in chronological order, and `termrec render` can load both `termrec`-recorded casts and external asciinema `.cast` files containing `\uXXXX` or surrogate-pair escapes.
