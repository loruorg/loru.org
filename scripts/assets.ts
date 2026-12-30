// Makes the brand images of the site and of the GitHub profile from the geometry
// in src/figures.ts and the texts in src/projects.ts.
//
//   pnpm assets                          the icons and the share image in public/
//   pnpm assets <path to loruorg/.github> the profile README and its images

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { create, type Font } from "fontkit";
import sharp from "sharp";
import { cssTransform, L, PIECE, PIECE_SMALL, poses, size, svgTransform, UNIT, type Figure, type Pose } from "../src/figures.ts";
import { count, org, projects, type Project } from "../src/projects.ts";

interface Theme {
  ink: string;
  grey: string;
  text: string;
}

const LIGHT: Theme = { ink: "#111", grey: "#a3a3a3", text: "#5e5e5e" };
const DARK: Theme = { ink: "#f0f0f0", grey: "#6e6e6e", text: "#a8a8a8" };

const root = fileURLToPath(new URL("..", import.meta.url));

// SVG images cannot load a web font, so the text is drawn as outlines.
async function loadFont(weight: number): Promise<Font> {
  const file = join(root, "node_modules/@fontsource-variable/golos-text/files/golos-text-latin-wght-normal.woff2");
  const font = create(await readFile(file));
  if (!("getVariation" in font)) throw new Error(`${file} is a font collection. Use a single variable font.`);
  return font.getVariation({ wght: weight });
}

const REGULAR = await loadFont(400);
const SEMIBOLD = await loadFont(600);

function text(value: string, x: number, y: number, px: number, font: Font, fill: string): string {
  const scale = px / font.unitsPerEm;
  const run = font.layout(value);
  let pen = 0;
  const glyphs = run.glyphs.map((glyph, i) => {
    const at = run.positions[i]!;
    const d = glyph.path.scale(scale, -scale).translate((pen + at.xOffset) * scale, 0).toSVG();
    pen += at.xAdvance;
    return d;
  });
  return `<path fill="${fill}" transform="translate(${x} ${y})" d="${glyphs.join("").replace(/\d+\.\d{3,}/g, (n) => String(Number(Number(n).toFixed(2))))}"/>`;
}

const pieces = (at: readonly Pose[], theme: Theme, d = PIECE): string =>
  at.map((pose, i) => `<path fill="${i === 0 ? theme.grey : theme.ink}" transform="${svgTransform(pose)}" d="${d}"/>`).join("");

/** A figure with its top left corner at x, y. */
const place = (figure: Figure, x: number, y: number, unit: number, theme: Theme, d = PIECE): string =>
  `<g transform="translate(${x} ${y}) scale(${unit / UNIT})">${pieces(poses(figure), theme, d)}</g>`;

const svg = (width: number, height: number, body: string, title?: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${title ? `<title>${title}</title>` : ""}${body}</svg>\n`;

const ground = (width: number, height: number): string => `<rect width="${width}" height="${height}" fill="#fff"/>`;

const png = (source: string): Promise<Buffer> => sharp(Buffer.from(source)).png({ compressionLevel: 9 }).toBuffer();

/** The L with the name in its open corner. The capitals start at the top edge of the L. */
function lockup(x: number, y: number, unit: number, theme: Theme): string {
  const px = unit * 0.51;
  const top = y + unit * 0.025 + (SEMIBOLD.capHeight / SEMIBOLD.unitsPerEm) * px;
  const lines = ["Library", "of Open", "Reusable", "Utilities"];
  return (
    place(L, x, y, unit, theme) +
    lines.map((line, i) => text(line, x + unit * 2.1, top + i * px * 1.02, px, SEMIBOLD, theme.ink)).join("")
  );
}

/** The mark on a white square. */
function icon(edge: number, unit: number): string {
  const start = (edge - unit * 4) / 2;
  return svg(edge, edge, ground(edge, edge) + place(L, start, start, unit, LIGHT, PIECE_SMALL));
}

async function site(): Promise<void> {
  const out = join(root, "public");
  const favicon = poses(L)
    .map((pose, i) => `<path class="${i === 0 ? "g" : "i"}" transform="${svgTransform(pose)}" d="${PIECE_SMALL}"/>`)
    .join("");
  await writeFile(
    join(out, "favicon.svg"),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><style>.i{fill:${LIGHT.ink}}.g{fill:${LIGHT.grey}}@media(prefers-color-scheme:dark){.i{fill:${DARK.ink}}.g{fill:${DARK.grey}}}</style>${favicon}</svg>\n`,
  );
  await writeFile(join(out, "apple-touch-icon.png"), await png(icon(180, 30)));
  await writeFile(join(out, "logo.png"), await png(icon(1024, 168)));

  const unit = 135;
  const names = projects
    .map(({ name, role }, i) => {
      const y = 580 - (projects.length - 1 - i) * 30.5;
      return text(name, 646, y, 23, SEMIBOLD, LIGHT.ink) + text(role, 806, y, 23, REGULAR, LIGHT.text);
    })
    .join("");
  await writeFile(join(out, "og.png"), await png(svg(1200, 630, ground(1200, 630) + lockup(48, 45, unit, LIGHT) + names)));
}

