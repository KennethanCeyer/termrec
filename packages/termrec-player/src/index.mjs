// @kennethanceyer/termrec-player
// Modular asciicast v2 & v3 parser, VT/ANSI emulator, and interactive flat monochrome terminal player.
export { BUILTIN_THEMES, SPEED_PRESETS, resolveTheme } from "./themes.mjs";
export { parseCast, castDuration, parseResizePayload } from "./parser.mjs";
export { extractMarkers, findActiveMarkerIndex, computeMarkerPct, formatClock } from "./markers.mjs";
export { renderAnsiToHtml, createTerminalEmulator, castFrameAt, createCastPlayerEngine } from "./vt-engine.mjs";
export { getSelectedTerminalText, computeResponsiveFontSize, renderCellsToCanvas } from "./renderer-canvas.mjs";
export { createTermrecStyles } from "./styles.mjs";
export { mountTermrecPlayer } from "./controls-ui.mjs";

import { createTermrecStyles } from "./styles.mjs";
import { mountTermrecPlayer } from "./controls-ui.mjs";

export const TermrecPlayer = Object.freeze({
  mount: mountTermrecPlayer,
  createStyles: createTermrecStyles,

  bindRef(cast, options = {}) {
    let activeHandle = null;
    return function refCallback(node) {
      if (activeHandle) {
        activeHandle.destroy();
        activeHandle = null;
      }
      if (node) {
        activeHandle = mountTermrecPlayer(node, cast, options);
        return () => {
          if (activeHandle) {
            activeHandle.destroy();
            activeHandle = null;
          }
        };
      }
      return undefined;
    };
  },

  createComponent(reactLike) {
    if (
      !reactLike ||
      typeof reactLike.useRef !== "function" ||
      typeof reactLike.useEffect !== "function" ||
      typeof reactLike.createElement !== "function"
    ) {
      throw new Error("TermrecPlayer.createComponent requires an object with useRef, useEffect, and createElement");
    }
    const { useRef, useEffect, createElement } = reactLike;

    return function TermrecPlayerComponent(props) {
      const containerRef = useRef(null);
      const handleRef = useRef(null);
      const {
        cast, className, style, theme, speed, autoplay, loop, idleTimeLimit,
        fontSize, fontFamily, title, showHeader, showControls, renderer,
        autoPause, autoScale, onStateChange, onReady,
      } = props || {};

      useEffect(() => {
        const el = containerRef.current;
        if (!el || !cast) return undefined;
        const handle = mountTermrecPlayer(el, cast, {
          theme, speed, autoplay, loop, idleTimeLimit, fontSize, fontFamily,
          title, showHeader, showControls, renderer, autoPause, autoScale, onStateChange,
        });
        handleRef.current = handle;
        if (typeof onReady === "function") onReady(handle);
        return () => {
          handle.destroy();
          handleRef.current = null;
        };
      }, [cast, idleTimeLimit, autoplay, loop, title, showHeader, showControls, renderer, autoPause, autoScale]);

      useEffect(() => {
        if (handleRef.current && theme !== undefined) handleRef.current.setTheme(theme);
      }, [theme]);

      useEffect(() => {
        if (handleRef.current && typeof speed === "number" && speed > 0) handleRef.current.setSpeed(speed);
      }, [speed]);

      return createElement("div", { ref: containerRef, className, style });
    };
  },
});
