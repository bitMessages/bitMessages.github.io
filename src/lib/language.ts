/**
 * Picks the site language for a visitor from the browser's preferred languages.
 *
 * Returns the code of the first preferred language the site has, or null when English comes first or nothing
 * matches, so the English page stays. The function uses nothing outside itself: the root page inlines its source
 * into a script in the head, which runs before the page is drawn.
 */
export function pickLanguage(preferred: readonly string[], available: readonly string[]): string | null {
  /** Old and other codes for languages the site has under another code. */
  const ALIASES: Record<string, string> = { iw: "he", in: "id", no: "nb", nn: "nb", tl: "fil" };
  /** Regions that write European Portuguese. */
  const EUROPEAN_PORTUGUESE = ["pt", "ao", "mz", "cv", "gw", "st", "tl", "mo"];
  /** Regions that write Latin American Spanish. */
  const LATIN_AMERICA = [
    "419",
    "ar",
    "bo",
    "cl",
    "co",
    "cr",
    "cu",
    "do",
    "ec",
    "gt",
    "hn",
    "mx",
    "ni",
    "pa",
    "pe",
    "pr",
    "py",
    "sv",
    "us",
    "uy",
    "ve",
  ];

  const site = new Map(available.map((code) => [code.toLowerCase(), code]));
  const have = (code: string) => site.get(code.toLowerCase()) ?? null;

  /** The site language for one browser tag, or undefined when the site has none for it. */
  const match = (tag: string): string | undefined => {
    const parts = tag.trim().replace(/_/g, "-").toLowerCase().split("-").filter(Boolean);
    const first = parts[0];
    if (!first) return undefined;
    const language = ALIASES[first] ?? first;
    const script = parts.find((p, i) => i > 0 && p.length === 4);
    const region = parts.find((p, i) => i > 0 && (p.length === 2 || /^\d{3}$/.test(p)));

    if (language === "en") return "en";
    if (language === "zh") {
      if (region === "hk" || region === "mo") return have("zh-HK") ?? have("zh-Hant") ?? undefined;
      if (script === "hant" || region === "tw") return have("zh-Hant") ?? undefined;
      return have("zh-Hans") ?? undefined;
    }
    if (language === "pt") {
      const european = region !== undefined && EUROPEAN_PORTUGUESE.includes(region);
      return (european ? have("pt-PT") : have("pt-BR")) ?? have("pt-BR") ?? have("pt-PT") ?? undefined;
    }
    if (language === "es") {
      const latin = region !== undefined && LATIN_AMERICA.includes(region);
      return (latin ? have("es-419") : have("es")) ?? have("es") ?? undefined;
    }
    if (language === "pa") {
      const shahmukhi = script === "arab" || region === "pk";
      return (shahmukhi ? have("pa-PK") : have("pa")) ?? undefined;
    }
    if (region && have(`${language}-${region}`)) return have(`${language}-${region}`) ?? undefined;
    return have(language) ?? undefined;
  };

  for (const tag of preferred) {
    const code = match(tag);
    if (code === "en") return null;
    if (code) return code;
  }
  return null;
}

/** Where the site remembers a language picked by hand in the menu. */
export const LANGUAGE_STORAGE_KEY = "bm-lang";
