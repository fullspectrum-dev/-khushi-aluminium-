import type { ServiceSlug } from '../content/business.ts';

export type ShapeName = ServiceSlug | 'sphere';
type Segment = readonly [number, number, number, number, number, number];

const rand = (spread: number) => (Math.random() - 0.5) * 2 * spread;

/** A rectangle outline in the x/y plane at depth z. */
const rect = (x0: number, y0: number, x1: number, y1: number, z = 0): Segment[] => [
  [x0, y0, z, x1, y0, z],
  [x1, y0, z, x1, y1, z],
  [x1, y1, z, x0, y1, z],
  [x0, y1, z, x0, y0, z],
];

function alongLines(lines: readonly Segment[], count: number, thick: number): Float32Array {
  const lengths = lines.map(([a, b, c, d, e, f]) => Math.hypot(d - a, e - b, f - c));
  const total = lengths.reduce((sum, n) => sum + n, 0);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    let at = Math.random() * total;
    let k = 0;
    while (k < lines.length - 1 && at > lengths[k]!) at -= lengths[k++]!;
    const [a, b, c, d, e, f] = lines[k]!;
    const t = lengths[k]! > 0 ? at / lengths[k]! : 0;
    out[i * 3] = a + (d - a) * t + rand(thick);
    out[i * 3 + 1] = b + (e - b) * t + rand(thick);
    out[i * 3 + 2] = c + (f - c) * t + rand(thick * 1.6);
  }
  return out;
}

function shape(name: ShapeName, count: number): Float32Array {
  switch (name) {
    case 'aluminium-windows':
      return alongLines([...rect(-1.25, -0.85, 1.25, 0.85), ...rect(-1.25, -0.85, 1.25, 0.85, 0.12), ...rect(-1.15, -0.75, 0.08, 0.75, -0.1), ...rect(-0.25, -0.75, 0.95, 0.75, 0.16)], count, 0.035);
    case 'aluminium-doors':
      return alongLines([...rect(-0.62, -1.1, 0.62, 1.1), ...rect(-0.52, -1, 0.52, 1.08, 0.1), ...rect(-0.36, -0.82, 0.36, 0.02, 0.1), ...rect(-0.36, 0.22, 0.36, 0.92, 0.1), [0.44, 0.02, 0.2, 0.44, 0.24, 0.2]], count, 0.035);
    case 'partitions':
      return alongLines([...rect(-1.4, -0.85, 1.4, 0.85), [-0.7, -0.85, 0, -0.7, 0.85, 0], [0, -0.85, 0, 0, 0.85, 0], [0.7, -0.85, 0, 0.7, 0.85, 0], [-1.4, 0.2, 0, 0, 0.2, 0], [0.7, 0.2, 0, 1.4, 0.2, 0], ...rect(0.08, -0.6, 0.62, 0.8, 0.14)], count, 0.035);
    case 'steel-railing': {
      const slope = (x: number) => 0.5 - x * 0.42;
      const lines: Segment[] = [];
      for (const lift of [1, 0.72, 0.44, 0.16]) lines.push([-1.35, slope(-1.35) - lift, 0, 1.35, slope(1.35) - lift, 0]);
      lines.push([-1.35, slope(-1.35) - 1.03, 0.04, 1.35, slope(1.35) - 1.03, 0.04]);
      for (const x of [-1.35, -0.67, 0, 0.67, 1.35]) lines.push([x, slope(x) - 1, 0, x, slope(x) + 0.1, 0]);
      return alongLines(lines, count, 0.035);
    }
    case 'photo-framing':
      return alongLines([...rect(-0.8, -1, 0.8, 1), ...rect(-0.72, -0.92, 0.72, 0.92, 0.06), ...rect(-0.64, -0.84, 0.64, 0.84, 0.1), ...rect(-0.4, -0.56, 0.4, 0.56), [-0.4, 0.4, 0, -0.1, 0, 0], [-0.1, 0, 0, 0.12, 0.26, 0], [0.12, 0.26, 0, 0.4, 0.05, 0]], count, 0.03);
    case 'glass-work': {
      const out = alongLines([...rect(-0.95, -0.9, 0.95, 0.9)], count, 0.03);
      // Two thirds of the points fill the sheet itself.
      for (let i = 0; i < count * 0.62; i++) {
        out[i * 3] = rand(0.95);
        out[i * 3 + 1] = rand(0.9);
        out[i * 3 + 2] = rand(0.02);
      }
      return out;
    }
    case 'sphere': {
      const out = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const y = 1 - (2 * (i + 0.5)) / count;
        const r = Math.sqrt(1 - y * y);
        const a = i * 2.399963;
        const wobble = 1 + rand(0.05) + (Math.random() < 0.06 ? Math.random() * 0.25 : 0);
        out[i * 3] = Math.cos(a) * r * wobble;
        out[i * 3 + 1] = y * wobble;
        out[i * 3 + 2] = Math.sin(a) * r * wobble;
      }
      return out;
    }
  }
}

