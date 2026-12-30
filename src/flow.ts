// Moves the river: the current, the ripples of the pointer, and the streams that leave for their projects.
import { type Metric, activity } from "./activity";
import { amount, day } from "./format";
import { GAP, SAMPLES, SWELL, THREAD, outline, streams } from "./river";

interface Spring {
  at: number;
  speed: number;
}

interface Area {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface Stream {
  path: SVGPathElement;
  label: SVGTextElement;
  lane: HTMLElement;
  area: Area;
  /** 0 in the river, 1 at its project. */
  away: Spring;
  /** Height and speed of the ripples. */
  ripple: Float64Array;
  speed: Float64Array;
  x: number[];
  top: number[];
  bottom: number[];
  /** Half the width of the label, in samples. */
  reach: number;
  /** The sample where the label has the most room. */
  spot: Record<Metric, number>;
  shown: boolean;
}

const STEP = 1 / 120;
const LAST = SAMPLES - 1;

const clamp = (value: number, low = 0, high = 1): number => Math.min(high, Math.max(low, value));
const mix = (from: number, to: number, share: number): number => from + (to - from) * share;
/** The change runs along the stream from left to right. */
const sweep = (progress: number, place: number): number => {
  const share = clamp(progress * 1.7 - place * 0.7);
  return share * share * (3 - 2 * share);
};

function find<T extends Element>(root: ParentNode, selector: string, type: new () => T): T {
  const element = root.querySelector(selector);
  if (!(element instanceof type)) throw new Error(`The page has no ${selector}`);
  return element;
}

const main = find(document, "main", HTMLElement);
const riverBox = find(main, ".river", HTMLElement);
const hair = find(main, ".flow line", SVGLineElement);
const tip = find(main, ".tip", HTMLElement);
const pause = find(main, ".pause", HTMLButtonElement);
const buttons = [...main.querySelectorAll<HTMLButtonElement>("[data-metric]")];
const lanes = [...main.querySelectorAll<HTMLElement>(".lane")];
const labels = [...main.querySelectorAll<SVGTextElement>(".flow text")];
const calm = matchMedia("(prefers-reduced-motion: reduce)");

const widths = { commits: streams(activity, "commits"), stars: streams(activity, "stars") };

const river: Stream[] = [...main.querySelectorAll<SVGPathElement>(".flow path")].flatMap((path, i) => {
  const [lane, label] = [lanes[i], labels[i]];
  if (!lane || !label) return [];
  return {
    path,
    label,
    lane,
    area: { left: 0, top: 0, width: 0, height: 0 },
    away: { at: 0, speed: 0 },
    ripple: new Float64Array(SAMPLES),
    speed: new Float64Array(SAMPLES),
    x: new Array<number>(SAMPLES).fill(0),
    top: new Array<number>(SAMPLES).fill(0),
    bottom: new Array<number>(SAMPLES).fill(0),
    reach: 0,
    spot: { commits: 0, stars: 0 },
    shown: true,
  };
});

// The oldest stream leaves first, so it is drawn last and passes in front of the others.
for (const { path } of river) path.parentNode?.prepend(path);

let bed: Area = { left: 0, top: 0, width: 0, height: 0 };
let offset = 0;
let metric: Metric = "commits";
/** 0 shows the commits, 1 shows the stars. */
const shift: Spring = { at: 0, speed: 0 };
const swell: Spring = { at: 0, speed: 0 };
let paused = false;
let clock = 0;
let before = 0;
let scrolled = scrollY;
const pointer = { x: 0, y: 0, dx: 0, dy: 0 };

function follow(spring: Spring, target: number, stiffness: number, seconds: number): void {
  spring.speed += (stiffness * (target - spring.at) - 2 * Math.sqrt(stiffness) * spring.speed) * seconds;
  spring.at += spring.speed * seconds;
}

const thickness = (index: number, sample: number, kind: Metric): number => widths[kind].river[index]?.[sample] ?? 0;

function measure(): void {
  const origin = main.getBoundingClientRect();
  offset = origin.top + scrollY;
  const area = (element: Element): Area => {
    const { left, top, width, height } = element.getBoundingClientRect();
    return { left: left - origin.left, top: top - origin.top, width, height };
  };
  bed = area(riverBox);
  river.forEach((stream, i) => {
    stream.area = area(stream.lane);
    stream.reach = Math.ceil((stream.label.getComputedTextLength() / 2 + 10) / (bed.width / LAST));
    for (const kind of ["commits", "stars"] as const) {
      let room = -1;
      for (let s = stream.reach + 1; s < LAST - stream.reach; s++) {
        let least = Infinity;
        for (let near = s - stream.reach; near <= s + stream.reach; near++) least = Math.min(least, thickness(i, near, kind));
        if (least > room) [room, stream.spot[kind]] = [least, s];
      }
    }
  });
}

const current = (place: number, phase: number): number =>
  0.65 * Math.sin(2 * Math.PI * (1.15 * place - 0.085 * clock) + phase) + 0.35 * Math.sin(2 * Math.PI * (2.3 * place - 0.13 * clock) + 1.3 + 1.7 * phase);

/** The waves pull on their neighbours, so a ripple travels along the stream and fades. */
function ripple({ ripple: height, speed }: Stream): void {
  for (let s = 0; s < SAMPLES; s++) {
    const here = height[s] ?? 0;
    const pull = (height[s - 1] ?? here) + (height[s + 1] ?? here) - 2 * here;
    speed[s] = (speed[s] ?? 0) + (1900 * pull - 9 * here - 1.7 * (speed[s] ?? 0)) * STEP;
  }
  for (let s = 0; s < SAMPLES; s++) height[s] = clamp((height[s] ?? 0) + (speed[s] ?? 0) * STEP, -44, 44);
}

const inside = (area: Area, x: number, y: number, margin = 0): boolean =>
  x >= area.left && x <= area.left + area.width && y >= area.top - margin && y <= area.top + area.height + margin;

function push(scroll: number): void {
  const { x, y, dx, dy } = pointer;
  const moved = dx !== 0 || dy !== 0;
  const inRiver = inside(bed, x, y);
  for (const stream of river) {
    const area = stream.away.at > 0.5 ? stream.area : bed;
    const touched = moved && (stream.away.at > 0.5 ? inside(area, x, y, 24) : inRiver);
    if (!touched && scroll === 0) continue;
    const aside = Math.tanh((area.top + area.height / 2 - y) / 50) * Math.abs(dx) * 0.4;
    for (let s = 0; s < SAMPLES; s++) {
      const distance = touched ? ((stream.x[s] ?? 0) - x) / 70 : 9;
      const near = Math.exp(-distance * distance);
      stream.speed[s] = (stream.speed[s] ?? 0) + near * (dy + aside) * 5 + scroll * 0.35 * Math.sin((Math.PI * s) / LAST);
    }
  }
  pointer.dx = pointer.dy = 0;
}

function draw(): void {
  const room = bed.height * (1 - 2 * SWELL) - river.length * (THREAD + GAP);
  const middle = bed.top + bed.height / 2;
  const wave = swell.at * Math.min(16, bed.height * 0.04);

  for (let s = 0; s < SAMPLES; s++) {
    const place = s / LAST;
    const stars = sweep(shift.at, place);
    const wide = (i: number): number => THREAD + room * mix(thickness(i, s, "commits"), thickness(i, s, "stars"), stars);
    const total = river.reduce((sum, stream, i) => sum + (wide(i) + GAP) * (1 - sweep(stream.away.at, place)), -GAP);
    let y = middle - total / 2;
    river.forEach((stream, i) => {
      const gone = sweep(stream.away.at, place);
      const own = wide(i);
      const inRiver = y + (own * (1 - gone)) / 2;
      y += (own + GAP) * (1 - gone);
      const { area } = stream;
      const alone = mix(widths.commits.alone[i]?.[s] ?? 0, widths.stars.alone[i]?.[s] ?? 0, stars);
      const end = area.left > 0 ? clamp((place * area.width) / 36) : 1;
      const half = mix(own, THREAD + alone * area.height * 0.82 * Math.sqrt(end * (2 - end)), gone) / 2;
      const centre = mix(inRiver, area.top + area.height / 2, gone) + wave * mix(1, 0.6, gone) * current(place, i * 0.8 * gone) + (stream.ripple[s] ?? 0);
      stream.x[s] = mix(bed.left + place * bed.width, area.left + place * area.width, gone);
      stream.top[s] = centre - half;
      stream.bottom[s] = centre + half;
    });
  }

  const from = scrollY - offset - 80;
  const to = from + innerHeight + 160;
  for (const stream of river) {
    const seen = Math.min(...stream.top) < to && Math.max(...stream.bottom) > from;
    if (seen || stream.shown) {
      stream.path.setAttribute("d", outline(stream.x, stream.top, stream.bottom));
      name(stream);
    }
    stream.shown = seen;
  }
}

function name(stream: Stream): void {
  const { label, reach, spot, x, top, bottom } = stream;
  const s = spot[shift.at < 0.5 ? "commits" : "stars"];
  const [left, right] = [Math.max(0, s - reach), Math.min(LAST, s + reach)];
  const middle = (at: number): number => ((top[at] ?? 0) + (bottom[at] ?? 0)) / 2;
  const slope = Math.atan2(middle(right) - middle(left), (x[right] ?? 1) - (x[left] ?? 0));
  let room = Infinity;
  for (let near = left; near <= right; near++) {
    const y = middle(s) + Math.tan(slope) * ((x[near] ?? 0) - (x[s] ?? 0));
    room = Math.min(room, y - (top[near] ?? 0), (bottom[near] ?? 0) - y);
  }
  const opacity = clamp((room - 9) / 3) * clamp(1 - 3 * sweep(stream.away.at, s / LAST)) * clamp(Math.abs(2 * shift.at - 1) * 3 - 2);
  label.setAttribute("transform", `translate(${(x[s] ?? 0).toFixed(1)} ${middle(s).toFixed(1)}) rotate(${((slope * 180) / Math.PI).toFixed(2)})`);
  label.setAttribute("opacity", opacity.toFixed(2));
}

/** A stream leaves the river when its place on the page comes into view. */
const due = ({ area }: Stream): boolean => offset + area.top + area.height / 2 < scrollY + innerHeight - Math.min(120, innerHeight * 0.12);

function frame(now: number): void {
  const seconds = Math.min(0.033, (now - before) / 1000);
  before = now;
  if (!paused) clock += seconds;
  const scroll = paused ? 0 : clamp(scrollY - scrolled, -80, 80);
  scrolled = scrollY;
  push(scroll);
  for (let left = seconds; left > 0; left -= STEP) river.forEach(ripple);
  follow(swell, 1, 3, seconds);
  follow(shift, metric === "stars" ? 1 : 0, 14, seconds);
  for (const stream of river) follow(stream.away, due(stream) ? 1 : 0, 16, seconds);
  draw();
  requestAnimationFrame(frame);
}

function hide(): void {
  tip.hidden = true;
  hair.style.visibility = "hidden";
  for (const { path } of river) path.removeAttribute("data-dim");
}

function read(x: number, y: number): void {
  const alone = river.findIndex((stream) => stream.away.at > 0.5 && inside(stream.area, x, y));
  const area = river[alone]?.area ?? bed;
  if (alone < 0 && !inside(bed, x, y)) return hide();

  const weeks = activity.weeks.length - 1;
  const week = Math.round(((x - area.left) / area.width) * weeks);
  const line = area.left + (week / weeks) * area.width;
  const sample = Math.round(((x - area.left) / area.width) * LAST);
  const over = alone >= 0 ? alone : river.findIndex(({ away, top, bottom }) => away.at < 0.5 && y >= (top[sample] ?? 0) - 1 && y <= (bottom[sample] ?? 0) + 1);
  const value = (i: number): number => activity.projects[i]?.weekly[metric][week] ?? 0;
  const all = amount(activity.projects.reduce((sum, _, i) => sum + value(i), 0), metric);
  const time = `${metric === "commits" ? "7 days to " : ""}${day(activity.weeks[week] ?? "")}`;
  const project = activity.projects[over];

  find(tip, "b", HTMLElement).textContent = project ? `${project.name}: ${amount(value(over), metric)}` : all;
  find(tip, "span", HTMLElement).textContent = project && alone < 0 ? `${all} in total, ${time}` : time;
  tip.hidden = false;
  const left = clamp(line + 14 + tip.offsetWidth > bed.width - 8 ? line - 14 - tip.offsetWidth : line + 14, 8, Math.max(8, bed.width - 8 - tip.offsetWidth));
  tip.style.transform = `translate(${left}px, ${Math.max(area.top, y - tip.offsetHeight - 14)}px)`;

  hair.setAttribute("x1", String(line));
  hair.setAttribute("x2", String(line));
  hair.setAttribute("y1", String(area.top));
  hair.setAttribute("y2", String(area.top + area.height));
  hair.style.visibility = "visible";
  river.forEach(({ path, away }, i) => path.toggleAttribute("data-dim", alone < 0 && over >= 0 && i !== over && away.at < 0.5));
}

function point(event: PointerEvent): void {
  const origin = main.getBoundingClientRect();
  const [x, y] = [event.clientX - origin.left, event.clientY - origin.top];
  if (event.type === "pointermove" && !paused) {
    pointer.dx += clamp(x - pointer.x, -60, 60);
    pointer.dy += clamp(y - pointer.y, -60, 60);
  }
  [pointer.x, pointer.y] = [x, y];
  read(x, y);
}

main.addEventListener("pointermove", point);
main.addEventListener("pointerdown", point);
main.addEventListener("pointerleave", (event) => {
  if (event.pointerType === "mouse") hide();
});

for (const button of buttons) {
  button.addEventListener("click", () => {
    metric = button.dataset.metric === "stars" ? "stars" : "commits";
    for (const other of buttons) other.setAttribute("aria-pressed", String(other === button));
    if (calm.matches) {
      shift.at = metric === "stars" ? 1 : 0;
      draw();
    }
  });
}

pause.addEventListener("click", () => {
  paused = !paused;
  pause.textContent = paused ? "Play" : "Pause";
});

new ResizeObserver(() => {
  measure();
  draw();
}).observe(main);

measure();
document.documentElement.dataset.drawn = "";
if (!calm.matches) {
  document.documentElement.dataset.flow = "";
  pause.hidden = false;
  for (const stream of river) stream.away.at = due(stream) ? 1 : 0;
  requestAnimationFrame((now) => {
    before = now;
    frame(now);
  });
}
draw();
