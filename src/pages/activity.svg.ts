// The moving flower for the GitHub profile. The profile links to this file, so each deploy updates it.
import type { APIRoute } from "astro";
import { activity } from "../activity";
import { flower } from "../flower";

export const GET: APIRoute = () =>
  new Response(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="-240 -240 480 480">${flower(228, activity.latest.length, true)}</svg>`, {
    headers: { "content-type": "image/svg+xml" },
  });
