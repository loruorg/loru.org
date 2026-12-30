// Moves the flower: new dots leave the middle, a wave runs to the rim, the pointer stirs, and the dots of a project gather.
import { activity } from "./activity";
import { BOTTOM, GOLDEN, TOP, swell } from "./flower";

/** Share of the box, the same as the still flower in the page. */
const RADIUS = 215 / 500;
/** Free space between the dots of a project and the others, as a share of the radius. */
const MOAT = 0.1;
const STIFFNESS = 24;
const DAMPING = 6;
/** Reach of the pointer, as a share of the radius. */
const REACH = 0.3;

interface Dot {
  owner: number;
  /** Place in its group, and the length of the group. */
  rank: number;
  length: number;
  /** In the middle, with the chosen project. */
  chosen: boolean;
  /** How many times it went from the middle to the rim. */
  turn: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
}

function find<T extends Element>(root: ParentNode, selector: string, type: new () => T): T {
  const element = root.querySelector(selector);
  if (!(element instanceof type)) throw new Error(`The page has no ${selector}`);
  return element;
}

const box = find(document, ".flower", HTMLElement);
const canvas = find(box, "canvas", HTMLCanvasElement);
const caption = find(document, "figcaption span", HTMLElement);
const pause = find(document, "figcaption button", HTMLButtonElement);
const items = [...document.querySelectorAll<HTMLDetailsElement>("details")];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const context = canvas.getContext("2d");
const everything = caption.textContent;

const dots: Dot[] = activity.latest.map((owner, rank) => ({ owner, rank, length: activity.latest.length, chosen: false, turn: 0, x: 0, y: 0, dx: 0, dy: 0, size: 0 }));

let radius = 0;
let side = 0;
let chosen = -1;
let middle = 0;
/** Dots that left the middle, for the chosen project and for the others. */
let born = { chosen: 0, others: 0 };
let clock = 0;
let life = 0;
let paused = false;
let before = 0;
const pointer = { x: 0, y: 0, dx: 0, dy: 0 };

const clamp = (value: number, low = 0, high = 1): number => Math.min(high, Math.max(low, value));
/** A small group moves slowly, so that it does not flicker. */
const pace = (length: number): number => Math.min(5, length / 70);

function group(project: number): void {
  if (project === chosen) return;
  chosen = project;
  middle = dots.filter(({ owner }) => owner === project).length;
  born = { chosen: 0, others: 0 };
  let [inside, outside] = [0, 0];
  for (const dot of dots) {
    dot.chosen = dot.owner === project;
    dot.rank = dot.chosen ? inside++ : outside++;
    dot.length = dot.chosen ? middle : dots.length - middle;
    dot.turn = 0;
    // A small turn on the way makes the dots swirl into place.
    dot.dx -= dot.y * 1.6;
    dot.dy += dot.x * 1.6;
  }
  caption.textContent = items[project]?.dataset.caption ?? everything;
}

