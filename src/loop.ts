// The endless loop of the mark. Each piece splits into four copies of itself, a few
// times. Then the view moves into the piece at the corner until that piece is as
// large as the L, and the first split starts again. All lengths are in units of the
// mark, with the origin at the open corner of the L.

import { L } from "./figures.ts";

/** How often the L splits before the view moves in. */
const DEPTH = 3;

const INSET = 0.025;
const OUTER_RADIUS = 0.1;
const INNER_RADIUS = 0.04;

const HOLD = 1.1;
const SPLIT = 1.5;
const REST = 0.35;
const ZOOM = 2.6;

type Point = readonly [x: number, y: number];
type Turn = 0 | 1 | 2 | 3;

interface Tile {
  x: number;
  y: number;
  /** The length of a unit square of this piece. */
  unit: number;
  turn: Turn;
  /** 0 is ink and 1 is grey. */
  tone: number;
  /** The distance of each edge from the grid, and the radius of each corner. */
  insets: readonly number[];
  radii: readonly number[];
}

/** A closed outline: each corner with its radius. */
export type Outline = readonly (readonly [Point, number])[];

export interface Shape {
  tone: number;
  outline: Outline;
}

export interface Frame {
  shapes: readonly Shape[];
  /** The edge of the picture, while pieces move past it. */
  clip?: Outline;
}

const CORNERS: readonly Point[] = [[-1, -1], [0, -1], [0, 0], [1, 0], [1, 1], [-1, 1]];
const INNER_CORNER = 2;

const rotate = ([x, y]: Point, turn: Turn): Point =>
  turn === 0 ? [x, y] : turn === 1 ? [-y, x] : turn === 2 ? [-x, -y] : [y, -x];

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const clamp = (t: number): number => Math.min(1, Math.max(0, t));
const smooth = (t: number): number => t * t * t * (t * (6 * t - 15) + 10);

/** A spring that passes its end by 4% and settles. */
function spring(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const damping = 0.72;
  const speed = 9.2;
  const wave = speed * Math.sqrt(1 - damping * damping);
  return 1 - Math.exp(-damping * speed * t) * (Math.cos(wave * t) + ((damping * speed) / wave) * Math.sin(wave * t));
}

const insetsOf = (unit: number): number[] => CORNERS.map(() => INSET * unit);
const radiiOf = (unit: number): number[] => CORNERS.map((_, i) => (i === INNER_CORNER ? INNER_RADIUS : OUTER_RADIUS) * unit);

const TURNS = { ne: 0, se: 1, sw: 2, nw: 3 } as const;

const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-6;

const onEdge = ([x, y]: Point, [ax, ay]: Point, [bx, by]: Point): boolean =>
  near(Math.abs(x - ax) + Math.abs(x - bx), Math.abs(ax - bx)) && near(Math.abs(y - ay) + Math.abs(y - by), Math.abs(ay - by));

/** The four parts of a piece, and which of their edges and corners belong to the whole. */
const PARTS = L.map(([x, y, empty], i) => {
  const at: Point = [(x - 1) / 2, (y - 1) / 2];
  const turn = TURNS[empty];
  const corners = CORNERS.map((corner): Point => {
    const [cx, cy] = rotate(corner, turn);
    return [at[0] + cx / 2, at[1] + cy / 2];
  });
  const edges = corners.map((from, k) => {
    const to = corners[(k + 1) % corners.length]!;
    const middle: Point = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
    return CORNERS.findIndex((corner, n) => onEdge(middle, corner, CORNERS[(n + 1) % CORNERS.length]!));
  });
  return {
    at,
    turn,
    tone: i === 0 ? 1 : 0,
    edges,
    corners: corners.map(([px, py]) => CORNERS.findIndex(([qx, qy]) => near(px, qx) && near(py, qy))),
  };
});

function split(tile: Tile, progress: number): Tile[] {
  const unit = tile.unit / 2;
  const insets = insetsOf(unit);
  const radii = radiiOf(unit);
  return PARTS.map((part) => {
    const [x, y] = rotate(part.at, tile.turn);
    return {
      x: tile.x + x * tile.unit,
      y: tile.y + y * tile.unit,
      unit,
      turn: ((tile.turn + part.turn) % 4) as Turn,
      tone: lerp(tile.tone, part.tone, clamp(progress)),
      insets: insets.map((inset, i) => lerp(tile.insets[part.edges[i]!] ?? 0, inset, progress)),
      radii: radii.map((radius, i) => Math.max(0, lerp(tile.radii[part.corners[i]!] ?? 0, radius, progress))),
    };
  });
}

function outline({ x, y, unit, turn, insets, radii }: Omit<Tile, "tone">, zoom: number): Outline {
  const [top, arm, foot, right, bottom, left] = insets as [number, number, number, number, number, number];
  const points: readonly Point[] = [
    [left - unit, top - unit],
    [-arm, top - unit],
    [-arm, foot],
    [unit - right, foot],
    [unit - right, unit - bottom],
    [left - unit, unit - bottom],
  ];
  return points.map((point, i) => {
    const [px, py] = rotate(point, turn);
    return [[(x + px) * zoom, (y + py) * zoom], radii[i]! * zoom];
  });
}

/** The whole L as one grey piece. Its unit square is two units of the mark. */
const ROOT: Tile = { x: 0, y: 0, unit: 2, turn: 0, tone: 1, insets: insetsOf(2), radii: radiiOf(2) };
const REACH = Math.hypot(2, 2);

/** The first split comes last, so the loop starts and ends with the mark. */
const LATER_SPLITS = (DEPTH - 1) * (SPLIT + REST);
export const DURATION = HOLD + LATER_SPLITS + ZOOM + SPLIT;

const MARK = split(ROOT, 1);

export function frame(seconds: number): Frame {
  const t = seconds % DURATION;
  const first = t - (DURATION - SPLIT);
  if (first >= 0) {
    return { shapes: draw(split(ROOT, spring(first / SPLIT)), 1) };
  }
  let tiles = MARK;
  for (let n = 0; n < DEPTH - 1; n++) {
    const since = (t - HOLD - n * (SPLIT + REST)) / SPLIT;
    if (since <= 0) break;
    // The split starts at the open corner and runs outwards.
    tiles = tiles.flatMap((tile) => {
      const progress = spring((since - 0.45 * (Math.hypot(tile.x, tile.y) / REACH)) / 0.55);
      return progress > 0 ? split(tile, progress) : [tile];
    });
  }
  const move = smooth(clamp((t - HOLD - LATER_SPLITS) / ZOOM));
  if (move === 0) return { shapes: draw(tiles, 1) };
  const zoom = 2 ** (DEPTH * move);
  const unit = 2 ** (1 - DEPTH);
  const edge = lerp(INSET * unit, INSET * 2, move);
  const radius = lerp(OUTER_RADIUS * unit, OUTER_RADIUS * 2, move);
  const clip = { ...ROOT, insets: CORNERS.map(() => edge), radii: CORNERS.map((_, i) => (i === INNER_CORNER ? radius * 0.4 : radius)) };
  return { shapes: draw(tiles, zoom), clip: outline(clip, 1) };
}

const draw = (tiles: readonly Tile[], zoom: number): Shape[] =>
  tiles
    .filter(({ x, y, unit }) => Math.max(Math.abs(x), Math.abs(y)) * zoom - unit * zoom * 1.5 < 2)
    .map((tile) => ({ tone: tile.tone, outline: outline(tile, zoom) }));
