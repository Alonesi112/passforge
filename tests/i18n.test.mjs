import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  DEFAULT_LOCALE,
  LANG_STORAGE_KEY,
  MESSAGES,
  SUPPORTED_LOCALES,
  applyLocale,
  arabicPluralForm,
  formatCharacters,
  formatWords,
  getLocale,
  initI18n,
  isRtl,
  readSavedLocale,
  saveLocale,
  setLocale,
  t,
  translate,
} from "../i18n.js";
import { analyzeStrength, formatCrackTime } from "../generator.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (name) => fs.readFileSync(path.join(ROOT, name), "utf8");

const placeholderNames = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

/* ───────────────────────────── Dictionaries ───────────────────────────── */

test("every English message has an Arabic translation with matching placeholders", () => {
  const enKeys = Object.keys(MESSAGES.en);
  const arKeys = new Set(Object.keys(MESSAGES.ar));

  assert.deepEqual(SUPPORTED_LOCALES, ["en", "ar"]);
  assert.equal(DEFAULT_LOCALE, "en");

  for (const key of enKeys) {
    assert.ok(arKeys.has(key), `missing Arabic message: ${key}`);
    assert.equal(typeof MESSAGES.en[key], "string", `English value for ${key}`);
    assert.ok(MESSAGES.en[key].length > 0, `empty English message: ${key}`);
    assert.equal(typeof MESSAGES.ar[key], "string", `Arabic value for ${key}`);
    assert.ok(MESSAGES.ar[key].trim().length > 0, `empty Arabic message: ${key}`);
    assert.deepEqual(
      placeholderNames(MESSAGES.ar[key]),
      placeholderNames(MESSAGES.en[key]),
      `placeholder mismatch for ${key}`,
    );
  }
});

test("Arabic messages are actually translated", () => {
  for (const [key, value] of Object.entries(MESSAGES.ar)) {
    assert.match(
      value,
      /[\u0600-\u06FF]/,
      `Arabic message ${key} has no Arabic script: ${JSON.stringify(value)}`,
    );
  }
});

test("every translation key used in index.html exists in Arabic", () => {
  const html = read("index.html");
  const used = new Set();

  for (const match of html.matchAll(/\bdata-i18n(?:-html)?="([^"]+)"/g)) {
    used.add(match[1]);
  }
  for (const match of html.matchAll(/\bdata-i18n-attr="([^"]+)"/g)) {
    for (const part of match[1].split(";")) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      const separator = trimmed.indexOf(":");
      assert.ok(separator > 0, `malformed data-i18n-attr entry: ${trimmed}`);
      used.add(trimmed.slice(separator + 1).trim());
    }
  }

  assert.ok(used.size >= 100, `expected many tagged strings, found ${used.size}`);

  const missing = [...used].filter((key) => !(key in MESSAGES.ar));
  assert.deepEqual(missing, [], `index.html keys missing from Arabic: ${missing.join(", ")}`);
});

