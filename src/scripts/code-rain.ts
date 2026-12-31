import { reducedMotion, runWhileOnScreen } from "./motion";

/** Falling code: the one idea kept from the first site. */
const GLYPHS = "01bitMessages0x1F2A9CE7D4B3";
const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)] ?? "0";

const PALETTES = {
  light: { glyph: "#04140A", fade: "rgba(0,255,68,.14)", base: "#00FF44", alpha: 0.42, stillAlpha: 0.35 },
  dark: { glyph: "#00FF44", fade: "rgba(2,19,7,.12)", base: "#021307", alpha: 0.9, stillAlpha: 0.8 },
};

function rain(canvas: HTMLCanvasElement): void {
  const context = canvas.getContext("2d");
  if (!context) return;
  const ctx = context;
  const colours = canvas.dataset.rain === "dark" ? PALETTES.dark : PALETTES.light;
  let width = 0;
  let height = 0;
  let size = 18;
  let columns = 0;
  let drops: number[] = [];
  let last = 0;

  const fit = () => {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    width = box.width;
    height = box.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    size = width < 600 ? 14 : 18;
    columns = Math.ceil(width / size);
    drops = Array.from({ length: columns }, () => (Math.random() * -height) / size);
    ctx.fillStyle = colours.base;
    ctx.fillRect(0, 0, width, height);
    ctx.font = `${size}px ui-monospace,Menlo,monospace`;
  };

  // About 18 frames a second is enough for falling characters.
  const frame = (now: number) => {
    if (now - last < 55) return;
    last = now;
    ctx.fillStyle = colours.fade;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = colours.glyph;
    ctx.globalAlpha = colours.alpha;
    for (let i = 0; i < columns; i++) {
      const y = (drops[i] ?? 0) * size;
      if (y > 0) ctx.fillText(randomGlyph(), i * size, y);
      drops[i] = (drops[i] ?? 0) + 1;
      if (y > height && Math.random() > 0.975) drops[i] = Math.random() * -20;
    }
    ctx.globalAlpha = 1;
  };

  /** With reduced motion: one still picture of trails instead of the animation. */
  const still = () => {
    ctx.fillStyle = colours.base;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = colours.glyph;
    for (let i = 0; i < columns; i++) {
      const length = 4 + Math.floor(Math.random() * 14);
      const top = Math.random() * height;
      for (let k = 0; k < length; k++) {
        ctx.globalAlpha = colours.stillAlpha * (k / length);
        ctx.fillText(randomGlyph(), i * size, top + k * size);
      }
    }
    ctx.globalAlpha = 1;
  };

  const refit = () => {
    fit();
    if (reducedMotion.matches) still();
  };

  refit();
  runWhileOnScreen(canvas, frame, { onMotionChange: refit });
  let resizeTimer = 0;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(refit, 150);
  });
}

export function startCodeRain(): void {
  document.querySelectorAll<HTMLCanvasElement>("canvas[data-rain]").forEach(rain);
}
