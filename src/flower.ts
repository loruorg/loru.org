/** The angle between one seed of a sunflower and the next. */
export const GOLDEN = Math.PI * (3 - Math.sqrt(5));
export const TOP = "#4cb8ff";
export const BOTTOM = "#2a5bea";
export const WAVE_SECONDS = 5;

/** Radius of a dot, in units of the spacing. `place` goes from 0 in the middle to 1 at the rim. */
export const swell = (place: number, seconds: number, bend = 0): number =>
  (0.26 + 0.3 * place) * (0.925 + 0.375 * Math.sin(9 * place - (2 * Math.PI * seconds) / WAVE_SECONDS + bend));

export interface Ring {
  /** The dots of the ring, as lines without length. Round caps make them discs. */
  d: string;
  place: number;
}

/** The flower around 0,0, cut into rings, so that all dots of a ring can have one size. */
export function rings(radius: number, count: number, parts = 36): Ring[] {
  const dots = Array.from({ length: count }, (_, seed) => {
    const place = Math.sqrt((seed + 0.5) / count);
    const angle = seed * GOLDEN;
    return { place, d: `M${(Math.cos(angle) * place * radius).toFixed(1)} ${(Math.sin(angle) * place * radius).toFixed(1)}h.01` };
  });
  return Array.from({ length: parts }, (_, part) => {
    const inside = dots.filter(({ place }) => Math.min(parts - 1, Math.floor(place * parts)) === part);
    return { d: inside.map(({ d }) => d).join(""), place: (part + 0.5) / parts };
  }).filter(({ d }) => d !== "");
}

export const sky = (id: string, radius: number): string =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${-radius}" y2="${radius}"><stop stop-color="${TOP}"/><stop offset="1" stop-color="${BOTTOM}"/></linearGradient>`;

/** The flower as SVG around 0,0. With `moving`, a wave runs from the middle to the rim. */
export function flower(radius: number, count: number, moving = false): string {
  const spacing = radius / Math.sqrt(count);
  const steps = 10;
  const paths = rings(radius, count).map(({ d, place }) => {
    const width = (seconds: number): string => (2 * spacing * swell(place, seconds)).toFixed(2);
    const values = Array.from({ length: steps + 1 }, (_, step) => width((step / steps) * WAVE_SECONDS)).join(";");
    const wave = moving ? `<animate attributeName="stroke-width" dur="${WAVE_SECONDS}s" repeatCount="indefinite" values="${values}"/>` : "";
    return `<path d="${d}" stroke-width="${width(0)}">${wave}</path>`;
  });
  return `${sky("sky", radius)}<g fill="none" stroke="url(#sky)" stroke-linecap="round">${paths.join("")}</g>`;
}