export interface ParticleField {
  /** 0 = first shape, 1 = second, and so on. Halfway between two the particles are scattered. */
  setMorph: (value: number) => void;
  /** 0 = closed, 1 = opened outwards from the middle. */
  setOpen: (value: number) => void;
  destroy: () => void;
}

const COLOURS = ['#b0794f', '#d9a978', '#f3e4d3'];

export function createParticles(canvas: HTMLCanvasElement, names: readonly ShapeName[], options: { centreY: number; scale: number; above?: HTMLElement | null }): ParticleField {
  const ctx = canvas.getContext('2d');
  const count = window.innerWidth < 768 ? 700 : 1400;
  const shapes = names.map((name) => shape(name, count));
  const noise = new Float32Array(count * 3).map(() => rand(1.5));
  let width = 0;
  let height = 0;
  let size = 0;
  let centre = 0;
  let morph = 0;
  let shown = 0;
  let open = 0;
  let raf = 0;
  let visible = false;
  let angle = -0.5;
  let last = 0;

  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    centre = height * options.centreY;
    size = Math.min(width * 0.29, height * options.scale);
    // On narrow screens the text is stacked underneath, so use the space between the header and the text.
    if (options.above && options.above.offsetWidth > width * 0.6) {
      const top = 84;
      const bottom = options.above.getBoundingClientRect().top - canvas.getBoundingClientRect().top;
      centre = Math.max(top, (top + bottom) / 2);
      size = Math.min(size, Math.max(36, (bottom - top) * 0.4));
    }
  };

  const draw = (now: number) => {
    raf = visible ? requestAnimationFrame(draw) : 0;
    if (!ctx) return;
    const dt = Math.min(50, now - last) / 1000;
    last = now;
    angle += dt * 0.32;
    shown += (morph - shown) * Math.min(1, dt * 5);
    const from = Math.max(0, Math.min(shapes.length - 1, Math.floor(shown)));
    const f = Math.max(0, Math.min(1, shown - from));
    const mix = f * f * (3 - 2 * f);
    const scatter = Math.sin(Math.PI * f) * 0.75;
    const a = shapes[from]!;
    const b = shapes[Math.min(shapes.length - 1, from + 1)]!;
    // Swing rather than spin, so flat shapes never turn edge-on for long.
    const turn = names[0] === 'sphere' ? angle : Math.sin(angle) * 0.75;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    const cx = width / 2;
    const cy = centre;
    const hole = 1 + open * 0.75;

    ctx.clearRect(0, 0, width, height);
    for (let c = 0; c < COLOURS.length; c++) {
      ctx.fillStyle = COLOURS[c]!;
      for (let i = c; i < count; i += COLOURS.length) {
        const j = i * 3;
        const drift = Math.sin(now / 1400 + i) * 0.012;
        const x = (a[j]! + (b[j]! - a[j]!) * mix + noise[j]! * scatter) * hole + drift;
        const y = (a[j + 1]! + (b[j + 1]! - a[j + 1]!) * mix + noise[j + 1]! * scatter) * hole + drift;
        const z = (a[j + 2]! + (b[j + 2]! - a[j + 2]!) * mix + noise[j + 2]! * scatter) * hole;
        const rx = x * cos + z * sin;
        const rz = z * cos - x * sin;
        const depth = 3.4 / (3.4 + rz);
        ctx.globalAlpha = Math.max(0.12, Math.min(1, 0.72 - rz * 0.4)) * (1 - open * 0.45);
        const s = (i % 7 === 0 ? 2.9 : 1.9) * depth;
        ctx.beginPath();
        ctx.arc(cx + rx * size * depth, cy + y * size * depth, s / 1.6, 0, 6.2832);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };

  const io = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    if (visible && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(draw);
    }
  });
  const ro = new ResizeObserver(resize);
  resize();
  io.observe(canvas);
  ro.observe(canvas);

  return {
    setMorph: (value) => { morph = value; },
    setOpen: (value) => { open = value; },
    destroy: () => {
      visible = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    },
  };
}
