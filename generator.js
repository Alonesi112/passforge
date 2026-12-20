/**
 * Passforge password engine.
 *
 * Pure, dependency-free, and usable in both browsers and Node. Every random
 * value comes from the Web Crypto API — never Math.random().
 */

export const CHARSETS = Object.freeze({
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{}|;:,.<>?",
});

export const CHARSET_KEYS = Object.freeze(Object.keys(CHARSETS));

/** Characters that are easy to confuse when reading or typing. */
export const AMBIGUOUS_CHARS = "O0oIl1|";

export const LIMITS = Object.freeze({
  minLength: 8,
  maxLength: 64,
  defaultLength: 24,
});

export const DEFAULTS = Object.freeze({
  length: LIMITS.defaultLength,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  excludeAmbiguous: false,
});

/** Offline attack speed used for the crack-time estimate (guesses per second). */
export const GUESSES_PER_SECOND = 1e11;

const SECONDS_PER_YEAR = 31557600; // Julian year
const UINT32_RANGE = 0x100000000;
const AMBIGUOUS_SET = new Set(AMBIGUOUS_CHARS);

/**
 * Strength tiers, checked from strongest to weakest.
 * Bits of entropy = log2(pool size ^ length).
 */
export const STRENGTH_TIERS = Object.freeze([
  Object.freeze({ minBits: 116, score: 5, label: "Fort Knox" }),
  Object.freeze({ minBits: 85, score: 4, label: "Strong" }),
  Object.freeze({ minBits: 60, score: 3, label: "Good" }),
  Object.freeze({ minBits: 40, score: 2, label: "Fair" }),
  Object.freeze({ minBits: 0, score: 1, label: "Weak" }),
]);

function getCrypto() {
  const cryptoSource = globalThis.crypto;
  if (!cryptoSource || typeof cryptoSource.getRandomValues !== "function") {
    throw new Error(
      "Secure random number generation is not available in this browser.",
    );
  }
  return cryptoSource;
}

/**
 * Normalize and validate user options. Throws on invalid lengths.
 */
export function normalizeOptions(options = {}) {
  const {
    length = DEFAULTS.length,
    uppercase = DEFAULTS.uppercase,
    lowercase = DEFAULTS.lowercase,
    numbers = DEFAULTS.numbers,
    symbols = DEFAULTS.symbols,
    excludeAmbiguous = DEFAULTS.excludeAmbiguous,
  } = options ?? {};

  if (
    !Number.isInteger(length) ||
    length < LIMITS.minLength ||
    length > LIMITS.maxLength
  ) {
    throw new RangeError(
      `Length must be a whole number between ${LIMITS.minLength} and ${LIMITS.maxLength}.`,
    );
  }

  return {
    length,
    uppercase: Boolean(uppercase),
    lowercase: Boolean(lowercase),
    numbers: Boolean(numbers),
    symbols: Boolean(symbols),
    excludeAmbiguous: Boolean(excludeAmbiguous),
  };
}

/**
 * Build the active character sets and combined pool for a set of options.
 */
export function getCharacterPool(options = {}) {
  const normalized = normalizeOptions(options);
  const sets = [];

  for (const key of CHARSET_KEYS) {
    if (!normalized[key]) continue;

    let chars = CHARSETS[key];
    if (normalized.excludeAmbiguous) {
      chars = Array.from(chars)
        .filter((char) => !AMBIGUOUS_SET.has(char))
        .join("");
    }

    if (chars.length > 0) sets.push(chars);
  }

  if (sets.length === 0) {
    throw new Error("Select at least one character type.");
  }

  const pool = sets.join("");

  return {
    sets,
    activeSetCount: sets.length,
    pool,
    poolSize: pool.length,
  };
}

/**
 * Return a uniformly distributed integer in [0, maxExclusive).
 *
 * Uses rejection sampling: values above the largest multiple of maxExclusive
 * that fits in 32 bits are discarded, so modulo cannot bias low values.
 */
export function secureRandomInt(maxExclusive, cryptoSource = getCrypto()) {
  if (
    !Number.isInteger(maxExclusive) ||
    maxExclusive < 1 ||
    maxExclusive > UINT32_RANGE
  ) {
    throw new RangeError("maxExclusive must be an integer between 1 and 2^32.");
  }

  const limit = Math.floor(UINT32_RANGE / maxExclusive) * maxExclusive;
  const bucket = new Uint32Array(1);
  let value;

  do {
    cryptoSource.getRandomValues(bucket);
    value = bucket[0];
  } while (value >= limit);

  return value % maxExclusive;
}

/**
 * Generate a strong random password.
 *
 * Guarantees at least one character from every enabled character set, fills
 * the remaining slots from the combined pool, then shuffles everything with
 * a cryptographically random Fisher–Yates shuffle.
 */
export function generatePassword(options = {}, cryptoSource = getCrypto()) {
  const normalized = normalizeOptions(options);
  const { sets, pool } = getCharacterPool(normalized);

  const characters = sets.map(
    (set) => set[secureRandomInt(set.length, cryptoSource)],
  );

  while (characters.length < normalized.length) {
    characters.push(pool[secureRandomInt(pool.length, cryptoSource)]);
  }

  for (let i = characters.length - 1; i > 0; i -= 1) {
    const j = secureRandomInt(i + 1, cryptoSource);
    [characters[i], characters[j]] = [characters[j], characters[i]];
  }

  return characters.join("");
}

