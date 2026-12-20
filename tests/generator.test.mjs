import test from "node:test";
import assert from "node:assert/strict";

import {
  AMBIGUOUS_CHARS,
  CHARSETS,
  CHARSET_KEYS,
  DEFAULTS,
  LIMITS,
  STRENGTH_TIERS,
  analyzeStrength,
  estimateEntropyBits,
  formatCrackTime,
  generatePassword,
  getCharacterPool,
  normalizeOptions,
  secureRandomInt,
} from "../generator.js";

const ALL = CHARSETS.uppercase + CHARSETS.lowercase + CHARSETS.numbers + CHARSETS.symbols;
const AMBIGUOUS = new Set(AMBIGUOUS_CHARS);

function classOf(char) {
  for (const key of CHARSET_KEYS) {
    if (CHARSETS[key].includes(char)) return key;
  }
  return null;
}

function assertUsesOnlyAllowedChars(password, options = {}) {
  const exclude = options.excludeAmbiguous ?? DEFAULTS.excludeAmbiguous;
  for (const char of password) {
    assert.ok(ALL.includes(char), `unexpected character: ${char}`);
    if (exclude) assert.ok(!AMBIGUOUS.has(char), `ambiguous character leaked: ${char}`);
  }
}

test("default password is 24 characters and includes all four character types", () => {
  for (let i = 0; i < 100; i += 1) {
    const password = generatePassword();
    assert.equal(password.length, DEFAULTS.length);
    assertUsesOnlyAllowedChars(password);

    for (const key of CHARSET_KEYS) {
      const hasOne = [...password].some((char) => CHARSETS[key].includes(char));
      assert.ok(hasOne, `generated password is missing ${key}: ${password}`);
    }
  }
});

test("generated passwords are not deterministic", () => {
  const samples = new Set(Array.from({ length: 50 }, () => generatePassword()));
  assert.ok(samples.size >= 49, `expected unique passwords, got ${samples.size}/50`);
});

test("guarantees at least one character from each enabled set for every length", () => {
  const combos = [
    { uppercase: true, lowercase: true, numbers: true, symbols: true },
    { uppercase: true, lowercase: false, numbers: false, symbols: false },
    { uppercase: false, lowercase: false, numbers: true, symbols: true },
    { uppercase: true, lowercase: true, numbers: false, symbols: true },
  ];

  for (const combo of combos) {
    const activeKeys = CHARSET_KEYS.filter((key) => combo[key]);
    for (let length = LIMITS.minLength; length <= 20; length += 3) {
      for (let i = 0; i < 20; i += 1) {
        const password = generatePassword({ ...combo, length });
        assert.equal(password.length, length);

        for (const char of password) {
          assert.ok(
            activeKeys.some((key) => CHARSETS[key].includes(char)),
            `character ${char} is not from an enabled set`,
          );
        }
        for (const key of activeKeys) {
          const hasOne = [...password].some((char) => CHARSETS[key].includes(char));
          assert.ok(hasOne, `missing ${key} for combo ${JSON.stringify(combo)}`);
        }
      }
    }
  }
});

test("disabled character types never appear", () => {
  for (let i = 0; i < 50; i += 1) {
    const lettersOnly = generatePassword({
      length: 32,
      uppercase: true,
      lowercase: true,
      numbers: false,
      symbols: false,
    });
    assert.match(lettersOnly, /^[A-Za-z]{32}$/);

    const digitsOnly = generatePassword({
      length: 12,
      uppercase: false,
      lowercase: false,
      numbers: true,
      symbols: false,
    });
    assert.match(digitsOnly, /^[0-9]{12}$/);
  }
});

test("excludeAmbiguous removes every confusable character", () => {
  for (let i = 0; i < 200; i += 1) {
    const password = generatePassword({
      length: 64,
      excludeAmbiguous: true,
    });
    assertUsesOnlyAllowedChars(password, { excludeAmbiguous: true });
    for (const char of AMBIGUOUS_CHARS) {
      assert.ok(!password.includes(char), `found ambiguous ${char}`);
    }
  }

  const { poolSize } = getCharacterPool({ excludeAmbiguous: true });
  assert.equal(poolSize, ALL.length - AMBIGUOUS_CHARS.length);
});

test("supports boundary lengths", () => {
  for (const length of [LIMITS.minLength, LIMITS.maxLength, 16, 24, 32, 48]) {
    const password = generatePassword({ length });
    assert.equal(password.length, length);
    assertUsesOnlyAllowedChars(password);
  }
});

test("rejects invalid lengths and empty character selections", () => {
  for (const length of [0, -1, 7, 65, 24.5, NaN, Infinity, "24", null]) {
    assert.throws(() => generatePassword({ length }), RangeError, `length ${String(length)}`);
  }

  assert.throws(
    () =>
      generatePassword({
        uppercase: false,
        lowercase: false,
        numbers: false,
        symbols: false,
      }),
    /at least one character type/i,
  );
  assert.throws(() => getCharacterPool({ symbols: false, numbers: false, uppercase: false, lowercase: false }), /at least one/);
});

test("normalizeOptions applies defaults without mutating input", () => {
  const input = { length: 16 };
  const normalized = normalizeOptions(input);
  assert.deepEqual(normalized, { ...DEFAULTS, length: 16 });
  assert.deepEqual(input, { length: 16 });

  assert.deepEqual(normalizeOptions({ length: undefined, uppercase: undefined }), {
    ...DEFAULTS,
  });
  assert.deepEqual(normalizeOptions({ length: undefined, uppercase: undefined, symbols: false }), {
    ...DEFAULTS,
    symbols: false,
  });
});

