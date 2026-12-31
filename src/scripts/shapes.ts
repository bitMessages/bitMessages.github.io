import { runWhileOnScreen } from "./motion";

/*
 * Material 3 Expressive shapes: the loading-indicator morph from the bitMessages design system.
 * Each shape is a list of radii around a circle; the morph springs from one shape to the next.
 */

const POINTS = 144;
type Radii = number[];
type Outline = (angle: number) => number;

/** Samples an outline at POINTS angles and scales it so its widest point is 1. */
const sample = (outline: Outline): Radii => {
  const radii = Array.from({ length: POINTS }, (_, i) => outline((i / POINTS) * Math.PI * 2));
  const widest = Math.max(...radii);
  return radii.map((r) => r / widest);
};
const smooth = (radii: Radii, k: number): Radii =>
  radii.map((_, i) => {
    let sum = 0;
    for (let j = -k; j <= k; j++) sum += radii[(i + j + radii.length) % radii.length] ?? 0;
    return sum / (2 * k + 1);
  });

const wavy =
  (waves: number, depth: number): Outline =>
  (t) =>
    1 + depth * Math.cos(waves * t);
const polygon =
  (sides: number, turn: number): Outline =>
  (t) => {
    const side = (2 * Math.PI) / sides;
    const x = ((((t + turn) % side) + side) % side) - side / 2;
    return Math.cos(Math.PI / sides) / Math.cos(x);
  };
const stadium =
  (length: number, width: number): Outline =>
  (t) => {
    // Binary search for the edge of a capsule along this angle.
    const dx = Math.cos(t);
    const dy = Math.sin(t);
    const half = length - width;
    let lo = 0;
    let hi = 2;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      const px = dx * mid;
      const py = dy * mid;
      const cx = Math.max(-half, Math.min(half, px));
      if (Math.hypot(px - cx, py) <= width) lo = mid;
      else hi = mid;
    }
    return lo;
  };
const ellipse =
  (a: number, b: number): Outline =>
  (t) =>
    1 / Math.sqrt((Math.cos(t) / a) ** 2 + (Math.sin(t) / b) ** 2);

const SHAPES: Radii[] = [
  sample(wavy(10, 0.11)),
  sample(wavy(9, 0.075)),
  smooth(sample(polygon(5, Math.PI / 2)), 6),
  sample(stadium(1, 0.62)),
  sample(wavy(8, 0.06)),
  sample(wavy(4, 0.11)),
  sample(ellipse(1, 0.8)),
];

const pathFor = (radii: Radii, centre: number, size: number, rotation: number): string => {
  let d = "";
  for (let i = 0; i < POINTS; i++) {
    const t = (i / POINTS) * Math.PI * 2 + rotation;
    const r = (radii[i] ?? 0) * size;
    d += `${i ? "L" : "M"}${(centre + Math.cos(t) * r).toFixed(2)} ${(centre + Math.sin(t) * r).toFixed(2)}`;
  }
  return `${d}Z`;
};

/** Spring stiffness and damping, how long each shape holds, and how fast it turns. */
const KINDS = {
  ld: { stiffness: 800, damping: 0.6, hold: 0.65, spin: 0.9 },
  blob: { stiffness: 120, damping: 0.55, hold: 2.2, spin: 0.08 },
} as const;

function morph(path: SVGPathElement): void {
  const kind = KINDS[path.dataset.morph as keyof typeof KINDS];
  const svg = path.closest("svg");
  if (!kind || !svg) return;
  const size = Number(path.dataset.r);
  const centre = svg.viewBox.baseVal.width / 2;

  let shape = 0;
  let held = 0;
  let progress = 0;
  let velocity = 0;
  let rotation = 0;
  let last = 0;

  const draw = () => {
    const from = SHAPES[shape] ?? [];
    const to = SHAPES[(shape + 1) % SHAPES.length] ?? [];
    const radii = from.map((r, i) => r + ((to[i] ?? r) - r) * progress);
    path.setAttribute(
      "d",
      pathFor(radii, centre, size, rotation + (progress * Math.PI) / 2 + (shape * Math.PI) / 2),
    );
  };

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    // A damped spring towards the next shape, in four small steps for stability.
    const w = Math.sqrt(kind.stiffness);
    for (let s = 0; s < 4; s++) {
      const h = dt / 4;
      velocity += (kind.stiffness * (1 - progress) - 2 * kind.damping * w * velocity) * h;
      progress += velocity * h;
    }
    held += dt;
    if (held > kind.hold) {
      held = 0;
      shape = (shape + 1) % SHAPES.length;
      progress = 0;
      velocity = 0;
    }
    rotation += dt * Math.PI * kind.spin;
    draw();
  };

  draw();
  runWhileOnScreen(svg, frame, { onStart: () => (last = 0) });
}

export function animateShapes(): void {
  document.querySelectorAll<SVGPathElement>("path[data-morph]").forEach(morph);
}
