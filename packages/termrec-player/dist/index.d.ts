export type BuiltinThemeName =
  | "uplight-dark"
  | "uplight-light"
  | "uplight-dusk"
  | "uplight-paper"
  | "minimal-dark"
  | "minimal-light"
  | "dark"
  | "light"
  | "nord"
  | "dracula"
  | "tokyo-night";

export type CastEventCode = "o" | "i" | "r" | "m";

export interface CastMarker {
  time: number;
  label: string;
}

export interface TermrecTheme {
  readonly name: string;
  readonly mode: "dark" | "light";
  readonly bg: string;
  readonly fg: string;
  readonly cursor: string;
  readonly border: string;
  readonly chromeBg: string;
  readonly muted: string;
  readonly fontFamily: string;
  readonly fontSize: number;
  readonly palette: readonly string[];
}

export interface TermrecThemeInput {
  name?: string;
  mode?: "dark" | "light";
  bg?: string;
  fg?: string;
  cursor?: string;
  border?: string;
  chromeBg?: string;
  muted?: string;
  fontFamily?: string;
  fontSize?: number;
  palette?: readonly string[] | string;
}

export type ThemeOption = "auto" | BuiltinThemeName | TermrecThemeInput;

export interface CastFont {
  family: string;
  size: number;
}

export interface CastHeader {
  version: 2 | 3;
  width: number;
  height: number;
  timestamp: number;
  idleTimeLimit: number;
  title: string;
  theme: TermrecTheme | null;
  font: CastFont;
}

export interface CastEvent {
  time: number;
  code: CastEventCode;
  data: string;
}

export interface CastRecording {
  header: CastHeader;
  events: CastEvent[];
  markers: CastMarker[];
  duration: number;
  cols: number;
  rows: number;
}

export interface ParseCastOptions {
  idleTimeLimit?: number;
}

export interface RenderAnsiOptions {
  theme?: ThemeOption;
}

export interface TerminalEmulatorOptions {
  theme?: ThemeOption;
}

export interface TerminalEmulatorState {
  cols: number;
  rows: number;
  cursorRow: number;
  cursorCol: number;
  cursorVisible: boolean;
  inAltScreen: boolean;
}

export interface TerminalHtmlOptions {
  showCursor?: boolean;
}

export interface TerminalEmulator {
  feed(chunk: string): void;
  resize(cols: number, rows: number): void;
  reset(cols?: number, rows?: number): void;
  setTheme(theme: ThemeOption): void;
  getLines(): string[];
  getPlainText(): string;
  toHtml(options?: TerminalHtmlOptions): string;
  getState(): TerminalEmulatorState;
}

export interface CastFrame {
  time: number;
  cols: number;
  rows: number;
  lines: string[];
  text: string;
  html: string;
  cursorRow: number;
  cursorCol: number;
  cursorVisible: boolean;
}

export interface CastFrameAtOptions extends ParseCastOptions {
  theme?: ThemeOption;
  showCursor?: boolean;
}

export interface CastPlayerState {
  time: number;
  duration: number;
  playing: boolean;
  speed: number;
  theme: string;
  mode: "dark" | "light";
  cols: number;
  rows: number;
  finished: boolean;
  markers: CastMarker[];
  activeMarkerIndex: number;
}

export interface CastPlayerFrame extends CastFrame {
  duration: number;
  playing: boolean;
  speed: number;
  theme: TermrecTheme;
}

export interface CastPlayerEngineOptions extends ParseCastOptions {
  theme?: ThemeOption;
  speed?: number;
  loop?: boolean;
}

export interface CastPlayerEngine {
  readonly recording: CastRecording;
  play(): void;
  pause(): void;
  toggle(): boolean;
  seek(timeSec: number): CastPlayerFrame;
  step(deltaSec: number): CastPlayerFrame;
  reset(): void;
  setSpeed(speed: number): void;
  setTheme(theme: ThemeOption): void;
  isFinished(): boolean;
  getMarkers(): CastMarker[];
  getActiveMarkerIndex(): number;
  seekToMarker(indexOrLabel: number | string): CastMarker | null;
  nextMarker(): CastMarker | null;
  prevMarker(): CastMarker | null;
  getState(): CastPlayerState;
  getFrame(options?: TerminalHtmlOptions): CastPlayerFrame;
}

export interface MountTermrecPlayerOptions extends CastPlayerEngineOptions {
  autoplay?: boolean;
  fontSize?: number;
  fontFamily?: string;
  title?: string;
  showHeader?: boolean;
  showControls?: boolean;
  renderer?: "dom" | "canvas";
  autoPause?: boolean;
  autoScale?: boolean;
  onStateChange?: (state: CastPlayerState) => void;
}

export interface TermrecPlayerHandle {
  play(): void;
  pause(): void;
  toggle(): boolean;
  seek(timeSec: number): void;
  reset(): void;
  setSpeed(speed: number): void;
  setTheme(theme: ThemeOption): void;
  getMarkers(): CastMarker[];
  seekToMarker(indexOrLabel: number | string): CastMarker | null;
  nextMarker(): CastMarker | null;
  prevMarker(): CastMarker | null;
  toggleFullscreen(): boolean;
  isFullscreen(): boolean;
  copySelectionOrAll(): Promise<string>;
  getSelectedText(): string;
  isPausedByViewport(): boolean;
  getState(): CastPlayerState & { fullscreen: boolean; pausedByViewport: boolean };
  getPlainText(): string;
  destroy(): void;
}

export interface ReactLike {
  useRef<T>(initialValue: T): { current: T };
  useEffect(effect: () => void | (() => void), deps?: readonly unknown[]): void;
  createElement(type: string, props?: Record<string, unknown> | null, ...children: unknown[]): unknown;
}

export interface TermrecPlayerComponentProps extends MountTermrecPlayerOptions {
  cast: string | CastRecording;
  className?: string;
  style?: Record<string, string | number>;
  onReady?: (handle: TermrecPlayerHandle) => void;
}

export const BUILTIN_THEMES: Readonly<Record<string, TermrecTheme>>;

export function resolveTheme(theme?: ThemeOption): TermrecTheme;
export function parseCast(input: string, options?: ParseCastOptions): CastRecording;
export function castDuration(recording: CastRecording): number;
export function castFrameAt(
  cast: string | CastRecording,
  timeSec: number,
  options?: CastFrameAtOptions
): CastFrame;
export function renderAnsiToHtml(text: string, options?: RenderAnsiOptions): string;
export function createTerminalEmulator(
  cols?: number,
  rows?: number,
  options?: TerminalEmulatorOptions
): TerminalEmulator;
export function createCastPlayerEngine(
  cast: string | CastRecording,
  options?: CastPlayerEngineOptions
): CastPlayerEngine;
export function createTermrecStyles(): string;
export function mountTermrecPlayer(
  container: HTMLElement,
  cast: string | CastRecording,
  options?: MountTermrecPlayerOptions
): TermrecPlayerHandle;

export const TermrecPlayer: Readonly<{
  mount: typeof mountTermrecPlayer;
  createStyles: typeof createTermrecStyles;
  bindRef(
    cast: string | CastRecording,
    options?: MountTermrecPlayerOptions
  ): (node: HTMLElement | null) => (() => void) | undefined;
  createComponent(
    reactLike: ReactLike
  ): (props: TermrecPlayerComponentProps) => unknown;
}>;
