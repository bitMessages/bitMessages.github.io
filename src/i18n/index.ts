import languageRows from "./langs.json";
import en from "./en.json";

/** Every string on the page. English is the reference: it has every key. */
export type Strings = typeof en;
export type StringKey = keyof Strings;

export interface Language {
  /** Our code, also the folder the page lives in: "ru", "pt-BR", "zh-Hans". */
  code: string;
  /** The language's name in that language, for the language menu. */
  name: string;
  dir: "ltr" | "rtl";
  /** BCP 47 tag for lang and hreflang: "sr-Cyrl", "pa-Arab-PK". */
  bcp47: string;
}

type LanguageRow = [code: string, name: string, dir: string, bcp47: string];

export const DEFAULT_LANGUAGE = "en";

/** Every language the site has, English first, in the order of the language menu. */
export const languages: readonly Language[] = (languageRows as LanguageRow[]).map(
  ([code, name, dir, bcp47]) => ({ code, name, dir: dir === "rtl" ? "rtl" : "ltr", bcp47 }),
);

const translations = import.meta.glob<Partial<Strings>>("./*.json", {
  eager: true,
  import: "default",
});

/** The strings for one language. A key the translation lacks falls back to English. */
export function stringsFor(code: string): Strings {
  if (code === DEFAULT_LANGUAGE) return en;
  const own = translations[`./${code}.json`];
  if (!own) throw new Error(`There is no src/i18n/${code}.json`);
  return { ...en, ...own };
}

export function languageFor(code: string): Language {
  const language = languages.find((l) => l.code === code);
  if (!language) throw new Error(`${code} is not in src/i18n/langs.json`);
  return language;
}

/** Where a language's page is served: English at the root, the rest one folder down. */
export function pathFor(code: string): string {
  return code === DEFAULT_LANGUAGE ? "/" : `/${code}/`;
}

/** The short code on the language button: "RU", "PT-BR", "ZH-Hans". */
export function shortLabel(code: string): string {
  const [base = code, ...rest] = code.split("-");
  return [base.toUpperCase(), ...rest.map((part) => (part.length <= 3 ? part.toUpperCase() : part))].join("-");
}