function step(seconds: number, snap = false): void {
  const spacing = radius / Math.sqrt(dots.length);
  born.chosen += pace(middle) * seconds;
  born.others += pace(dots.length - middle) * seconds;
  clock += seconds;
  life = Math.min(1, life + seconds / 3);
  const moat = middle > 0 ? MOAT * radius : 0;
  // The outer dots keep their distance and still end at the rim.
  const scale = (radius - moat) / radius;
  const reach = REACH * radius;
  const stirred = pointer.dx !== 0 || pointer.dy !== 0;

  for (const dot of dots) {
    const steps = dot.rank + (dot.chosen ? born.chosen : born.others);
    const turn = Math.floor(steps / dot.length);
    const age = steps - turn * dot.length;
    const angle = (dot.rank - turn * dot.length) * GOLDEN;
    const far = spacing * scale * Math.sqrt((dot.chosen ? 0 : middle) + age + 0.5) + (dot.chosen ? 0 : moat);
    const x = Math.cos(angle) * far;
    const y = Math.sin(angle) * far;
    const edge = Math.min(10, dot.length * 0.1);
    const visible = turn === 0 && dot.turn === 0 && age < edge ? 1 : clamp(age / edge) * clamp((dot.length - age) / edge);
    const place = far / radius;
    const wave = swell(place, clock, life * 0.9 * Math.sin(3 * angle + 5 * place + clock * 0.35));
    const size = spacing * visible * (middle === 0 ? wave : dot.chosen ? 0.55 + 0.45 * wave : 0.45 * wave);

    if (snap || turn !== dot.turn) {
      Object.assign(dot, { turn, x, y, dx: 0, dy: 0, size: snap ? size : 0 });
      continue;
    }
    if (stirred) {
      // The field of a stream function has no sources, so the dots flow around the pointer and never pile up.
      const [px, py] = [dot.x - pointer.x, dot.y - pointer.y];
      const near = Math.exp(-(px * px + py * py) / (reach * reach));
      if (near > 0.01) {
        const across = (2 * (pointer.dx * py - pointer.dy * px)) / (reach * reach);
        dot.dx += near * (pointer.dx - across * py) * 3.2;
        dot.dy += near * (pointer.dy + across * px) * 3.2;
      }
    }
    dot.dx += (STIFFNESS * (x - dot.x) - DAMPING * dot.dx) * seconds;
    dot.dy += (STIFFNESS * (y - dot.y) - DAMPING * dot.dy) * seconds;
    dot.x += dot.dx * seconds;
    dot.y += dot.dy * seconds;
    dot.size += (size - dot.size) * Math.min(1, seconds * 9);
  }
  pointer.dx = pointer.dy = 0;
}

function draw(): void {
  if (!context) return;
  context.clearRect(-side / 2, -side / 2, side, side);
  context.beginPath();
  for (const { x, y, size } of dots) {
    if (size < 0.05) continue;
    context.moveTo(x + size, y);
    context.arc(x, y, size, 0, 2 * Math.PI);
  }
  context.fill();
}

function resize(): void {
  if (!context) return;
  const grown = box.clientWidth / (side || box.clientWidth);
  side = box.clientWidth;
  radius = side * RADIUS;
  const density = Math.min(2, devicePixelRatio);
  canvas.width = canvas.height = Math.round(side * density);
  context.setTransform(density, 0, 0, density, canvas.width / 2, canvas.height / 2);
  const gradient = context.createLinearGradient(0, -radius, 0, radius);
  gradient.addColorStop(0, TOP);
  gradient.addColorStop(1, BOTTOM);
  context.fillStyle = gradient;
  for (const dot of dots) [dot.x, dot.y] = [dot.x * grown, dot.y * grown];
  draw();
}

function frame(now: number): void {
  const seconds = Math.min(0.033, (now - before) / 1000);
  before = now;
  if (!paused) {
    step(seconds);
    draw();
  }
  requestAnimationFrame(frame);
}

let wait = 0;
function choose(project: number): void {
  clearTimeout(wait);
  // A pointer that crosses the list does not stop at each name.
  wait = window.setTimeout(() => {
    group(project);
    if (calm || paused) {
      step(0, true);
      draw();
    }
  }, 70);
}

const open = (): number => items.findIndex((item) => item.open);

items.forEach((item, project) => {
  item.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") choose(project);
  });
  item.addEventListener("pointerleave", () => choose(open()));
  item.addEventListener("focusin", () => choose(project));
  item.addEventListener("focusout", () => choose(open()));
  item.addEventListener("toggle", () => choose(item.open ? project : open()));
});

box.addEventListener("pointermove", (event) => {
  const { left, top } = box.getBoundingClientRect();
  const [x, y] = [event.clientX - left - side / 2, event.clientY - top - side / 2];
  if (!calm && Math.hypot(x - pointer.x, y - pointer.y) < radius / 2) {
    pointer.dx += x - pointer.x;
    pointer.dy += y - pointer.y;
  }
  [pointer.x, pointer.y] = [x, y];
});

pause.addEventListener("click", () => {
  paused = !paused;
  pause.textContent = paused ? "Play" : "Pause";
});

if (context) {
  resize();
  step(0, true);
  new ResizeObserver(resize).observe(box);
  box.dataset.live = "";
  if (!calm) {
    pause.hidden = false;
    requestAnimationFrame((now) => {
      before = now;
      frame(now);
    });
  }
}