/**
 * Estimate password entropy in bits for the given settings.
 */
export function estimateEntropyBits(options = {}) {
  const { length } = normalizeOptions(options);
  const { poolSize } = getCharacterPool(options);
  return length * Math.log2(poolSize);
}

/**
 * Analyze a generated password against the settings that produced it.
 */
export function analyzeStrength(password, options = {}) {
  const { poolSize } = getCharacterPool(options);
  const bits = password.length * Math.log2(poolSize);
  const tier =
    STRENGTH_TIERS.find((candidate) => bits >= candidate.minBits) ??
    STRENGTH_TIERS[STRENGTH_TIERS.length - 1];

  // Average attacker luck: half of the keyspace is searched.
  const crackSeconds = Math.pow(2, bits - 1) / GUESSES_PER_SECOND;

  return {
    bits,
    poolSize,
    length: password.length,
    score: tier.score,
    label: tier.label,
    crackSeconds,
  };
}

const SUPERSCRIPTS = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  "-": "⁻",
};

function toSuperscript(value) {
  return String(value)
    .split("")
    .map((char) => SUPERSCRIPTS[char] ?? char)
    .join("");
}

function formatScientific(value) {
  let exponent = Math.floor(Math.log10(value));
  let mantissa = value / 10 ** exponent;
  mantissa = Math.round(mantissa * 10) / 10;

  // Rounding can push 9.99 to 10.0 — renormalize.
  if (mantissa >= 10) {
    mantissa = 1;
    exponent += 1;
  }

  return `${mantissa.toFixed(1)} × 10${toSuperscript(exponent)}`;
}

/**
 * Duration units. English uses singular/plural; Arabic uses the plural forms
 * selected by the number (and drops the numeral for one and two).
 */
const TIME_UNITS = {
  en: {
    second: ["second", "seconds"],
    minute: ["minute", "minutes"],
    hour: ["hour", "hours"],
    day: ["day", "days"],
    year: ["year", "years"],
  },
  ar: {
    second: { one: "ثانية", two: "ثانيتان", few: "ثوانٍ", many: "ثانية", alone: "ثانية واحدة" },
    minute: { one: "دقيقة", two: "دقيقتان", few: "دقائق", many: "دقيقة", alone: "دقيقة واحدة" },
    hour: { one: "ساعة", two: "ساعتان", few: "ساعات", many: "ساعة", alone: "ساعة واحدة" },
    day: { one: "يوم", two: "يومان", few: "أيام", many: "يوماً", alone: "يوم واحد" },
    year: { one: "سنة", two: "سنتان", few: "سنوات", many: "سنة", alone: "سنة واحدة" },
  },
};

function arabicPluralForm(count, forms) {
  const n = Math.abs(Math.trunc(count));
  const mod100 = n % 100;
  if (n === 1) return forms.one;
  if (n === 2) return forms.two;
  if (mod100 >= 3 && mod100 <= 10) return forms.few;
  if (mod100 >= 11 && mod100 <= 99) return forms.many;
  return forms.one;
}

function formatQuantity(value, unit, locale) {
  const rounded = value >= 10 ? Math.round(value) : Math.round(value * 10) / 10;
  const numberText = rounded.toLocaleString("en-US", { maximumFractionDigits: 1 });

  if (locale === "ar") {
    const forms = TIME_UNITS.ar[unit];
    if (Number.isInteger(rounded)) {
      if (rounded === 1) return forms.alone;
      if (rounded === 2) return forms.two;
      return `${numberText} ${arabicPluralForm(rounded, forms)}`;
    }
    return `${numberText} ${forms.one}`;
  }

  const [singular, plural] = TIME_UNITS.en[unit];
  return `${numberText} ${rounded === 1 ? singular : plural}`;
}

/**
 * Turn a number of seconds into a compact, human-readable duration.
 * Very large values use scientific notation with real superscripts.
 * Pass locale "ar" for Arabic units and plural rules.
 */
export function formatCrackTime(seconds, locale = "en") {
  const lang = locale === "ar" ? "ar" : "en";

  if (!Number.isFinite(seconds) || seconds < 0) {
    return lang === "ar" ? "وقت طويل جداً" : "a very long time";
  }
  if (seconds < 1) return lang === "ar" ? "أقل من ثانية" : "under a second";
  if (seconds < 60) return formatQuantity(seconds, "second", lang);
  if (seconds < 3600) return formatQuantity(seconds / 60, "minute", lang);
  if (seconds < 86400) return formatQuantity(seconds / 3600, "hour", lang);
  if (seconds < SECONDS_PER_YEAR) return formatQuantity(seconds / 86400, "day", lang);

  const years = seconds / SECONDS_PER_YEAR;
  if (years < 1000) return formatQuantity(years, "year", lang);
  return `${formatScientific(years)} ${lang === "ar" ? "سنة" : "years"}`;
}
