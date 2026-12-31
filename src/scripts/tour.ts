import { reducedMotion } from "./motion";

/** Where the line drawing sits behind the phone for each step. */
const ART_MOVES = [
  "translate(0,0) rotate(0)",
  "translate(-6%,4%) rotate(-4deg)",
  "translate(5%,-3%) rotate(3deg)",
  "translate(-3%,-5%) rotate(-2deg)",
];

/** The feature tour: the phone beside the steps shows the step being read. */
export function followTourSteps(): void {
  const steps = [...document.querySelectorAll<HTMLElement>(".step")];
  const shots = [...document.querySelectorAll("#frame .shot img")];
  const dots = [...document.querySelectorAll("#dots i")];
  const tag = document.getElementById("tag");
  const art = document.querySelector<SVGElement>("#frame .art");
  if (!steps.length) return;

  let current = 0;
  const show = (index: number) => {
    if (index === current || index < 0) return;
    current = index;
    const mark = (list: Element[]) => list.forEach((el, i) => el.classList.toggle("on", i === index));
    mark(steps);
    mark(shots);
    mark(dots);
    if (tag) tag.textContent = steps[index]?.dataset.tag ?? "";
    if (art) art.style.transform = ART_MOVES[index] ?? "";
  };

  steps[0]?.classList.add("on");
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => entry.isIntersecting && show(steps.indexOf(entry.target as HTMLElement))),
    { rootMargin: "-45% 0px -45% 0px" },
  );
  steps.forEach((step) => observer.observe(step));

  // The Features menu jumps to its step.
  document.querySelectorAll<HTMLAnchorElement>("[data-step]").forEach((link) =>
    link.addEventListener("click", (event) => {
      const step = steps[Number(link.dataset.step)];
      if (!step) return;
      event.preventDefault();
      step.scrollIntoView({
        behavior: reducedMotion.matches ? "auto" : "smooth",
        block: innerWidth > 900 ? "center" : "start",
      });
    }),
  );
}
