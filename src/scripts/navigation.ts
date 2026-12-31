/** The header: its shadow on scroll, the drop-down menus, the phone menu sheet, and fitting it on one line. */
export function setUpNavigation(): void {
  const root = document.documentElement;
  const nav = document.getElementById("nav");
  const menu = document.getElementById("menu");
  const burger = document.getElementById("burger");
  const pill = document.querySelector<HTMLElement>(".pill");
  if (!nav || !menu || !burger || !pill) return;

  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 12);
  onScroll();
  addEventListener("scroll", onScroll, { passive: true });

  // Drop-downs: one open at a time.
  const triggers = [...document.querySelectorAll<HTMLButtonElement>(".mi[aria-controls]")];
  const panelOf = (trigger: HTMLElement) =>
    document.getElementById(trigger.getAttribute("aria-controls") ?? "");
  const setOpen = (trigger: HTMLElement, open: boolean) => {
    trigger.setAttribute("aria-expanded", String(open));
    panelOf(trigger)?.classList.toggle("open", open);
  };
  const closeAll = (except?: HTMLElement) => triggers.forEach((t) => t !== except && setOpen(t, false));
  triggers.forEach((trigger) =>
    trigger.addEventListener("click", (event) => {
      event.stopPropagation();
      const open = trigger.getAttribute("aria-expanded") !== "true";
      closeAll(trigger);
      setOpen(trigger, open);
    }),
  );

  // On phones the menu opens as a sheet from the burger button.
  const setSheet = (open: boolean) => {
    menu.classList.toggle("sheet", open);
    burger.setAttribute("aria-expanded", String(open));
  };
  burger.addEventListener("click", (event) => {
    event.stopPropagation();
    setSheet(!menu.classList.contains("sheet"));
  });
  const closeEverything = () => {
    closeAll();
    setSheet(false);
  };
  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element && event.target.closest(".menu"))) closeEverything();
  });
  document.addEventListener("keydown", (event) => event.key === "Escape" && closeEverything());
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeEverything));

  // Long translations don't fit the header: step down to a tighter layout until they do.
  const overflows = () =>
    pill.scrollWidth > pill.clientWidth + 1 ||
    [...menu.children].some((item) => (item as HTMLElement).offsetHeight > 56) ||
    menu.scrollWidth > menu.clientWidth + 1;
  const fit = () => {
    root.classList.remove("tight", "tiny", "snug");
    if (innerWidth > 900 && overflows()) {
      root.classList.add("snug");
      if (overflows()) root.classList.replace("snug", "tight");
    }
    if (pill.scrollWidth > pill.clientWidth + 1) root.classList.add("tiny");
  };
  fit();
  addEventListener("resize", fit);
  document.fonts?.ready.then(fit);
}
