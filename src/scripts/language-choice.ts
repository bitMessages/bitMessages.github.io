import { LANGUAGE_STORAGE_KEY } from "../lib/language";

/** Remembers a language picked in the menu, so the root page doesn't send the visitor elsewhere next time. */
export function rememberLanguageChoice(): void {
  document.querySelectorAll<HTMLAnchorElement>("a[data-lang]").forEach((link) =>
    link.addEventListener("click", () => {
      try {
        localStorage.setItem(LANGUAGE_STORAGE_KEY, link.dataset.lang ?? "");
      } catch {
        // Storage can be blocked; the link still opens the language, it just isn't remembered.
      }
    }),
  );
}
