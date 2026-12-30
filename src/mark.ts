import { tones } from "./colour";

const UPPER = "M-4 33C14 28 22 41 36 43 62 47 74 14 104 19";
const LOWER = "M-4 67C14 62 22 75 36 77 62 81 74 48 104 53";

/** The mark in a box of 100: a disc that two currents cut into three streams. */
export function mark(id = "mark"): string {
  const [dark, middle, light] = tones(3).map(({ fill }) => fill);
  return `<mask id="${id}"><circle cx="50" cy="50" r="47" fill="#fff"/><path d="${UPPER}${LOWER}" fill="none" stroke="#000" stroke-width="6.5"/></mask><g mask="url(#${id})"><path fill="${light}" d="M0 0H100V100H0z"/><path fill="${middle}" d="${LOWER}V-4H-4z"/><path fill="${dark}" d="${UPPER}V-4H-4z"/></g>`;
}
