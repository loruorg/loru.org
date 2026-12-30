import type { APIRoute } from "astro";
import { mark } from "../mark";

export const GET: APIRoute = () =>
  new Response(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${mark()}</svg>`, { headers: { "content-type": "image/svg+xml" } });
