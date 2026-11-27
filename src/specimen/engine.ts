import { CELL, createTargets, HIDDEN, INK, MARK, MUTE, rotate, type Form, type Targets } from "./form";

export type FormFactory = (n: number) => Form;

interface Slot {
  form: Form;
  targets: Targets;
  since: number;
}

const CAMERA = 3;
const SPREAD = 0.6; // seconds between the first and the last cell to leave
const REPEL_RADIUS = 84;
const REPEL_PUSH = 26;

/**
 * One set of cells on a canvas. Each cell springs toward the target that the
 * active form gives it; on a change of form the cells leave in a sweep.
 */
export class Specimen {
  readonly n: number;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly factories: Record<string, FormFactory>;
  private readonly slots = new Map<string, Slot>();
  private readonly colours: string[];

  private readonly px: Float32Array;
  private readonly py: Float32Array;
  private readonly pz: Float32Array;
  private readonly vx: Float32Array;
  private readonly vy: Float32Array;
  private readonly vz: Float32Array;
  private readonly size: Float32Array;
  private readonly tone: Uint8Array;
  private readonly stiff: Float32Array;
  private readonly jitter: Float32Array;
  private readonly leaveAt: Float32Array;
  private readonly sx: Float32Array;
  private readonly sy: Float32Array;
  private readonly ox: Float32Array;
  private readonly oy: Float32Array;
  private readonly drawSize: Float32Array;
  private readonly drawTone: Uint8Array;

