import type { APIRoute, InferGetStaticPropsType } from "astro";
import sharp from "sharp";
import { activity } from "../activity";
import { flower } from "../flower";
import { mark } from "../mark";

/** The mark on white, with free space around it. */
const icon = (size: number) => ({ width: size, height: size, art: `<g transform="translate(${size * 0.12} ${size * 0.12}) scale(${(size * 0.76) / 100})">${mark()}</g>` });

export const getStaticPaths = () => [
  { params: { image: "og" }, props: { width: 1200, height: 630, art: `<g transform="translate(600 315)">${flower(275, activity.latest.length)}</g>` } },
  { params: { image: "logo" }, props: icon(1024) },
  { params: { image: "apple-touch-icon" }, props: icon(180) },
];

export const GET: APIRoute<InferGetStaticPropsType<typeof getStaticPaths>> = async ({ props: { width, height, art } }) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><path fill="#fff" d="M0 0H${width}V${height}H0z"/>${art}</svg>`;
  return new Response(new Uint8Array(await sharp(Buffer.from(svg)).png().toBuffer()), { headers: { "content-type": "image/png" } });
};
