/** Links marked data-placeholder don't work yet (TestFlight before Apple's approval): they do nothing. */
export function disablePlaceholders(): void {
  const soon = document.documentElement.dataset.soon ?? "";
  document.querySelectorAll<HTMLAnchorElement>("a[data-placeholder]").forEach((link) => {
    link.setAttribute("aria-disabled", "true");
    link.title = soon;
    link.addEventListener("click", (event) => event.preventDefault());
  });
}
