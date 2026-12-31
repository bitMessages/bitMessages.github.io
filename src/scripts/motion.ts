/** The visitor's "reduce motion" setting. Every animation on the page checks it. */
export const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

export interface LoopHooks {
  /** Called each time the loop starts again, before its first frame. */
  onStart?(): void;
  /** Called when the reduce-motion setting changes, while the loop is stopped. */
  onMotionChange?(): void;
}

/**
 * Runs `frame` on every animation frame, but only while `target` is on screen,
 * the tab is visible and the visitor allows motion.
 */
export function runWhileOnScreen(target: Element, frame: (now: number) => void, hooks: LoopHooks = {}): void {
  let raf = 0;
  let onScreen = false;

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    frame(now);
  };
  const start = () => {
    if (raf || !onScreen || reducedMotion.matches || document.hidden) return;
    hooks.onStart?.();
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  new IntersectionObserver(([entry]) => {
    onScreen = entry?.isIntersecting ?? false;
    if (onScreen) start();
    else stop();
  }).observe(target);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  reducedMotion.addEventListener("change", () => {
    stop();
    hooks.onMotionChange?.();
    start();
  });
}
