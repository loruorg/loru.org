// Plays the loop on a canvas that covers the mark. The first frame is the mark.

import { DURATION, frame, type Outline } from "./loop";

/** How long the page is still before the loop starts. */
const IDLE = 1500;
const UNITS = 4;

/** Draws the same corner curve as the SVG mark, so the first frame matches it. */
function trace(context: CanvasRenderingContext2D, outline: Outline): void {
  outline.forEach(([[x, y], radius], i) => {
    const towards = ([toX, toY]: readonly [number, number]): [number, number] => {
      const length = Math.hypot(toX - x, toY - y) || 1;
      return [x + ((toX - x) / length) * radius, y + ((toY - y) / length) * radius];
    };
    const enter = towards(outline.at(i - 1)![0]);
    if (i === 0) context.moveTo(...enter);
    else context.lineTo(...enter);
    context.quadraticCurveTo(x, y, ...towards(outline[(i + 1) % outline.length]![0]));
  });
  context.closePath();
}

type Rgb = readonly [number, number, number];

function colour(style: CSSStyleDeclaration, name: string): Rgb {
  const hex = style.getPropertyValue(name).trim().replace(/^#(.)(.)(.)$/, "#$1$1$2$2$3$3");
  return [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as unknown as Rgb;
}

export interface Parts {
  hero: HTMLElement;
  canvas: HTMLCanvasElement;
  button: HTMLButtonElement;
}

export function mountLoop({ hero, canvas, button }: Parts): void {
  const context = canvas.getContext("2d");
  if (!context || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const style = getComputedStyle(document.documentElement);
  const ink = colour(style, "--ink");
  const grey = colour(style, "--grey");
  const mix = (tone: number): string => `rgb(${ink.map((c, i) => Math.round(c + (grey[i]! - c) * tone)).join(" ")})`;

  let inView = false;
  let pointed = false;
  let paused = false;
  let running = false;
  let handle = 0;
  let timer = 0;
  let last = 0;
  let time = 0;

  const paint = (): void => {
    const { shapes, clip } = frame(time);
    const scale = canvas.width / UNITS;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
    context.save();
    if (clip) {
      context.beginPath();
      trace(context, clip);
      context.clip();
    }
    for (const { tone, outline } of shapes) {
      context.fillStyle = mix(tone);
      context.beginPath();
      trace(context, outline);
      context.fill();
    }
    context.restore();
  };

  const tick = (now: number): void => {
    // A long gap means that the page was not drawn, so the loop does not jump.
    time = (time + Math.min(now - last, 50) / 1000) % DURATION;
    last = now;
    paint();
    handle = requestAnimationFrame(tick);
  };

  const start = (): void => {
    running = true;
    last = performance.now();
    canvas.dataset.on = "";
    handle = requestAnimationFrame(tick);
  };

  const stop = (): void => {
    running = false;
    clearTimeout(timer);
    cancelAnimationFrame(handle);
  };

  const update = (): void => {
    if (pointed) {
      // The figure of the project takes over, and the loop starts again from the mark.
      stop();
      delete canvas.dataset.on;
      time = 0;
      return;
    }
    if (paused || !inView || document.hidden) {
      stop();
      return;
    }
    if (running) return;
    clearTimeout(timer);
    timer = window.setTimeout(start, time === 0 ? IDLE : 0);
  };

  new ResizeObserver(() => {
    canvas.width = canvas.height = Math.round(canvas.clientWidth * devicePixelRatio);
    paint();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    inView = entry?.isIntersecting ?? false;
    update();
  }).observe(canvas);
  document.addEventListener("visibilitychange", update);

  const isPointed = (): boolean => hero.querySelector("[data-figure]:is(:hover,:focus-visible)") !== null;
  for (const name of ["pointerover", "pointerout", "focusin", "focusout"]) {
    hero.addEventListener(name, () =>
      queueMicrotask(() => {
        if (pointed === isPointed()) return;
        pointed = !pointed;
        update();
      }),
    );
  }

  button.hidden = false;
  button.addEventListener("click", () => {
    paused = !paused;
    button.textContent = paused ? "Play" : "Pause";
    update();
  });
}
