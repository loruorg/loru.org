import { CELL, easeOut, hide, INK, MARK, MUTE, place, rotate, type Form, type Targets } from "../form";

/**
 * Turmite: Langton's ant, the simplest turmite. It walks a grid and turns
 * cells black; then every cell flies into the Turmite T and the walk starts over.
 */

const GRID = 30;
const SPAN = 1.6;
const RATE = 220; // steps per second
const WALK = 5;
const PERIOD = 10;

// The T on its 14 x 14 unit grid: cells of 4 units, gaps of 1, round-ended head.
const inT = (u: number, v: number): boolean => {
  const inCell = (cx: number, cy: number) => u >= cx && u <= cx + 4 && v >= cy && v <= cy + 4;
  if (inCell(0, 0) || inCell(5, 0) || inCell(10, 0) || inCell(5, 5)) return true;
  if (u >= 5 && u <= 9 && v >= 10 && v <= 12) return true;
  return v > 12 && (u - 7) ** 2 + (v - 12) ** 2 <= 4;
};

const tPoints = (n: number): [number, number][] => {
  const area = 5 * 16 - (4 - Math.PI);
  const step = Math.sqrt(area / (n * 0.97));
  const scale = 1.3 / 14;
  const points: [number, number][] = [];
  for (let v = step / 2; v < 14; v += step) {
    for (let u = step / 2; u < 14; u += step) {
      if (inT(u, v)) points.push([(u - 7) * scale, (7 - v) * scale]);
    }
  }
  return points;
};

export const turmite = (n: number): Form => {
  const pitch = SPAN / GRID;
  const cellSize = (pitch * 0.86) / CELL;
  const lattice: [number, number][] = [];
  for (let r = 1; r < GRID; r += 2) for (let c = 1; c < GRID; c += 2) lattice.push([c, r]);
  const shape = tPoints(n);

  // Cell 0 is the ant, then the lattice, then the pool of black cells.
  const poolStart = 1 + lattice.length;
  const owner = new Int32Array(GRID * GRID);
  const cellOf = new Int32Array(n);
  const free: number[] = [];
  let ant = 0;
  let dir = 0; // 0 up, 1 right, 2 down, 3 left
  let steps = 0;
  let loop = -1;

  const clear = () => {
    owner.fill(-1);
    cellOf.fill(-1);
    free.length = 0;
    for (let i = n - 1; i >= poolStart; i--) free.push(i);
    ant = Math.floor(GRID / 2) * GRID + Math.floor(GRID / 2);
    dir = 0;
    steps = 0;
  };

  const step = () => {
    const black = owner[ant]! >= 0;
    dir = (dir + (black ? 3 : 1)) % 4;
    if (black) {
      const p = owner[ant]!;
      owner[ant] = -1;
      cellOf[p] = -1;
      free.push(p);
    } else if (free.length) {
      const p = free.pop()!;
      owner[ant] = p;
      cellOf[p] = ant;
    }
    let c = ant % GRID;
    let r = Math.floor(ant / GRID);
    if (dir === 0) r = (r - 1 + GRID) % GRID;
    else if (dir === 1) c = (c + 1) % GRID;
    else if (dir === 2) r = (r + 1) % GRID;
    else c = (c - 1 + GRID) % GRID;
    ant = r * GRID + c;
  };

  const at = (cell: number): [number, number] => [
    -SPAN / 2 + ((cell % GRID) + 0.5) * pitch,
    SPAN / 2 - (Math.floor(cell / GRID) + 0.5) * pitch,
  ];

  return {
    still: WALK + 3,
    dwell: PERIOD - 0.4,
    reset() {
      loop = -1;
    },
    update(t: number, out: Targets) {
      const current = Math.floor(t / PERIOD);
      if (current !== loop) {
        loop = current;
        clear();
      }
      const lt = t - current * PERIOD;
      const target = Math.floor(Math.min(lt, WALK) * RATE);
      while (steps < target) {
        step();
        steps++;
      }
      // The walk is seen at an angle; the T turns to face the viewer, upright and unskewed.
      const face = easeOut((lt - WALK) / 1.4);
      const yaw = (0.28 + 0.06 * Math.sin(t * 0.3)) * (1 - face);
      const pitchA = -0.5 * (1 - face);

      if (lt >= WALK) {
        for (let i = 0; i < n; i++) {
          const p = shape[i];
          if (!p) {
            hide(out, i);
            continue;
          }
          const [x, y, z] = rotate(p[0], p[1], 0, yaw, pitchA);
          place(out, i, x, y, z, INK, 1);
        }
        return;
      }

      const [ax, ay] = at(ant);
      const [antX, antY, antZ] = rotate(ax, ay, 0.02, yaw, pitchA);
      place(out, 0, antX, antY, antZ, MARK, cellSize);
      lattice.forEach(([c, r], k) => {
        const [x, y, z] = rotate(-SPAN / 2 + (c + 0.5) * pitch, SPAN / 2 - (r + 0.5) * pitch, 0, yaw, pitchA);
        place(out, 1 + k, x, y, z, MUTE, 0.45);
      });
      for (let i = poolStart; i < n; i++) {
        const cell = cellOf[i]!;
        if (cell < 0) {
          hide(out, i, antX, antY, antZ);
          continue;
        }
        const [cx, cy] = at(cell);
        const [x, y, z] = rotate(cx, cy, 0, yaw, pitchA);
        place(out, i, x, y, z, INK, cellSize);
      }
    },
  };
};
