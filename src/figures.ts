// Every shape in the brand is four copies of one piece: three unit squares in an L.
// Four of them tile a larger L, which is the loru mark. The same four, moved and
// turned, make the figure of each project.

/** The empty corner of the 2 x 2 box that holds a piece. */
type Corner = "ne" | "se" | "sw" | "nw";

/** The top left corner of the box, in units, and its empty corner. */
type Slot = readonly [x: number, y: number, empty: Corner];

/** The first slot takes the grey piece. */
export type Figure = readonly [Slot, Slot, Slot, Slot];

/** One unit, in SVG user units. */
export const UNIT = 100;

/** Half the channel between two pieces. */
const INSET = 2.5;
const OUTER_RADIUS = 10;
const INNER_RADIUS = 4;

const TURN: Record<Corner, number> = { ne: 0, se: 90, sw: 180, nw: 270 };

export const L: Figure = [
  [1, 1, "ne"],
  [0, 0, "se"],
  [0, 2, "ne"],
  [2, 2, "nw"],
];

type Point = readonly [x: number, y: number];

const round = (n: number): number => Math.round(n * 100) / 100;

/** The outline of a piece with an empty north-east corner, centred on the origin. */
function outline(inset: number): string {
  const lo = inset - UNIT;
  const hi = UNIT - inset;
  const corners: readonly (readonly [Point, number])[] = [
    [[lo, lo], OUTER_RADIUS],
    [[-inset, lo], OUTER_RADIUS],
    [[-inset, inset], INNER_RADIUS],
    [[hi, inset], OUTER_RADIUS],
    [[hi, hi], OUTER_RADIUS],
    [[lo, hi], OUTER_RADIUS],
  ];
  const towards = (from: Point, to: Point, by: number): string => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    return [0, 1].map((i) => round(from[i]! + ((to[i]! - from[i]!) / length) * by)).join(" ");
  };
  const path = corners.map(([at, radius], i) => {
    const before = corners.at(i - 1)![0];
    const after = corners[(i + 1) % corners.length]![0];
    return `${i === 0 ? "M" : "L"}${towards(at, before, radius)}Q${at.join(" ")} ${towards(at, after, radius)}`;
  });
  return `${path.join("")}Z`;
}

export const PIECE = outline(INSET);

/** The piece for small sizes, where the normal channel is thinner than a pixel. */
export const PIECE_SMALL = outline(7);

export interface Pose {
  x: number;
  y: number;
  /** Degrees, clockwise. */
  turn: number;
  scale: number;
}

interface Size {
  width: number;
  height: number;
}

export function size(figure: Figure): Size {
  return {
    width: Math.max(...figure.map(([x]) => x)) + 2,
    height: Math.max(...figure.map(([, y]) => y)) + 2,
  };
}

const HOME: readonly Pose[] = L.map(([x, y, empty]) => ({ x: x + 1, y: y + 1, turn: TURN[empty], scale: 1 }));

/** The turn that gives the same result as `to` and is nearest to `from`. */
const nearest = (from: number, to: number): number => from + ((((to - from + 180) % 360) + 360) % 360) - 180;

const orders = (items: readonly Slot[]): Slot[][] =>
  items.length < 2 ? [[...items]] : items.flatMap((item, i) => orders(items.toSpliced(i, 1)).map((rest) => [item, ...rest]));

/**
 * The pose of each of the four pieces, in the order of `L`. The pieces are given
 * to slots so that the change from the L is short.
 */
export function poses(figure: Figure, origin: Point = [0, 0], scale = 1): readonly Pose[] {
  const pose = ([x, y, empty]: Slot, piece: number): Pose => ({
    x: origin[0] + (x + 1) * scale,
    y: origin[1] + (y + 1) * scale,
    turn: nearest(HOME[piece]!.turn, TURN[empty]),
    scale,
  });
  const cost = (all: readonly Pose[]): number =>
    all.reduce((sum, p, i) => sum + Math.hypot(p.x - HOME[i]!.x, p.y - HOME[i]!.y) + Math.abs(p.turn - HOME[i]!.turn) / 90, 0);
  const [grey, ...rest] = figure;
  return orders(rest)
    .map((order) => [grey, ...order].map(pose))
    .reduce((best, next) => (cost(next) < cost(best) ? next : best));
}

/** The poses that fit a figure in the 4 x 4 box of the L, on the same ground line. */
export function fitted(figure: Figure): readonly Pose[] {
  const { width, height } = size(figure);
  const scale = Math.min(1, 4 / width, 4 / height);
  return poses(figure, [(4 - width * scale) / 2, 4 - height * scale], scale);
}

export const cssTransform = ({ x, y, turn, scale }: Pose): string =>
  `translate(${round(x * UNIT)}px,${round(y * UNIT)}px) rotate(${turn}deg) scale(${round(scale)})`;

export const svgTransform = ({ x, y, turn, scale }: Pose): string =>
  `translate(${round(x * UNIT)} ${round(y * UNIT)}) rotate(${turn}) scale(${round(scale)})`;
