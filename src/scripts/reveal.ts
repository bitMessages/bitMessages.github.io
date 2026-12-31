/** Sections marked .rv fade in the first time they scroll into view. */
export function revealOnScroll(): void {
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }),
    { rootMargin: "0px 0px -8% 0px" },
  );
  document.querySelectorAll(".rv").forEach((el) => observer.observe(el));
}
