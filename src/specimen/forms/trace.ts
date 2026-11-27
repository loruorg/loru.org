import { hide, INK, MARK, MUTE, place, rotate, type Form, type Targets, type Tone } from "../form";

/**
 * mcpd: one agent run recorded as a trace waterfall. Spans extrude as the run
 * goes on and the open span is marked. The run before it rests behind.
 */

interface Span {
  start: number;
  end: number;
  depth: number;
  tone: Tone;
}

// One synthetic run on a 0..100 clock: model calls in ink, tools and retrievals muted.
const SPANS: readonly Span[] = [
  { start: 0, end: 100, depth: 0, tone: INK },
  { start: 2, end: 24, depth: 1, tone: INK },
  { start: 25, end: 43, depth: 1, tone: MUTE },
  { start: 27, end: 40, depth: 2, tone: MUTE },
  { start: 44, end: 63, depth: 1, tone: INK },
  { start: 64, end: 77, depth: 1, tone: MUTE },
  { start: 66, end: 74, depth: 2, tone: MUTE },
  { start: 78, end: 98, depth: 1, tone: INK },
];

const WIDTH = 2;
const BAR_H = 0.09; // height of one span bar
const GAP_H = 0.05; // space between bars
const PERIOD = 7;
const RECORD = 4.6; // seconds to record one run

interface Cell {
  x: number;
  y: number;
  span: number;
  /** Clock time at which the cell is recorded. */
  at: number;
}

/** Lays one run out at a fixed size; fewer cells only make each cell larger. */
const layout = (cells: number): Cell[] => {
  const total = SPANS.reduce((s, sp) => s + sp.end - sp.start, 0);
  const pitch = Math.sqrt(((total / 100) * WIDTH * BAR_H) / (cells * 0.9));
  const rows = Math.max(2, Math.round(BAR_H / pitch));
  const top = (SPANS.length * (BAR_H + GAP_H) - GAP_H) / 2;
  const list: Cell[] = [];
  SPANS.forEach((sp, index) => {
    const x0 = -WIDTH / 2 + (sp.start / 100) * WIDTH;
    const cols = Math.max(1, Math.round(((sp.end - sp.start) / 100) * WIDTH / pitch));
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        list.push({
          x: x0 + c * pitch,
          y: top - index * (BAR_H + GAP_H) - r * pitch,
          span: index,
          at: sp.start + ((c + 0.5) / cols) * (sp.end - sp.start),
        });
      }
    }
  });
  return list;
};

export const trace = (n: number): Form => {
  const half = Math.floor(n / 2);
  const list = layout(half);

  const openSpan = (clock: number): number => {
    let open = -1;
    SPANS.forEach((sp, index) => {
      if (sp.depth > 0 && clock >= sp.start && clock < sp.end) {
        if (open < 0 || sp.depth > SPANS[open]!.depth) open = index;
      }
    });
    return open;
  };

  return {
    still: RECORD * 0.71,
    dwell: PERIOD,
    reset() {},
    update(t: number, out: Targets) {
      const loop = Math.floor(t / PERIOD);
      const lt = t - loop * PERIOD;
      const clock = Math.min(100, (lt / RECORD) * 100);
      const open = clock < 100 ? openSpan(clock) : -1;
      const yaw = 0.24 + 0.07 * Math.sin(t * 0.3);
      const pitch = -0.48;
      // Pools swap roles each loop: one records in front, the other rests behind.
      const front = loop % 2;

      for (let pool = 0; pool < 2; pool++) {
        const base = pool * half;
        const isFront = pool === front;
        // The resting run exists only from the second loop on.
        const backVisible = !isFront && loop > 0;
        for (let k = 0; k < half; k++) {
          const i = base + k;
          const cell = list[k];
          if (!cell) {
            hide(out, i);
            continue;
          }
          const sp = SPANS[cell.span]!;
          if (isFront) {
            const startX = -WIDTH / 2 + (sp.start / 100) * WIDTH;
            const [x, y, z] = rotate(cell.at <= clock ? cell.x : startX, cell.y, 0.04, yaw, pitch);
            if (cell.at <= clock) {
              place(out, i, x, y, z, cell.span === open ? MARK : sp.tone, 1);
            } else {
              hide(out, i, x, y, z);
            }
          } else {
            const [x, y, z] = rotate(cell.x, cell.y + 0.05, -0.3, yaw, pitch);
            if (backVisible) place(out, i, x, y, z, MUTE, 0.7);
            else hide(out, i, x, y, z);
          }
        }
      }
      // n may be odd: the last cell has no pool.
      for (let i = half * 2; i < n; i++) hide(out, i);
    },
  };
};
