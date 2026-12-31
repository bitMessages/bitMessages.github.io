# bitmessages.github.io

The website of [bitMessages](https://github.com/bitMessages/bitMessages), served by GitHub Pages at https://bitmessages.github.io/.

## Build

The site is built with [Astro](https://astro.build) and TypeScript. It needs Node.js 22.23.4 or newer.

```bash
npm ci
npm run dev           # local server with live reload
npm run build         # the site in dist/
npm run preview       # serve dist/
npm test              # strings and language detection
npm run check         # type check
npm run format        # Prettier; npm run format:check only checks
npm run icons         # render the favicon and home-screen icons again
```

Nothing built is committed. On every push to `main`, the workflow in `.github/workflows/deploy.yml` checks, tests and builds the site and publishes `dist/` to GitHub Pages. Pull requests run the same checks without publishing. In the repository settings, Pages → Build and deployment → Source must be **GitHub Actions**.

## Layout

- `src/pages`: English at `/`, every other language at `/<code>/`, and `sitemap.xml`.
- `src/layouts/Page.astro`: the head (title, canonical and hreflang links, icons) and the order of the sections.
- `src/components`: one component per section in `sections/`, plus the store badges, icons, wordmark and line drawing.
- `src/scripts`: the page's behaviour, one TypeScript module per feature (theme, menus, tour, code rain, shapes).
- `src/styles`: fonts, the light and dark themes, and the rest of the CSS.
- `src/config.ts`: where the join-the-beta steps send people (testers group, Google Play opt-in, TestFlight, APK).
- `public`: fonts, screenshots, icons, `robots.txt` and the web manifest, served as they are.

## Languages

The strings are in `src/i18n/<code>.json`, one file per language (64, the same as bitchat), and `src/i18n/langs.json` lists them with their names and direction. A missing string falls back to English; `npm test` fails on a language file with missing or unknown keys. To add a language, add its file and its line in `langs.json`.

The root page opens in the visitor's language: a small script in its head reads the browser's preferred languages and moves to the first one the site has, unless English comes earlier. A language picked in the menu is remembered in the browser and wins, English included. Pages such as `/de/` never redirect, and nothing is sent anywhere. The matching is in `src/lib/language.ts`.

## Licenses

The site follows the app: GNU GPL version 3. Brand icons come from [Simple Icons](https://simpleicons.org) (CC0). The fonts Newsreader and Roboto Flex are under the SIL Open Font License 1.1 (`public/fonts/`).
