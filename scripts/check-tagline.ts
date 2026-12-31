// The set of projects grows, so a text that counts or names them is soon wrong.
import { readFileSync } from "node:fs";
import type { Activity } from "../src/activity";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const tagline = /tagline = "([^"]+)"/.exec(read("../src/activity.ts"))?.[1];
if (tagline === undefined) throw new Error("No tagline found in src/activity.ts. Keep it as `export const tagline = \"...\"`.");

const words = tagline.toLowerCase();
const { projects } = JSON.parse(read("../src/activity.json")) as Activity;
const named = projects.some((project) => words.includes(project.name.toLowerCase()));
if (named || /\d|\b(two|three|four|five|six|seven|eight|nine|ten|dozen)\b/.test(words)) {
  throw new Error(`The tagline in src/activity.ts counts or names projects: "${tagline}". Say what loru is.`);
}