test("every literal t() key in app.js exists in both dictionaries", () => {
  const source = read("app.js");
  const keys = new Set();
  for (const match of source.matchAll(/\bt\(\s*["']([^"']+)["']/g)) {
    keys.add(match[1]);
  }
  // Keys used through t(`strength.${score}`).
  for (const score of [1, 2, 3, 4, 5]) keys.add(`strength.${score}`);

  assert.ok(keys.size >= 10, `expected dynamic message keys, found ${keys.size}`);
  for (const key of keys) {
    assert.ok(key in MESSAGES.en, `app.js key missing from English: ${key}`);
    assert.ok(key in MESSAGES.ar, `app.js key missing from Arabic: ${key}`);
  }
});

test("language switch markup and LTR-safe outputs are present in index.html", () => {
  const html = read("index.html");

  assert.match(html, /class="lang-switch"/);
  assert.match(html, /data-lang="en"/);
  assert.match(html, /data-lang="ar"/);
  assert.match(html, /passforge\.lang/);

  // Generated outputs stay left-to-right inside an RTL Arabic page.
  for (const id of ["passwordOutput", "passphraseOutput", "nameOutput", "emailOutput"]) {
    const tag = html.match(new RegExp(`<output[^>]*id="${id}"[^>]*>`));
    assert.ok(tag, `output #${id} not found`);
    assert.match(tag[0], /dir="ltr"/, `#${id} must be dir="ltr"`);
  }

  // Free-text name field handles either script.
  const nameInput = html.match(/<input[^>]*id="emailName"[^>]*>/);
  assert.ok(nameInput, "input #emailName not found");
  assert.match(nameInput[0], /dir="auto"/, '#emailName must be dir="auto"');
});

test("the mock sign-in UI and auth code are fully removed", () => {
  const html = read("index.html");
  const app = read("app.js");
  const extras = read("extras.js");

  for (const source of [html, app, extras]) {
    assert.doesNotMatch(
      source,
      /signinBtn|signinLabel|authDialog|mockAccount|googleContinueBtn|createAccountBtn|confirmContinueBtn/,
    );
  }
  assert.doesNotMatch(html, /<dialog\b/i);
  assert.doesNotMatch(app, /\bdialog\b/i);
});

/* ───────────────────────────── Lookup helpers ───────────────────────────── */

test("translate() interpolates variables and falls back safely", () => {
  assert.equal(
    translate("strength.meterValue", { label: "Fort Knox", bits: 155 }, "en"),
    "Fort Knox, 155 bits of entropy",
  );
  assert.equal(
    translate("strength.meterValue", { label: "حصن منيع", bits: 155 }, "ar"),
    "حصن منيع، 155 بت من الإنتروبيا",
  );
  // Unknown variables are left intact rather than printing "undefined".
  assert.equal(
    translate("strength.meterValue", { label: "Weak" }, "en"),
    "Weak, {bits} bits of entropy",
  );
  assert.equal(translate("copy.copy", {}, "ar"), "نسخ");
  assert.equal(translate("does.not.exist", {}, "ar"), "does.not.exist");
});

test("Arabic plural forms and character-count formatting", () => {
  const forms = { one: "A", two: "B", few: "C", many: "D" };
  assert.equal(arabicPluralForm(0, forms), "A");
  assert.equal(arabicPluralForm(1, forms), "A");
  assert.equal(arabicPluralForm(2, forms), "B");
  assert.equal(arabicPluralForm(3, forms), "C");
  assert.equal(arabicPluralForm(10, forms), "C");
  assert.equal(arabicPluralForm(11, forms), "D");
  assert.equal(arabicPluralForm(24, forms), "D");
  assert.equal(arabicPluralForm(99, forms), "D");
  assert.equal(arabicPluralForm(103, forms), "C");
  assert.equal(arabicPluralForm(111, forms), "D");

  assert.equal(formatCharacters(1, "en"), "1 character");
  assert.equal(formatCharacters(24, "en"), "24 characters");
  assert.equal(formatCharacters(0, "en"), "0 characters");

  assert.equal(formatCharacters(1, "ar"), "1 حرف");
  assert.equal(formatCharacters(2, "ar"), "2 حرفان");
  assert.equal(formatCharacters(3, "ar"), "3 أحرف");
  assert.equal(formatCharacters(11, "ar"), "11 حرفاً");
  assert.equal(formatCharacters(24, "ar"), "24 حرفاً");
  assert.equal(formatCharacters(64, "ar"), "64 حرفاً");
  assert.equal(formatCharacters(103, "ar"), "103 أحرف");

  assert.equal(formatWords(1, "en"), "1 word");
  assert.equal(formatWords(4, "en"), "4 words");
  assert.equal(formatWords(1, "ar"), "1 كلمة");
  assert.equal(formatWords(2, "ar"), "2 كلمتان");
  assert.equal(formatWords(4, "ar"), "4 كلمات");
  assert.equal(formatWords(11, "ar"), "11 كلمة");
});

/* ───────────────────────────── Locale state + persistence ───────────────────────────── */

test("isRtl() only flags Arabic", () => {
  assert.equal(isRtl("ar"), true);
  assert.equal(isRtl("en"), false);
  assert.equal(isRtl("fr"), false);
});

test("readSavedLocale and saveLocale use the passforge.lang key safely", () => {
  const store = new Map();
  const fakeStorage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
  };
  Object.defineProperty(globalThis, "localStorage", {
    value: fakeStorage,
    configurable: true,
    writable: true,
  });

  try {
    assert.equal(readSavedLocale(), null);

    store.set(LANG_STORAGE_KEY, "ar");
    assert.equal(readSavedLocale(), "ar");
    store.set(LANG_STORAGE_KEY, "en");
    assert.equal(readSavedLocale(), "en");
    store.set(LANG_STORAGE_KEY, "fr");
    assert.equal(readSavedLocale(), null);

    assert.equal(saveLocale("ar"), "ar");
    assert.equal(store.get(LANG_STORAGE_KEY), "ar");
    // Unsupported values normalize to English rather than being stored raw.
    assert.equal(saveLocale("fr"), "en");
    assert.equal(store.get(LANG_STORAGE_KEY), "en");

    // Throwing storage (private mode / blocked) never breaks the page.
    Object.defineProperty(globalThis, "localStorage", {
      value: {
        getItem() {
          throw new Error("blocked");
        },
        setItem() {
          throw new Error("blocked");
        },
      },
      configurable: true,
      writable: true,
    });
    assert.equal(readSavedLocale(), null);
    assert.equal(saveLocale("ar"), "ar");
  } finally {
    delete globalThis.localStorage;
  }
});

