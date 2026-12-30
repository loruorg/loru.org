import type { APIRoute, InferGetStaticPropsType } from "astro";
import sharp from "sharp";
import { activity } from "../activity";
import { tones } from "../colour";
import { mark } from "../mark";
import { still, streams } from "../river";

/** The mark on white, with free space around it. */
const icon = (size: number, scale: number) => ({
  width: size,
  height: size,
  art: `<g transform="translate(${(size * (1 - scale)) / 2} ${(size * (1 - scale)) / 2}) scale(${(size * scale) / 100})">${mark()}</g>`,
});

function card() {
  const fills = tones(activity.projects.length);
  const river = still(streams(activity, "commits").river, { width: 1200, height: 400 }, (place) => 14 * Math.sin(place * 7));
  const paths = river.map((d, i) => `<path d="${d}" fill="${fills[i]?.fill}"/>`).join("");
  return { width: 1200, height: 630, art: `<g transform="translate(72 56) scale(1.3)">${mark()}</g><g transform="translate(0 210)">${paths}</g>` };
}

export const getStaticPaths = () => [
  { params: { image: "og" }, props: card() },
  { params: { image: "logo" }, props: icon(1024, 0.76) },
  { params: { image: "apple-touch-icon" }, props: icon(180, 0.8) },
];

export const GET: APIRoute<InferGetStaticPropsType<typeof getStaticPaths>> = async ({ props: { width, height, art } }) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><path fill="#fff" d="M0 0H${width}V${height}H0z"/>${art}</svg>`;
  return new Response(new Uint8Array(await sharp(Buffer.from(svg)).png().toBuffer()), { headers: { "content-type": "image/png" } });
};
