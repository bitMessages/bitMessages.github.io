// @ts-check
import { defineConfig } from "astro/config";

// GitHub Pages serves this repository at the root of bitmessages.github.io.
// English is the root page and every other language lives at /<code>/.
export default defineConfig({
  site: "https://bitmessages.github.io",
  trailingSlash: "always",
  build: {
    format: "directory",
    // One small stylesheet: inline it so the first paint needs no extra request.
    inlineStylesheets: "always",
  },
});