/* ───────────────────────────── DOM application (fake root) ───────────────────────────── */

function makeElement(initial = {}) {
  const attrs = new Map(Object.entries(initial.attrs ?? {}));
  return {
    textContent: initial.textContent ?? "",
    innerHTML: initial.innerHTML ?? "",
    getAttribute(name) {
      return attrs.has(name) ? attrs.get(name) : null;
    },
    setAttribute(name, value) {
      attrs.set(name, String(value));
    },
    removeAttribute(name) {
      attrs.delete(name);
    },
    hasAttribute(name) {
      return attrs.has(name);
    },
  };
}

function makeFakeRoot() {
  const text = makeElement({ textContent: "Copy" });
  text.setAttribute("data-i18n", "copy.copy");
  const rich = makeElement({ innerHTML: "A name.<br><em>Yours.</em>" });
  rich.setAttribute("data-i18n-html", "extras.title");
  const attr = makeElement({
    attrs: {
      "aria-label": "Copy password to clipboard",
      placeholder: "e.g. Maya Chen",
      "data-i18n-attr": "aria-label:gen.copyAria; placeholder:forge.email.namePlaceholder",
    },
  });

  return {
    documentElement: { lang: "en", dir: "ltr" },
    querySelectorAll(selector) {
      if (selector === "[data-i18n]") return [text];
      if (selector === "[data-i18n-html]") return [rich];
      if (selector === "[data-i18n-attr]") return [attr];
      return [];
    },
    elements: { text, rich, attr },
  };
}

test("initI18n captures English originals, applies Arabic, and restores on switch", () => {
  const root = makeFakeRoot();

  assert.equal(initI18n(root, "ar"), "ar");
  assert.equal(getLocale(), "ar");
  assert.equal(root.documentElement.lang, "ar");
  assert.equal(root.documentElement.dir, "rtl");
  assert.equal(root.elements.text.textContent, MESSAGES.ar["copy.copy"]);
  assert.equal(root.elements.rich.innerHTML, MESSAGES.ar["extras.title"]);
  assert.equal(root.elements.attr.getAttribute("aria-label"), MESSAGES.ar["gen.copyAria"]);
  assert.equal(
    root.elements.attr.getAttribute("placeholder"),
    MESSAGES.ar["forge.email.namePlaceholder"],
  );

  assert.equal(setLocale("en", { root }), "en");
  assert.equal(getLocale(), "en");
  assert.equal(root.documentElement.lang, "en");
  assert.equal(root.documentElement.dir, "ltr");
  assert.equal(root.elements.text.textContent, "Copy");
  assert.equal(root.elements.rich.innerHTML, "A name.<br><em>Yours.</em>");
  assert.equal(root.elements.attr.getAttribute("aria-label"), "Copy password to clipboard");
  assert.equal(root.elements.attr.getAttribute("placeholder"), "e.g. Maya Chen");

  // Switching back to Arabic reuses the captured originals.
  assert.equal(applyLocale("ar", root), "ar");
  assert.equal(root.elements.text.textContent, MESSAGES.ar["copy.copy"]);
  assert.equal(root.documentElement.dir, "rtl");

  // Unknown locales normalize to English.
  assert.equal(setLocale("fr", { root }), "en");
  assert.equal(root.elements.text.textContent, "Copy");
});

