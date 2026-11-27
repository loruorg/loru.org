import { clamp01, easeOut, hide, INK, MARK, place, rotate, type Form, type Targets } from "../form";

/**
 * Micaforge: one page and its two audiences. AI agents (marked) run in on
 * lanes that fan into the page, fetch it and run back out. A few people
 * arrive from the other side and stay as readers.
 */

const PAGE_W = 0.46;
const PAGE_H = 0.7;
const PAGE_X = -0.36; // centre of the page
const PAGE_TOP = 0.4;
const LINES = [0.62, 0, 1, 0.94, 0.98, 0.56, 0, 0.97, 1, 0.9, 0.42, 0, 0.95, 0.72];
const LANES = 9;
const PER_LANE = 34;
const TRIP = 3.6;
const REACH = 1.0; // far end of the lanes
const FAN = 1.75; // lanes spread this much at the far end
const PEOPLE = 14;
const PEOPLE_PERIOD = 13;

export const traffic = (n: number): Form => {
  const pitch = PAGE_H / (LINES.length * 2.2);
  const left = PAGE_X - PAGE_W / 2;
  const right = PAGE_X + PAGE_W / 2;

  // The page: each text line is one row of cells; the first line is a two-row title.
  const page: [number, number][] = [];
  LINES.forEach((len, line) => {
    const cols = Math.round((PAGE_W * len) / pitch);
    const rows = line === 0 ? 2 : 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        page.push([left + c * pitch, PAGE_TOP - line * 2.2 * pitch - r * pitch]);
      }
    }
  });

  const agents = Math.min(LANES * PER_LANE, n - page.length - PEOPLE);
  const middle = PAGE_TOP - PAGE_H / 2;
  const laneY = (lane: number) => PAGE_TOP - 0.06 - (lane / (LANES - 1)) * (PAGE_H - 0.14);
  const laneZ = (lane: number) => ((lane * 5) % LANES) / (LANES - 1) - 0.5;
  const readerSlot = (j: number): [number, number] => [left + j * (PAGE_W / (PEOPLE - 1)), PAGE_TOP - PAGE_H - 0.1];

  return {
    still: 9,
    dwell: 9,
    reset() {},
    update(t: number, out: Targets) {
      const yaw = -0.34 + 0.06 * Math.sin(t * 0.25);
      const tilt = 0.12;
      let i = 0;

      for (const [x, y] of page) {
        const [rx, ry, rz] = rotate(x, y, 0, yaw, tilt);
        place(out, i++, rx, ry, rz, INK, 0.9);
      }

      // People: one arrives every 0.8 s from the left, then stays as a reader.
      const pt = t % PEOPLE_PERIOD;
      for (let j = 0; j < PEOPLE; j++) {
        const walk = easeOut((pt - (1 + j * 0.8 - 1.8)) / 1.8);
        const [sx, sy] = readerSlot(j);
        const fromX = -1.25;
        const fromY = middle + 0.35 - j * 0.06;
        const x = fromX + (sx - fromX) * walk;
        const y = fromY + (sy - fromY) * walk;
        const [rx, ry, rz] = rotate(x, y, 0.15 * (1 - walk), yaw, tilt);
        if (walk <= 0 || pt > PEOPLE_PERIOD - 0.5) hide(out, i++, rx, ry, rz);
        else place(out, i++, rx, ry, rz, INK, 2.2);
      }

      // Agents: evenly spaced on each lane; in along the lane, out just below it.
      for (let a = 0; a < agents; a++) {
        const lane = a % LANES;
        const slot = Math.floor(a / LANES);
        const u = (t / TRIP + slot / PER_LANE + lane * 0.137) % 1;
        const inbound = u < 0.5;
        const v = inbound ? 1 - u / 0.5 : (u - 0.5) / 0.5; // 0 at the page, 1 far out
        const y0 = laneY(lane) - (inbound ? 0 : 0.022);
        const x = right + 0.04 + v * (REACH - right);
        const y = middle + (y0 - middle) * (1 + (FAN - 1) * v);
        const z = laneZ(lane) * 0.6 * v;
        const [rx, ry, rz] = rotate(x, y, z, yaw, tilt);
        place(out, i++, rx, ry, rz, MARK, 0.85 * clamp01((1 - v) / 0.22));
      }

      while (i < n) hide(out, i++, REACH, middle, 0);
    },
  };
};
