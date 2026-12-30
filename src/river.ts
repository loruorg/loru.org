import type { Activity, Metric } from "./activity";

/** Points along a stream. */
export const SAMPLES = 97;

export type Line = readonly number[];

/** A curve through the weekly values that never overshoots them (monotone cubic). */
function smooth(values: readonly number[]): number[] {
  const at = (index: number): number => values[Math.min(values.length - 1, Math.max(0, index))] ?? 0;
  const slope = (index: number): number => {
    const before = at(index) - at(index - 1);
    const after = at(index + 1) - at(index);
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  };
  return Array.from({ length: SAMPLES }, (_, sample) => {
    const x = (sample / (SAMPLES - 1)) * (values.length - 1);
    const left = Math.min(values.length - 2, Math.floor(x));
    const t = x - left;
    const rise = at(left + 1) - at(left);
    const [from, to] = [slope(left), slope(left + 1)];
    return at(left) + t * from + t * t * (3 * rise - 2 * from - to) + t * t * t * (from + to - 2 * rise);
  });
}

export interface Streams {
  /** Width of each stream inside the river. The widest point of the river is 1. */
  river: readonly Line[];
  /** Width of each stream on its own. The widest point of the widest stream is 1. */
  alone: readonly Line[];
}

/**
 * The widths of all streams. A busy week has a hundred times the commits of a quiet one, so the river is as wide as
 * the square root of its total. Inside the river each stream has its exact share.
 */
export function streams({ projects }: Activity, metric: Metric): Streams {
  const lines = projects.map((project) => smooth(project.weekly[metric]));
  const totals = Array.from({ length: SAMPLES }, (_, s) => lines.reduce((sum, line) => sum + (line[s] ?? 0), 0));
  const widest = Math.max(1, ...totals);
  const single = Math.max(1, ...lines.flat());
  return {
    river: lines.map((line) => line.map((value, s) => (value > 0 ? value / Math.sqrt((totals[s] ?? 1) * widest) : 0))),
    alone: lines.map((line) => line.map((value) => Math.sqrt(Math.max(0, value) / single))),
  };
}

const round = (value: number): number => Math.round(value * 10) / 10;

/** The outline of a stream: along the top edge, back along the bottom edge. */
export function outline(x: Line, top: Line, bottom: Line): string {
  const edge = (y: Line, order: readonly number[]): string =>
    order
      .slice(0, -1)
      .map((s, i) => {
        const next = order[i + 1] ?? s;
        const [px, py, nx, ny] = [x[s] ?? 0, y[s] ?? 0, x[next] ?? 0, y[next] ?? 0];
        return `${round(px)} ${round(py)} ${round((px + nx) / 2)} ${round((py + ny) / 2)}`;
      })
      .join("Q");
  const forward = x.map((_, s) => s);
  const back = [...forward].reverse();
  const last = x.length - 1;
  return `M${round(x[0] ?? 0)} ${round(top[0] ?? 0)}Q${edge(top, forward)}L${round(x[last] ?? 0)} ${round(top[last] ?? 0)}L${round(x[last] ?? 0)} ${round(bottom[last] ?? 0)}Q${edge(bottom, back)}L${round(x[0] ?? 0)} ${round(bottom[0] ?? 0)}Z`;
}

/** A stream is at least a thread, so an idle project stays visible. */
export const THREAD = 1.5;
export const GAP = 2;

/** Space above and below the river for its waves. */
export const SWELL = 0.07;

export interface Box {
  width: number;
  height: number;
}

/** The river at rest, one outline for each stream. `lift` moves the middle line, for a place from 0 to 1. */
export function still(river: readonly Line[], { width, height }: Box, lift: (place: number) => number = () => 0): string[] {
  const places = (river[0] ?? []).map((_, s, line) => s / (line.length - 1));
  const x = places.map((place) => place * width);
  const room = height * (1 - 2 * SWELL) - river.length * (THREAD + GAP);
  const wide = river.map((line) => line.map((value) => THREAD + value * room));
  const cursor = places.map((place, s) => height / 2 + lift(place) - wide.reduce((sum, line) => sum + (line[s] ?? 0) + GAP, -GAP) / 2);
  return wide.map((line) => {
    const top = [...cursor];
    const bottom = top.map((y, s) => y + (line[s] ?? 0));
    bottom.forEach((y, s) => (cursor[s] = y + GAP));
    return outline(x, top, bottom);
  });
}

/** A stream on its own, at rest. */
export function lane(line: Line, { width, height }: Box): string {
  const x = line.map((_, s) => (s / (SAMPLES - 1)) * width);
  const half = line.map((value) => (THREAD + value * (height - THREAD)) / 2);
  return outline(x, half.map((h) => height / 2 - h), half.map((h) => height / 2 + h));
}