test("setLocale persists only when asked", () => {
  const store = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    value: {
      getItem: (key) => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => store.set(key, String(value)),
    },
    configurable: true,
    writable: true,
  });
  try {
    const root = makeFakeRoot();
    initI18n(root, "en");
    setLocale("ar", { root });
    assert.equal(store.has(LANG_STORAGE_KEY), false);
    setLocale("ar", { root, persist: true });
    assert.equal(store.get(LANG_STORAGE_KEY), "ar");
    setLocale("en", { root, persist: true });
    assert.equal(store.get(LANG_STORAGE_KEY), "en");
  } finally {
    delete globalThis.localStorage;
    applyLocale("en", makeFakeRoot());
  }
});

test("t() uses the active locale", () => {
  const root = makeFakeRoot();
  try {
    initI18n(root, "en");
    assert.equal(t("copy.copy"), "Copy");
    setLocale("ar", { root });
    assert.equal(t("copy.copy"), "نسخ");
    setLocale("en", { root });
    assert.equal(t("copy.copy"), "Copy");
  } finally {
    applyLocale("en", makeFakeRoot());
  }
});

/* ───────────────────────────── Localized crack times ───────────────────────────── */

test("formatCrackTime localizes durations and plural rules into Arabic", () => {
  assert.equal(formatCrackTime(0.4, "ar"), "أقل من ثانية");
  assert.equal(formatCrackTime(-1, "ar"), "وقت طويل جداً");
  assert.equal(formatCrackTime(Infinity, "ar"), "وقت طويل جداً");

  assert.equal(formatCrackTime(1, "ar"), "ثانية واحدة");
  assert.equal(formatCrackTime(2, "ar"), "ثانيتان");
  assert.equal(formatCrackTime(5, "ar"), "5 ثوانٍ");
  assert.equal(formatCrackTime(11, "ar"), "11 ثانية");
  assert.equal(formatCrackTime(45, "ar"), "45 ثانية");

  assert.equal(formatCrackTime(60, "ar"), "دقيقة واحدة");
  assert.equal(formatCrackTime(120, "ar"), "دقيقتان");
  assert.equal(formatCrackTime(300, "ar"), "5 دقائق");

  assert.equal(formatCrackTime(3600, "ar"), "ساعة واحدة");
  assert.equal(formatCrackTime(7200, "ar"), "ساعتان");
  assert.equal(formatCrackTime(5 * 3600, "ar"), "5 ساعات");
  assert.equal(formatCrackTime(11 * 3600, "ar"), "11 ساعة");

  assert.equal(formatCrackTime(86400, "ar"), "يوم واحد");
  assert.equal(formatCrackTime(3 * 86400, "ar"), "3 أيام");
  assert.equal(formatCrackTime(11 * 86400, "ar"), "11 يوماً");

  const strong = analyzeStrength("x".repeat(24), { length: 24 });
  assert.equal(formatCrackTime(strong.crackSeconds, "ar"), "7.4 × 10²⁷ سنة");
  assert.equal(formatCrackTime(strong.crackSeconds, "en"), "7.4 × 10²⁷ years");
  // Omitting the locale keeps the original English behaviour.
  assert.equal(formatCrackTime(strong.crackSeconds), "7.4 × 10²⁷ years");
});
