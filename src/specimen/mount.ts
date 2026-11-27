import { Specimen, type FormFactory } from "./engine";
import { field } from "./forms/field";
import { molecule } from "./forms/molecule";
import { trace } from "./forms/trace";
import { traffic } from "./forms/traffic";
import { turmite } from "./forms/turmite";

const FORMS: Record<string, FormFactory> = { field, mossflux: molecule, mcpd: trace, micaforge: traffic, turmite };
const OPEN_MS = 900;

/**
 * Wires the specimen to the page. The active project is the hovered or
 * focused index entry, else the plate at the reading line, else the hero's
 * own slow cycle.
 */
export const mount = (): void => {
  const canvas = document.querySelector<HTMLCanvasElement>("[data-specimen]");
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  if (!canvas || !hero) return;

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = getComputedStyle(document.documentElement);
  const colour = (name: string) => css.getPropertyValue(name).trim();
  const specimen = new Specimen(
    canvas,
    FORMS,
    { ink: colour("--ink"), mute: colour("--mute"), mark: colour("--mark") },
    still,
  );

  const entries = [...document.querySelectorAll<HTMLElement>("[data-project]")];
  const plates = [...document.querySelectorAll<HTMLElement>("[data-plate]")];
  const order = entries.map((e) => e.dataset["project"]!);
  const labels = new Map(plates.map((p) => [p.dataset["plate"]!, p.dataset["label"] ?? ""]));

  let hovered: string | null = null;
  let scrolled: string | null = null;
  let cycled = order[0]!;
  let active = "";
  let heroInView = true;
  let timer = 0;

  const apply = () => {
    const next = hovered ?? scrolled ?? cycled;
    if (next === active) return;
    active = next;
    specimen.show(active);
    for (const e of entries) e.toggleAttribute("data-active", e.dataset["project"] === active);
    for (const p of plates) p.toggleAttribute("data-active", p.dataset["plate"] === active);
    canvas.setAttribute("aria-label", labels.get(active) ?? "");
  };

  // Each specimen stays as long as its own story takes, then the next one comes.
  const restartCycle = () => {
    clearTimeout(timer);
    if (still) return;
    timer = window.setTimeout(() => {
      if (!hovered && !scrolled && heroInView && !document.hidden) {
        cycled = order[(order.indexOf(cycled) + 1) % order.length]!;
        apply();
      }
      restartCycle();
    }, Math.max(4, specimen.dwell(cycled)) * 1000);
  };

  for (const entry of entries) {
    const id = entry.dataset["project"]!;
    const enter = () => {
      hovered = id;
      cycled = id;
      apply();
      restartCycle();
    };
    const leave = () => {
      hovered = null;
      restartCycle();
      apply();
    };
    entry.addEventListener("pointerenter", enter);
    entry.addEventListener("focus", enter);
    entry.addEventListener("pointerleave", leave);
    entry.addEventListener("blur", leave);
  }

  // The plate that crosses the reading line drives the specimen.
  let pending = false;
  const read = () => {
    pending = false;
    const line = innerHeight * (matchMedia("(min-width: 60rem)").matches ? 0.5 : 0.72);
    const hit = plates.find((p) => {
      const r = p.getBoundingClientRect();
      return r.top <= line && r.bottom > line;
    });
    const id = hit?.dataset["plate"] ?? null;
    if (id !== scrolled) {
      scrolled = id;
      apply();
    }
  };
  addEventListener("scroll", () => {
    if (!pending) {
      pending = true;
      requestAnimationFrame(read);
    }
  }, { passive: true });

  // The pointer tilts and pushes the specimen only while it is over the canvas.
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (x >= 0 && y >= 0 && x <= r.width && y <= r.height) specimen.point(x, y);
    else specimen.point(null, null);
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => specimen.point(null, null));

  new IntersectionObserver(([e]) => {
    heroInView = e?.isIntersecting ?? false;
  }).observe(hero);

  let visible = true;
  const run = () => (visible && !document.hidden ? specimen.start() : specimen.stop());
  new IntersectionObserver(([e]) => {
    visible = e?.isIntersecting ?? false;
    run();
  }).observe(canvas);
  document.addEventListener("visibilitychange", run);
  new ResizeObserver(() => specimen.resize()).observe(canvas);

  // Opening: the drawer of cells at rest, then the first specimen assembles.
  if (still) {
    apply();
  } else {
    specimen.show("field");
    run();
    setTimeout(() => {
      read();
      apply();
    }, OPEN_MS);
  }
  restartCycle();
};
