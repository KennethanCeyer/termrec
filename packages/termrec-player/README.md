# @kennethanceyer/termrec-player

Zero-dependency asciicast v2 (`.cast`) parser, VT/ANSI screen emulator, and flat monochrome interactive terminal player for [termrec](https://github.com/KennethanCeyer/termrec).

## Install

```bash
npm install @kennethanceyer/termrec-player
```

## Quick Start (Browser)

Mount an interactive player into any DOM element with built-in play/pause, timeline scrubbing, `0.5x`/`1x`/`2x` speed switching, elapsed time readout, plain-text copy, and adaptive Light/Dark themes.

```js
import { mountTermrecPlayer } from "@kennethanceyer/termrec-player";

const castText = await fetch("/demo.cast").then((r) => r.text());

const player = mountTermrecPlayer(document.getElementById("player"), castText, {
  theme: "minimal-dark",
  speed: 1,
  autoplay: false,
});

player.play();
player.seek(2.5);
player.setTheme("minimal-light");
```

Call `player.destroy()` when removing the container to stop animation frames and detach event listeners.

## React and `.upx` Usage

Use `TermrecPlayer.bindRef` directly on a container element without any React peer dependency, or build a typed component with `TermrecPlayer.createComponent`.

```tsx
import * as React from "react";
import { TermrecPlayer } from "@kennethanceyer/termrec-player";

const Player = TermrecPlayer.createComponent(React);

export function Demo({ cast }: { cast: string }) {
  return <Player cast={cast} theme="minimal-dark" speed={1} />;
}
```

Or mount via a ref callback:

```tsx
<div ref={TermrecPlayer.bindRef(cast, { theme: "minimal-light" })} />
```

## Headless Parsing, Emulation, and ANSI HTML (Node / Edge)

All parser and terminal rendering utilities run without a DOM.

```ts
import {
  parseCast,
  castFrameAt,
  renderAnsiToHtml,
  createTerminalEmulator,
  createCastPlayerEngine,
} from "@kennethanceyer/termrec-player";

const recording = parseCast(castText, { idleTimeLimit: 2.0 });
const frame = castFrameAt(recording, 1.5, { theme: "minimal-dark" });
console.log(frame.text);

const safeHtml = renderAnsiToHtml("\x1b[1;32mready\x1b[0m <ok>");

const emu = createTerminalEmulator(80, 24);
emu.feed("\x1b[2J\x1b[Hhello\r\n");
console.log(emu.getPlainText());

const engine = createCastPlayerEngine(recording);
engine.play();
engine.step(1.0);
```

## API Summary

- `parseCast(input, options?)`: Parse asciicast v2 NDJSON header and `[time, "o" | "i" | "r", data]` events with optional `idleTimeLimit` clamping.
- `castDuration(recording)`: Return total duration in seconds.
- `castFrameAt(cast, timeSec, options?)`: Replay recording state up to `timeSec` and return plain text, lines, HTML, and cursor coordinates.
- `renderAnsiToHtml(text, options?)`: Escape HTML safely and convert ANSI SGR (16-color, 256-color, 24-bit RGB, bold, dim, italic, underline, inverse) into inline spans.
- `createTerminalEmulator(cols, rows, options?)`: Stateful VT/ANSI grid emulator supporting `\r`, `\n`, `\r\n`, cursor motion, clear display/line, SGR attributes, alternate screen buffer, and dynamic resize.
- `createCastPlayerEngine(cast, options?)`: Headless playback state machine (`play`, `pause`, `toggle`, `seek`, `step`, `reset`, `setSpeed`, `setTheme`, `isFinished`).
- `mountTermrecPlayer(container, cast, options?)`: Interactive Light/Dark flat monochrome DOM player.
- `createTermrecStyles()`: Return the player stylesheet string for SSR or custom style injection.
- `TermrecPlayer`: Convenience wrapper exposing `mount`, `createStyles`, `bindRef`, and `createComponent`.

See [CAST_PLAYER_SPEC.md](../../docs/CAST_PLAYER_SPEC.md) for the complete format and cross-language API specification.

## License

Apache-2.0
