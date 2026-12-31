import { reducedMotion } from "./motion";

/** Where the visitor's own pick is kept. The head script reads it before the first paint. */
const STORAGE_KEY = "bm-theme";

/** The theme follows the device, unless the visitor picks one with the moon and sun button. */
export function setUpTheme(): void {
  const root = document.documentElement;
  const button = document.getElementById("theme");
  if (!button) return;
  const systemDark = matchMedia("(prefers-color-scheme: dark)");

  const apply = () => {
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : systemDark.matches;
    root.classList.toggle("is-dark", dark);
    button.setAttribute("aria-label", (dark ? button.dataset.light : button.dataset.dark) ?? "");
    button.setAttribute("aria-pressed", String(dark));
  };

  apply();
  systemDark.addEventListener("change", apply);
  button.addEventListener("click", () => {
    const theme = root.classList.contains("is-dark") ? "light" : "dark";
    root.dataset.theme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Storage can be blocked; the pick then lasts for this page only.
    }
    if (document.startViewTransition && !reducedMotion.matches) document.startViewTransition(apply);
    else apply();
  });
}
