import type { APIRoute } from "astro";
import { languages, pathFor } from "../i18n";

/** One entry per language page, each listing every translation, as Google asks for multilingual sites. */
export const GET: APIRoute = ({ site }) => {
  const url = (code: string) => new URL(pathFor(code), site).href;
  const alternates = languages
    .map((l) => `<xhtml:link rel="alternate" hreflang="${l.bcp47}" href="${url(l.code)}"/>`)
    .join("");
  const entries = languages.map((l) => `<url><loc>${url(l.code)}</loc>${alternates}</url>`).join("\n");
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    `${entries}\n</urlset>\n`;
  return new Response(body, { headers: { "Content-Type": "application/xml" } });
};