/** The figure starts as the L and takes its shape once. */
function assemble(figure: Figure): string {
  const from = poses(L, [0, size(figure).height - 4]);
  const rules = poses(figure).map(
    (pose, i) =>
      `.f path:nth-child(${i + 1}){animation:p${i} 1s cubic-bezier(.3,1.25,.5,1) ${0.9 + i * 0.06}s backwards}` +
      `@keyframes p${i}{from{transform:${cssTransform(from[i]!)}}to{transform:${cssTransform(pose)}}}`,
  );
  return `<style>@media(prefers-reduced-motion:no-preference){${rules.join("")}}</style>`;
}

const TILE = { width: 260, unit: 22, stage: 132, text: 15 };

/** One project: its figure, its name and what it is. */
function tile({ figure, name, role }: Project, theme: Theme): string {
  const { height } = size(figure);
  const y = TILE.stage - height * TILE.unit;
  return svg(
    TILE.width,
    TILE.stage + 84,
    assemble(figure) +
      `<g class="f" transform="translate(0 ${y}) scale(${TILE.unit / UNIT})">${pieces(poses(figure), theme)}</g>` +
      text(name, 0, TILE.stage + 32, 20, SEMIBOLD, theme.ink) +
      text(role, 0, TILE.stage + 56, TILE.text, REGULAR, theme.text),
    name,
  );
}

/** An image with one file for each GitHub theme. */
const picture = (file: string, alt: string, width: number): string =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="images/${file}-dark.svg"><img src="images/${file}-light.svg" alt="${alt}" width="${width}"></picture>`;

async function profile(repo: string): Promise<void> {
  const folder = join(repo, "profile");
  const images = join(folder, "images");
  await mkdir(images, { recursive: true });
  for (const [name, theme] of [["light", LIGHT], ["dark", DARK]] as const) {
    await writeFile(join(images, `loru-${name}.svg`), svg(560, 400, lockup(0, 0, 100, theme), "Library of Open Reusable Utilities"));
    for (const project of projects) await writeFile(join(images, `${project.id}-${name}.svg`), tile(project, theme));
  }
  await writeFile(join(repo, "logo.png"), await png(icon(1024, 168)));
  const tiles = projects.map((p) => `<a href="${p.repo}">${picture(p.id, `${p.name}: ${p.role}`, TILE.width)}</a>`);
  await writeFile(
    join(folder, "README.md"),
    `<a href="https://loru.org">${picture("loru", "Library of Open Reusable Utilities", 420)}</a>\n\n<br>\n\n` +
      `${count} open-source projects. Each figure is the same four pieces.\nHow to start each one: [loru.org](https://loru.org)\n\n<br>\n\n` +
      `${tiles.join("\n")}\n\n` +
      `Packages: [Docker Hub](https://hub.docker.com/u/loruorg), [Homebrew](${org}/homebrew-tap), [Scoop](${org}/scoop-bucket)\n`,
  );
}

const repo = process.argv[2];
await (repo ? profile(repo) : site());
