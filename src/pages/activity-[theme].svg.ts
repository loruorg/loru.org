// The moving river for the GitHub profile. The profile links to this file, so each deploy updates it.
import type { APIRoute, InferGetStaticPropsType } from "astro";
import { activity } from "../activity";
import { type Theme, tones } from "../colour";
import { still, streams } from "../river";

const BOX = { width: 1200, height: 340 };
const SECONDS = 14;
const FRAMES = 10;

export const getStaticPaths = () => (["light", "dark"] satisfies Theme[]).map((theme) => ({ params: { theme }, props: { theme } }));

export const GET: APIRoute<InferGetStaticPropsType<typeof getStaticPaths>> = ({ props: { theme } }) => {
  const fills = tones(activity.projects.length, theme);
  // Every second point is enough at this size.
  const river = streams(activity, "commits").river.map((line) => line.filter((_, s) => s % 2 === 0));
  const frames = Array.from({ length: FRAMES + 1 }, (_, frame) => {
    const turn = 2 * Math.PI * (frame / FRAMES);
    return still(river, BOX, (place) => 10 * Math.sin(7 * place - turn) + 5 * Math.sin(13 * place - 2 * turn));
  });
  const paths = activity.projects.map(({ name }, i) => {
    const shapes = frames.map((frame) => frame[i] ?? "");
    return `<path d="${shapes[0]}" fill="${fills[i]?.fill}"><title>${name}</title><animate attributeName="d" dur="${SECONDS}s" repeatCount="indefinite" values="${shapes.join(";")}"/></path>`;
  });
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${BOX.width} ${BOX.height}">${paths.join("")}</svg>`, {
    headers: { "content-type": "image/svg+xml" },
  });
};