test("secureRandomInt rejects out-of-range values and retries rejected samples", () => {
  const values = [0xffffffff, 0xffffffff, 7];
  let cursor = 0;
  const fakeCrypto = {
    getRandomValues(array) {
      array[0] = values[cursor];
      cursor += 1;
      return array;
    },
  };

  // For max=10 the rejection limit is 4,294,967,290, so 0xffffffff is discarded.
  assert.equal(secureRandomInt(10, fakeCrypto), 7);
  assert.equal(cursor, 3);

  assert.equal(secureRandomInt(1), 0);

  for (const bad of [0, -1, 1.5, 2 ** 32 + 1, NaN]) {
    assert.throws(() => secureRandomInt(bad), RangeError);
  }
});

test("secureRandomInt covers its whole range without obvious bias", () => {
  const buckets = new Array(10).fill(0);
  const samples = 20000;

  for (let i = 0; i < samples; i += 1) {
    const value = secureRandomInt(10);
    assert.ok(Number.isInteger(value) && value >= 0 && value < 10);
    buckets[value] += 1;
  }

  const expected = samples / 10;
  for (const count of buckets) {
    assert.ok(
      Math.abs(count - expected) < expected * 0.12,
      `bucket ${count} is too far from expected ${expected}`,
    );
  }
});

test("throws clearly when secure randomness is unavailable", () => {
  const fakeCrypto = {
    getRandomValues() {
      throw new Error("boom");
    },
  };
  assert.throws(() => generatePassword({}, fakeCrypto), /boom/);
});

test("entropy and crack-time estimates match expected values", () => {
  const defaultBits = estimateEntropyBits();
  assert.ok(Math.abs(defaultBits - 24 * Math.log2(88)) < 1e-9);
  assert.equal(Math.round(defaultBits), 155);

  const strong = analyzeStrength(generatePassword(), {});
  assert.equal(strong.poolSize, 88);
  assert.equal(strong.score, 5);
  assert.equal(strong.label, "Fort Knox");
  assert.equal(formatCrackTime(strong.crackSeconds), "7.4 × 10²⁷ years");

  const table = [
    { length: 8, bits: 52, score: 2, label: "Fair", time: "5 hours" },
    { length: 12, bits: 78, score: 3, label: "Good", time: "3.4 × 10⁴ years" },
    { length: 16, bits: 103, score: 4, label: "Strong", time: "2.0 × 10¹² years" },
    { length: 24, bits: 155, score: 5, label: "Fort Knox", time: "7.4 × 10²⁷ years" },
  ];

  for (const row of table) {
    const analysis = analyzeStrength("x".repeat(row.length), { length: row.length });
    assert.equal(Math.round(analysis.bits), row.bits, `bits for length ${row.length}`);
    assert.equal(analysis.score, row.score, `score for length ${row.length}`);
    assert.equal(analysis.label, row.label, `label for length ${row.length}`);
    assert.equal(formatCrackTime(analysis.crackSeconds), row.time, `time for length ${row.length}`);
  }
});

test("strength tiers respond to reduced character sets", () => {
  const onlyLower = analyzeStrength("abcdefgh", {
    length: 8,
    uppercase: false,
    lowercase: true,
    numbers: false,
    symbols: false,
  });
  assert.equal(onlyLower.label, "Weak");
  assert.equal(onlyLower.score, 1);
  assert.equal(onlyLower.poolSize, 26);

  const lowerAndDigits = analyzeStrength("abcd1234", {
    length: 8,
    uppercase: false,
    lowercase: true,
    numbers: true,
    symbols: false,
  });
  assert.equal(lowerAndDigits.label, "Fair");
  assert.equal(lowerAndDigits.poolSize, 36);
});

test("tiers are ordered strongest to weakest and cover every score", () => {
  assert.deepEqual(
    STRENGTH_TIERS.map((tier) => tier.score),
    [5, 4, 3, 2, 1],
  );
  for (let i = 1; i < STRENGTH_TIERS.length; i += 1) {
    assert.ok(STRENGTH_TIERS[i - 1].minBits > STRENGTH_TIERS[i].minBits);
  }
});

test("formatCrackTime formats every magnitude sensibly", () => {
  assert.equal(formatCrackTime(NaN), "a very long time");
  assert.equal(formatCrackTime(-1), "a very long time");
  assert.equal(formatCrackTime(0), "under a second");
  assert.equal(formatCrackTime(0.7), "under a second");
  assert.equal(formatCrackTime(1), "1 second");
  assert.equal(formatCrackTime(12), "12 seconds");
  assert.equal(formatCrackTime(90), "1.5 minutes");
  assert.equal(formatCrackTime(3600), "1 hour");
  assert.equal(formatCrackTime(86400), "1 day");
  assert.equal(formatCrackTime(31557600), "1 year");
  assert.equal(formatCrackTime(31557600 * 999), "999 years");
  assert.equal(formatCrackTime(31557600 * 1000), "1.0 × 10³ years");
  assert.equal(formatCrackTime(31557600 * 2.044e12), "2.0 × 10¹² years");

  for (const tier of STRENGTH_TIERS) assert.ok(tier.minBits >= 0);
});
