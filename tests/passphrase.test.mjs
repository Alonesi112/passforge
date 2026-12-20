import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  NUMBER_CHOICES,
  NUMBER_MAX,
  NUMBER_MIN,
  PASSPHRASE_DEFAULTS,
  PASSPHRASE_LIMITS,
  PASSPHRASE_WORDS,
  PASSPHRASE_WORD_COUNT,
  SEPARATORS,
  SEPARATOR_KEYS,
  estimatePassphraseBits,
  generatePassphrase,
  normalizePassphraseOptions,
} from "../passphrase.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (name) => fs.readFileSync(path.join(ROOT, name), "utf8");

test("local word list has at least 1000 unique, readable English words", () => {
  assert.ok(PASSPHRASE_WORDS.length >= 1000, `too few words: ${PASSPHRASE_WORDS.length}`);
  assert.equal(PASSPHRASE_WORD_COUNT, PASSPHRASE_WORDS.length);
  assert.ok(Object.isFrozen(PASSPHRASE_WORDS));

  const unique = new Set(PASSPHRASE_WORDS);
  assert.equal(unique.size, PASSPHRASE_WORDS.length, "word list contains duplicates");

  for (const word of PASSPHRASE_WORDS) {
    assert.match(word, /^[a-z]{3,8}$/, `unexpected word: ${word}`);
  }

  for (const common of ["apple", "river", "garden", "winter", "music"]) {
    assert.ok(unique.has(common), `missing common word: ${common}`);
  }
});

test("default passphrase has four dashed lowercase words", () => {
  for (let i = 0; i < 50; i += 1) {
    const passphrase = generatePassphrase();
    assert.match(passphrase, /^[a-z]{3,8}(-[a-z]{3,8}){3}$/, passphrase);

    const words = passphrase.split("-");
    assert.equal(words.length, PASSPHRASE_DEFAULTS.words);
    for (const word of words) {
      assert.ok(PASSPHRASE_WORDS.includes(word), `word not in local list: ${word}`);
    }
  }
});

test("word count, separators, capitalization, and numbers are honored", () => {
  for (let words = PASSPHRASE_LIMITS.minWords; words <= PASSPHRASE_LIMITS.maxWords; words += 1) {
    for (const separator of SEPARATOR_KEYS) {
      for (const capitalize of [false, true]) {
        for (const addNumber of [false, true]) {
          const passphrase = generatePassphrase({ words, separator, capitalize, addNumber });
          const parts = passphrase.split(SEPARATORS[separator]);
          const expectedParts = words + (addNumber ? 1 : 0);
          assert.equal(parts.length, expectedParts, passphrase);

          const wordParts = addNumber ? parts.slice(0, -1) : parts;
          for (const word of wordParts) {
            const pattern = capitalize ? /^[A-Z][a-z]{2,7}$/ : /^[a-z]{3,8}$/;
            assert.match(word, pattern, `unexpected word "${word}" in ${passphrase}`);
            assert.ok(
              PASSPHRASE_WORDS.includes(word.toLowerCase()),
              `word not in local list: ${word}`,
            );
          }

          if (addNumber) {
            const number = Number(parts.at(-1));
            assert.match(parts.at(-1), /^[1-9][0-9]$/);
            assert.ok(number >= NUMBER_MIN && number <= NUMBER_MAX, `number out of range: ${number}`);
          } else {
            assert.doesNotMatch(passphrase, /[0-9]/, `unexpected number: ${passphrase}`);
          }
        }
      }
    }
  }
});

test("rejects invalid word counts, separators, and odd input", () => {
  for (const words of [0, 2, 9, 3.5, NaN, Infinity, "4", null]) {
    assert.throws(() => generatePassphrase({ words }), RangeError, `words: ${String(words)}`);
    assert.throws(() => estimatePassphraseBits({ words }), RangeError, `words: ${String(words)}`);
  }

  for (const separator of ["", "slash", "comma", null, 1]) {
    assert.throws(
      () => generatePassphrase({ separator }),
      RangeError,
      `separator: ${String(separator)}`,
    );
  }
});

test("normalizePassphraseOptions applies defaults without mutating input", () => {
  const input = { words: 5 };
  const normalized = normalizePassphraseOptions(input);
  assert.deepEqual(normalized, { ...PASSPHRASE_DEFAULTS, words: 5 });
  assert.deepEqual(input, { words: 5 });
  assert.deepEqual(normalizePassphraseOptions({ words: undefined }), { ...PASSPHRASE_DEFAULTS });
});

test("entropy reflects words, list size, and the optional number only", () => {
  const perWord = Math.log2(PASSPHRASE_WORD_COUNT);

  for (let words = PASSPHRASE_LIMITS.minWords; words <= PASSPHRASE_LIMITS.maxWords; words += 1) {
    const base = words * perWord;
    assert.ok(Math.abs(estimatePassphraseBits({ words }) - base) < 1e-9);
    assert.ok(
      Math.abs(
        estimatePassphraseBits({ words, addNumber: true }) -
          (base + Math.log2(NUMBER_CHOICES)),
      ) < 1e-9,
    );
    assert.equal(
      estimatePassphraseBits({ words, capitalize: true }),
      estimatePassphraseBits({ words, capitalize: false }),
    );
    assert.equal(
      estimatePassphraseBits({ words, separator: "dot" }),
      estimatePassphraseBits({ words, separator: "dash" }),
    );
  }

  assert.equal(NUMBER_CHOICES, NUMBER_MAX - NUMBER_MIN + 1);
  assert.equal(Math.round(estimatePassphraseBits()), 45);
  assert.equal(Math.round(estimatePassphraseBits({ addNumber: true })), 51);
});

test("uses the supplied crypto source and rejection sampling", () => {
  const values = [
    0xffffffff, 0, 0xffffffff, 0, 0xffffffff, 0, // three words, first sample rejected each time
  ];
  let calls = 0;
  const fakeCrypto = {
    getRandomValues(array) {
      array[0] = values[calls];
      calls += 1;
      return array;
    },
  };

  const passphrase = generatePassphrase(
    { words: 3, separator: "dot", capitalize: false, addNumber: false },
    fakeCrypto,
  );
  assert.equal(passphrase, "able.able.able");
  assert.equal(calls, 6);
});

test("capitalization and numbers use the injected crypto source", () => {
  const fakeCrypto = {
    getRandomValues(array) {
      array[0] = 0; // first word, lowest two-digit number
      return array;
    },
  };

  assert.equal(
    generatePassphrase(
      { words: 4, separator: "space", capitalize: true, addNumber: true },
      fakeCrypto,
    ),
    "Able Able Able Able 10",
  );
});

test("generated passphrases have plenty of variety", () => {
  const samples = new Set(Array.from({ length: 200 }, () => generatePassphrase()));
  assert.ok(samples.size >= 195, `expected varied passphrases, got ${samples.size}/200`);
});

test("engine and word list stay offline and never use Math.random", () => {
  for (const file of ["passphrase.js", "words.js"]) {
    const code = read(file)
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/.*$/gm, "");
    assert.doesNotMatch(code, /Math\.random\s*\(/, `${file} uses Math.random`);
    assert.doesNotMatch(code, /\bfetch\s*\(|XMLHttpRequest|https?:\/\//, `${file} touches the network`);
  }

  const engine = read("passphrase.js");
  assert.match(engine, /secureRandomInt/);
  assert.match(engine, /from "\.\/words\.js"/);
  assert.match(read("words.js"), /export const PASSPHRASE_WORDS/);
});
