import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pickLanguage } from "../src/lib/language.ts";

const codes: string[] = JSON.parse(
  readFileSync(new URL("../src/i18n/langs.json", import.meta.url), "utf8"),
).map(([code]: [string]) => code);
const pick = (...preferred: string[]) => pickLanguage(preferred, codes);

test("stays on English when English comes first or nothing matches", () => {
  assert.equal(pick("en-US", "de"), null);
  assert.equal(pick("en"), null);
  assert.equal(pick(), null);
  assert.equal(pick("xx", "yy-ZZ"), null);
  assert.equal(pick("xx", "en-GB", "de"), null);
});

test("takes the first preferred language the site has, before English", () => {
  assert.equal(pick("de-DE", "en"), "de");
  assert.equal(pick("xx", "ru", "en"), "ru");
  assert.equal(pick("ka-GE"), "ka");
  assert.equal(pick("ar-EG"), "ar");
  assert.equal(pick("RU_ru"), "ru");
});

test("maps Chinese by script and region", () => {
  for (const tag of ["zh", "zh-CN", "zh-SG", "zh-Hans", "zh-Hans-CN"])
    assert.equal(pick(tag), "zh-Hans", tag);
  for (const tag of ["zh-TW", "zh-Hant", "zh-Hant-TW"]) assert.equal(pick(tag), "zh-Hant", tag);
  for (const tag of ["zh-HK", "zh-MO", "zh-Hant-HK"]) assert.equal(pick(tag), "zh-HK", tag);
});

test("maps Portuguese, Spanish and Punjabi to the right variant", () => {
  assert.equal(pick("pt"), "pt-BR");
  assert.equal(pick("pt-BR"), "pt-BR");
  assert.equal(pick("pt-PT"), "pt-PT");
  assert.equal(pick("pt-AO"), "pt-PT");
  assert.equal(pick("es"), "es");
  assert.equal(pick("es-ES"), "es");
  assert.equal(pick("es-MX"), "es-419");
  assert.equal(pick("es-419"), "es-419");
  assert.equal(pick("es-US"), "es-419");
  assert.equal(pick("pa"), "pa");
  assert.equal(pick("pa-IN"), "pa");
  assert.equal(pick("pa-PK"), "pa-PK");
  assert.equal(pick("pa-Arab"), "pa-PK");
});

test("understands old and other codes", () => {
  assert.equal(pick("iw"), "he");
  assert.equal(pick("in-ID"), "id");
  assert.equal(pick("no"), "nb");
  assert.equal(pick("nb-NO"), "nb");
  assert.equal(pick("tl"), "fil");
  assert.equal(pick("fil-PH"), "fil");
  assert.equal(pick("sr-Latn-RS"), "sr");
});

test("every site language is reachable by its own code", () => {
  for (const code of codes.filter((c) => c !== "en")) assert.equal(pick(code), code, code);
});

test("only returns codes the site has", () => {
  assert.equal(pickLanguage(["zh-TW"], ["en", "zh-Hans"]), null);
  assert.equal(pickLanguage(["zh-HK"], ["en", "zh-Hant"]), "zh-Hant");
  assert.equal(pickLanguage(["pt-PT"], ["en", "pt-BR"]), "pt-BR");
});
