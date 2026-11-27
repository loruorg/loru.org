import { hide, MUTE, place, type Form, type Targets } from "../form";

/** The empty drawer: every cell at rest on a flat grid. The page opens on it. */
export const field = (n: number): Form => {
  // Whole rows only; the cells that do not fill a row wait hidden at the centre.
  const side = Math.floor(Math.sqrt(n));
  const pitch = 1.7 / (side - 1);
  return {
    still: 0,
    dwell: 0,
    reset() {},
    update(_t: number, out: Targets) {
      for (let i = 0; i < n; i++) {
        if (i >= side * side) {
          hide(out, i);
          continue;
        }
        const c = i % side;
        const r = Math.floor(i / side);
        place(out, i, -0.85 + c * pitch, 0.85 - r * pitch, 0, MUTE, 0.55);
      }
    },
  };
};
