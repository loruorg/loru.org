import { sky } from "./flower";

const PETALS = 6;

/** The mark in a box of 100: a flower with petals that grow as they go around. */
export function mark(): string {
  const petals = Array.from({ length: PETALS }, (_, i) => {
    const angle = ((i - 1) / PETALS) * 2 * Math.PI;
    return `<circle cx="${(33 * Math.cos(angle)).toFixed(2)}" cy="${(33 * Math.sin(angle)).toFixed(2)}" r="${(7.5 + (8.5 * i) / (PETALS - 1)).toFixed(2)}"/>`;
  });
  return `<g transform="translate(50 50)">${sky("mark", 48)}<g fill="url(#mark)"><circle r="12"/>${petals.join("")}</g></g>`;
}
