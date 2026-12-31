import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const dir = new URL("../src/i18n/", import.meta.url);
const read = (name: string): Record<string, string> => JSON.parse(readFileSync(new URL(name, dir), "utf8"));

const en = read("en.json");
const languages = (read("langs.json") as unknown as string[][]).map(([code]) => code);
// Platform names that read the same in most languages and may stay English.
const mayFallBack = new Set(["and_h", "ios_h"]);

test("every language in langs.json has its strings, and every strings file is listed", () => {
  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".json") && f !== "langs.json")
    .map((f) => f.slice(0, -5));
  assert.deepEqual([...files].sort(), [...languages].sort());
});

for (const code of languages.filter((c) => c !== "en")) {
  test(`${code} has every English key and no other`, () => {
    const own = read(`${code}.json`);
    const missing = Object.keys(en).filter((k) => !(k in own) && !mayFallBack.has(k));
    const extra = Object.keys(own).filter((k) => !(k in en));
    assert.deepEqual(missing, [], "missing keys");
    assert.deepEqual(extra, [], "keys English doesn't have");
  });
}
