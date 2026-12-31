import { reducedMotion } from "./motion";

/** The two hero phones drift apart a little as the page scrolls. */
export function driftHeroPhones(): void {
  const stage = document.getElementById("stage");
  if (!stage) return;
  let pending = 0;

  const update = () => {
    pending = 0;
    const box = stage.getBoundingClientRect();
    // -1 when the stage is a screen below the middle of the view, 1 when a screen above.
    const p = Math.max(-1, Math.min(1, (box.top + box.height / 2 - innerHeight / 2) / innerHeight));
    stage.style.setProperty("--py1", `${(p * 40).toFixed(1)}px`);
    stage.style.setProperty("--py2", `${(-p * 40).toFixed(1)}px`);
    stage.style.setProperty("--s", (1 - Math.max(0, p) * 0.06).toFixed(3));
  };

  addEventListener(
    "scroll",
    () => {
      if (reducedMotion.matches || pending) return;
      pending = requestAnimationFrame(update);
    },
    { passive: true },
  );
  dispatchEvent(new Event("scroll"));
}
