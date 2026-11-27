/** Tones a cell can take. The engine maps each one to a CSS colour token. */
export const INK = 0;
export const MUTE = 1;
export const MARK = 2;
export const HIDDEN = 3;
export type Tone = typeof INK | typeof MUTE | typeof MARK | typeof HIDDEN;

/** Edge of one cell in world units at size 1. The engine sets a pixel floor on small screens. */
export const CELL = 0.011;

/** Per-cell targets that a form writes on each frame. */
export interface Targets {
  readonly n: number;
  /** x, y, z per cell. World units: the form fits in a unit circle, y up, z toward the viewer. */
  readonly pos: Float32Array;
  readonly tone: Uint8Array;
  /** Size relative to the base cell. 0 hides the cell. */
  readonly size: Float32Array;
}

export interface Form {
  /** Writes every cell's target at `t` seconds after the form became active. */
  update(t: number, out: Targets): void;
  /** Called when the form becomes active again. */
  reset(): void;
  /** The moment to show when motion is reduced. */
  readonly still: number;
  /** Seconds the form needs to show its whole story once; the idle cycle waits this long. */
  readonly dwell: number;
}

export const createTargets = (n: number): Targets => ({
  n,
  pos: new Float32Array(n * 3),
  tone: new Uint8Array(n),
  size: new Float32Array(n),
});

/** Rotates (x, y, z) around the y axis, then the x axis. */
export const rotate = (x: number, y: number, z: number, yaw: number, pitch: number): [number, number, number] => {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
};

export const hide = (out: Targets, i: number, x = 0, y = 0, z = 0): void => {
  out.pos[i * 3] = x;
  out.pos[i * 3 + 1] = y;
  out.pos[i * 3 + 2] = z;
  out.tone[i] = HIDDEN;
  out.size[i] = 0;
};

export const place = (out: Targets, i: number, x: number, y: number, z: number, tone: Tone, size = 1): void => {
  out.pos[i * 3] = x;
  out.pos[i * 3 + 1] = y;
  out.pos[i * 3 + 2] = z;
  out.tone[i] = tone;
  out.size[i] = size;
};

/** Deterministic pseudo-random numbers, so every visit draws the same specimen. */
export const random = (seed: number): (() => number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
};

export const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
export const easeOut = (v: number): number => 1 - (1 - clamp01(v)) ** 3;
