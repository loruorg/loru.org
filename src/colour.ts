/** Lightness, chroma, hue in OKLCH. */
type Lch = readonly [number, number, number];

const LIGHT: readonly Lch[] = [[0.33, 0.12, 10], [0.58, 0.22, 28], [0.74, 0.17, 55], [0.84, 0.12, 80]];
const DARK: readonly Lch[] = [[0.46, 0.16, 12], [0.62, 0.22, 28], [0.76, 0.17, 55], [0.87, 0.11, 82]];

export type Theme = "light" | "dark";

function linear([l, c, h]: Lch): [number, number, number] {
  const angle = (h * Math.PI) / 180;
  const [a, b] = [c * Math.cos(angle), c * Math.sin(angle)];
  const x = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const y = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const z = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clip = (value: number): number => Math.min(1, Math.max(0, value));
  return [
    clip(4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z),
    clip(-1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z),
    clip(-0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z),
  ];
}

export interface Tone {
  fill: string;
  /** The text colour with the most contrast on the fill. */
  text: string;
}

/** One tone for each stream, from the oldest (dark) to the newest (light). */
export function tones(count: number, theme: Theme = "light"): Tone[] {
  const stops = theme === "light" ? LIGHT : DARK;
  return Array.from({ length: count }, (_, i) => {
    const place = (count === 1 ? 0.5 : i / (count - 1)) * (stops.length - 1);
    const left = Math.min(stops.length - 2, Math.floor(place));
    const mix = (part: 0 | 1 | 2): number => (stops[left]?.[part] ?? 0) * (1 - place + left) + (stops[left + 1]?.[part] ?? 0) * (place - left);
    const rgb = linear([mix(0), mix(1), mix(2)]);
    const luminance = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
    const hex = rgb.map((v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)).toString(16).padStart(2, "0"));
    return { fill: `#${hex.join("")}`, text: luminance > 0.18 ? "#000000" : "#ffffff" };
  });
}
