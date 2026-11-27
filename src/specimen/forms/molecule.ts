import { hide, INK, MARK, MUTE, place, rotate, type Form, type Targets } from "../form";

/**
 * mossflux: tryptophan. A substructure search for indole (c1ccc2[nH]ccc2c1)
 * matches its ring system one atom at a time, as a VF2 matcher extends a mapping.
 */

interface Atom {
  x: number;
  y: number;
  z: number;
  hetero: boolean;
  /** Position in the matcher's walk, or -1 when the atom is outside the match. */
  walk: number;
}

// Heavy atoms, in bond lengths. Indole first, then the alanine side chain on C3.
const ATOMS: readonly Atom[] = [
  { x: 0.866, y: 0.5, z: 0, hetero: false, walk: 1 }, // C7a
  { x: 0, y: 1, z: 0, hetero: false, walk: 2 }, // C7
  { x: -0.866, y: 0.5, z: 0, hetero: false, walk: 3 }, // C6
  { x: -0.866, y: -0.5, z: 0, hetero: false, walk: 4 }, // C5
  { x: 0, y: -1, z: 0, hetero: false, walk: 5 }, // C4
  { x: 0.866, y: -0.5, z: 0, hetero: false, walk: 6 }, // C3a
  { x: 1.817, y: 0.809, z: 0, hetero: true, walk: 0 }, // N1
  { x: 2.405, y: 0, z: 0, hetero: false, walk: 8 }, // C2
  { x: 1.817, y: -0.809, z: 0, hetero: false, walk: 7 }, // C3
  { x: 2.126, y: -1.76, z: 0.35, hetero: false, walk: -1 }, // CB
  { x: 2.992, y: -2.26, z: 0.1, hetero: false, walk: -1 }, // CA
  { x: 2.992, y: -3.26, z: 0.55, hetero: true, walk: -1 }, // N
  { x: 3.858, y: -1.76, z: -0.35, hetero: false, walk: -1 }, // C
  { x: 3.858, y: -0.76, z: -0.5, hetero: true, walk: -1 }, // O
  { x: 4.724, y: -2.26, z: -0.45, hetero: true, walk: -1 }, // OH
];

// [from, to, order]. Kekulé form of the indole ring.
const BONDS: readonly (readonly [number, number, 1 | 2])[] = [
  [0, 1, 2], [1, 2, 1], [2, 3, 2], [3, 4, 1], [4, 5, 2], [5, 0, 1],
  [0, 6, 1], [6, 7, 1], [7, 8, 2], [8, 5, 1],
  [8, 9, 1], [9, 10, 1], [10, 11, 1], [10, 12, 1], [12, 13, 2], [12, 14, 1],
];

const SCALE = 0.3;
const PERIOD = 8;
const MATCH_FROM = 2.4;
const MATCH_STEP = 0.2;
const MATCH_UNTIL = 6.4;
const FACE = 4.6; // the match is complete and faces the viewer

interface Point {
  x: number;
  y: number;
  z: number;
  /** Atom indices this point belongs to; a bond point lists both ends. */
  a: number;
  b: number;
  size: number;
}

const build = (n: number): Point[] => {
  const cx = ATOMS.reduce((s, a) => s + a.x, 0) / ATOMS.length;
  const cy = ATOMS.reduce((s, a) => s + a.y, 0) / ATOMS.length;
  const points: Point[] = [];

  // Bonds: rows of cells between atom surfaces, two rows for a double bond.
  for (const [from, to, order] of BONDS) {
    const a = ATOMS[from]!;
    const b = ATOMS[to]!;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dy, dz);
    const nx = -dy / Math.hypot(dx, dy);
    const ny = dx / Math.hypot(dx, dy);
    const offsets = order === 2 ? [-0.09, 0.09] : [0];
    for (const off of offsets) {
      for (let s = 0.24; s <= len - 0.24; s += 0.078) {
        const f = s / len;
        points.push({
          x: (a.x + dx * f + nx * off - cx) * SCALE,
          y: (a.y + dy * f + ny * off - cy) * SCALE,
          z: (a.z + dz * f) * SCALE,
          a: from,
          b: to,
          size: 0.8,
        });
      }
    }
  }

  // Atoms: the rest of the cells on spherical shells (Fibonacci lattice).
  const perAtom = Math.floor((n - points.length) / ATOMS.length);
  const golden = Math.PI * (3 - Math.sqrt(5));
  ATOMS.forEach((atom, index) => {
    const r = (atom.hetero ? 0.24 : 0.2) * SCALE;
    for (let k = 0; k < perAtom; k++) {
      const y = 1 - (2 * (k + 0.5)) / perAtom;
      const ring = Math.sqrt(1 - y * y);
      const th = golden * k;
      points.push({
        x: (atom.x - cx) * SCALE + Math.cos(th) * ring * r,
        y: (atom.y - cy) * SCALE + y * r,
        z: atom.z * SCALE + Math.sin(th) * ring * r,
        a: index,
        b: index,
        size: 1,
      });
    }
  });
  return points;
};

export const molecule = (n: number): Form => {
  const points = build(n);
  const matched = (atom: number, lt: number): boolean => {
    const walk = ATOMS[atom]!.walk;
    if (walk < 0) return false;
    return lt >= MATCH_FROM + walk * MATCH_STEP && lt < MATCH_UNTIL + walk * 0.05;
  };

  return {
    still: FACE,
    dwell: PERIOD,
    reset() {},
    update(t: number, out: Targets) {
      const lt = t % PERIOD;
      // The molecule rocks about its axis and faces the viewer while the match is whole.
      const yaw = 0.75 * Math.sin(((lt - FACE) / PERIOD) * Math.PI * 2);
      const pitch = 0.22 + 0.1 * Math.sin(t * 0.4);
      for (let i = 0; i < n; i++) {
        const p = points[i];
        if (!p) {
          hide(out, i);
          continue;
        }
        const [x, y, z] = rotate(p.x, p.y, p.z, yaw, pitch);
        const hit = matched(p.a, lt) && matched(p.b, lt);
        const hetero = p.a === p.b && ATOMS[p.a]!.hetero;
        place(out, i, x, y, z, hit ? MARK : hetero ? MUTE : INK, p.size);
      }
    },
  };
};