  private current: Slot | null = null;
  private previous: Slot | null = null;
  private lastLeave = 0;
  private width = 0;
  private height = 0;
  private dpr = 1;
  private clock = 0;
  private last = 0;
  private frame = 0;
  private tiltX = 0;
  private tiltY = 0;
  private aimX = 0;
  private aimY = 0;
  private pointerX = -1e4;
  private pointerY = -1e4;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    factories: Record<string, FormFactory>,
    colours: { ink: string; mute: string; mark: string },
    private readonly still: boolean,
  ) {
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) throw new Error("2D canvas is not available");
    this.ctx = ctx;
    this.factories = factories;
    this.colours = [colours.ink, colours.mute, colours.mark];

    const rect = canvas.getBoundingClientRect();
    this.n = Math.round(Math.min(1800, Math.max(900, (rect.width * rect.height) / 420)));
    const f = () => new Float32Array(this.n);
    this.px = f();
    this.py = f();
    this.pz = f();
    this.vx = f();
    this.vy = f();
    this.vz = f();
    this.size = f();
    this.stiff = f();
    this.jitter = f();
    this.leaveAt = f();
    this.sx = f();
    this.sy = f();
    this.ox = f();
    this.oy = f();
    this.drawSize = f();
    this.tone = new Uint8Array(this.n);
    this.drawTone = new Uint8Array(this.n);
    for (let i = 0; i < this.n; i++) {
      this.stiff[i] = 70 + ((i * 7919) % 53);
      this.jitter[i] = ((i * 104729) % 1000) / 1000;
    }
    this.resize();
  }

  /** Seconds the form `id` needs to show its whole story once. */
  dwell(id: string): number {
    return this.slot(id)?.form.dwell ?? 0;
  }

  /** Makes `id` the active form. The first call places the cells without flight. */
  show(id: string): void {
    const slot = this.slot(id);
    if (!slot || slot === this.current) return;
    slot.form.reset();
    slot.since = this.clock;

    const first = !this.current;
    this.previous = first ? null : this.current;
    this.current = slot;

    if (first || this.still) {
      slot.form.update(this.still ? slot.form.still : 0, slot.targets);
      this.snap(slot.targets);
      this.draw();
      return;
    }

    // Cells leave in a sweep from left to right, with some jitter.
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < this.n; i++) {
      const x = this.sx[i]!;
      if (x < min) min = x;
      if (x > max) max = x;
    }
    const range = Math.max(1, max - min);
    for (let i = 0; i < this.n; i++) {
      const order = ((this.sx[i]! - min) / range) * 0.75 + this.jitter[i]! * 0.25;
      this.leaveAt[i] = this.clock + order * SPREAD;
    }
    this.lastLeave = this.clock + SPREAD;
  }

  private slot(id: string): Slot | undefined {
    let slot = this.slots.get(id);
    const factory = this.factories[id];
    if (!slot && factory) {
      slot = { form: factory(this.n), targets: createTargets(this.n), since: 0 };
      this.slots.set(id, slot);
    }
    return slot;
  }

  start(): void {
    if (this.still || this.frame) return;
    this.last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(1 / 30, (now - this.last) / 1000);
      this.last = now;
      this.step(dt);
      this.draw();
      this.frame = requestAnimationFrame(loop);
    };
    this.frame = requestAnimationFrame(loop);
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.width = rect.width;
    this.height = rect.height;
    this.canvas.width = Math.round(rect.width * this.dpr);
    this.canvas.height = Math.round(rect.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (this.still || !this.frame) this.draw();
  }

  /** Pointer position in canvas pixels. Pass null when the pointer is gone. */
  point(x: number | null, y: number | null): void {
    if (x === null || y === null) {
      this.pointerX = this.pointerY = -1e4;
      this.aimX = this.aimY = 0;
      return;
    }
    this.pointerX = x;
    this.pointerY = y;
    const clampUnit = (v: number) => Math.max(-1, Math.min(1, v));
    this.aimX = clampUnit((x - this.width / 2) / (this.width / 2)) * 0.32;
    this.aimY = clampUnit((y - this.height / 2) / (this.height / 2)) * 0.2;
  }

  private snap(t: Targets): void {
    for (let i = 0; i < this.n; i++) {
      this.px[i] = t.pos[i * 3]!;
      this.py[i] = t.pos[i * 3 + 1]!;
      this.pz[i] = t.pos[i * 3 + 2]!;
      this.vx[i] = this.vy[i] = this.vz[i] = 0;
      this.size[i] = t.size[i]!;
      if (t.tone[i] !== HIDDEN) this.tone[i] = t.tone[i]!;
    }
  }

  private step(dt: number): void {
    this.clock += dt;
    const now = this.clock;
    const cur = this.current;
    if (!cur) return;
    const prev = this.previous && now < this.lastLeave ? this.previous : null;
    if (!prev) this.previous = null;
    cur.form.update(now - cur.since, cur.targets);
    if (prev) prev.form.update(now - prev.since, prev.targets);

    this.tiltX += (this.aimX - this.tiltX) * (1 - Math.exp(-dt * 3));
    this.tiltY += (this.aimY - this.tiltY) * (1 - Math.exp(-dt * 3));
    const grow = 1 - Math.exp(-dt * 9);

    for (let i = 0; i < this.n; i++) {
      const t = prev && now < this.leaveAt[i]! ? prev.targets : cur.targets;
      const i3 = i * 3;
      const dx = t.pos[i3]! - this.px[i]!;
      const dy = t.pos[i3 + 1]! - this.py[i]!;
      const dz = t.pos[i3 + 2]! - this.pz[i]!;
      const k = this.stiff[i]!;
      const c = 2 * 0.74 * Math.sqrt(k);
      // In flight, a swirl bends the path so cells arc instead of sliding.
      const far = Math.min(1, Math.abs(dx) + Math.abs(dy));
      const swirl = far * 9;
      const ax = k * dx - c * this.vx[i]! + Math.sin(this.py[i]! * 6 + now * 1.7 + this.jitter[i]! * 6) * swirl;
      const ay = k * dy - c * this.vy[i]! + Math.cos(this.px[i]! * 6 - now * 1.3) * swirl;
      const az = k * dz - c * this.vz[i]!;
      this.vx[i] = this.vx[i]! + ax * dt;
      this.vy[i] = this.vy[i]! + ay * dt;
      this.vz[i] = this.vz[i]! + az * dt;
      this.px[i] = this.px[i]! + this.vx[i]! * dt;
      this.py[i] = this.py[i]! + this.vy[i]! * dt;
      this.pz[i] = this.pz[i]! + this.vz[i]! * dt;
      this.size[i] = this.size[i]! + (t.size[i]! - this.size[i]!) * grow;
      if (t.tone[i] !== HIDDEN) this.tone[i] = t.tone[i]!;
    }
  }

  private draw(): void {
    const { ctx, width, height, dpr } = this;
    ctx.clearRect(0, 0, width, height);
    const scale = Math.min(width, height) * 0.46;
    const cell = Math.min(5, Math.max(2.2, CELL * scale));
    const cx = width / 2;
    const cy = height / 2;
    const pull = 1 - Math.exp(-1 / 6);

    // Project once, then draw tone by tone so the mark sits on top.
    const sizes = this.drawSize;
    for (let i = 0; i < this.n; i++) {
      const [x, y, z] = rotate(this.px[i]!, this.py[i]!, this.pz[i]!, this.tiltX, this.tiltY);
      const k = CAMERA / (CAMERA - z);
      let sx = cx + x * scale * k;
      let sy = cy - y * scale * k;
      this.sx[i] = sx;
      this.sy[i] = sy;
      // The pointer pushes nearby cells aside.
      const ddx = sx - this.pointerX;
      const ddy = sy - this.pointerY;
      const d = Math.hypot(ddx, ddy);
      let tx = 0;
      let ty = 0;
      if (d < REPEL_RADIUS && d > 0.01) {
        const f = (1 - d / REPEL_RADIUS) ** 2 * REPEL_PUSH;
        tx = (ddx / d) * f;
        ty = (ddy / d) * f;
      }
      this.ox[i] = this.ox[i]! + (tx - this.ox[i]!) * pull;
      this.oy[i] = this.oy[i]! + (ty - this.oy[i]!) * pull;
      sx += this.ox[i]!;
      sy += this.oy[i]!;
      this.sx[i] = sx;
      this.sy[i] = sy;
      sizes[i] = this.size[i]! * cell * k;
      // Depth cue: far ink cells recede to the muted tone.
      this.drawTone[i] = this.tone[i] === INK && z < -0.42 ? MUTE : this.tone[i]!;
    }

    for (const tone of [MUTE, INK, MARK]) {
      ctx.fillStyle = this.colours[tone]!;
      ctx.beginPath();
      for (let i = 0; i < this.n; i++) {
        if (this.drawTone[i] !== tone) continue;
        const s = sizes[i]!;
        if (s < 0.4) continue;
        const x = Math.round((this.sx[i]! - s / 2) * dpr) / dpr;
        const y = Math.round((this.sy[i]! - s / 2) * dpr) / dpr;
        ctx.rect(x, y, s, s);
      }
      ctx.fill();
    }
  }
}
