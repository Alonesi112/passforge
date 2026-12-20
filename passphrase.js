/**
 * Passforge passphrase engine.
 *
 * Pure, dependency-free, and usable in both browsers and Node. Words come from
 * the local word list in words.js and every random value comes from the Web
 * Crypto API via secureRandomInt — never Math.random() and never the network.
 */
import { secureRandomInt } from "./generator.js";
import { PASSPHRASE_WORDS, PASSPHRASE_WORD_COUNT } from "./words.js";

export { PASSPHRASE_WORDS, PASSPHRASE_WORD_COUNT };

export const PASSPHRASE_LIMITS = Object.freeze({
  minWords: 3,
  maxWords: 8,
  defaultWords: 4,
});

export const SEPARATORS = Object.freeze({
  dash: "-",
  space: " ",
  dot: ".",
});

export const SEPARATOR_KEYS = Object.freeze(Object.keys(SEPARATORS));

export const PASSPHRASE_DEFAULTS = Object.freeze({
  words: PASSPHRASE_LIMITS.defaultWords,
  separator: "dash",
  capitalize: false,
  addNumber: false,
});

/** Optional numeric suffix is a two-digit number from 10 through 99. */
export const NUMBER_MIN = 10;
export const NUMBER_MAX = 99;
export const NUMBER_CHOICES = NUMBER_MAX - NUMBER_MIN + 1;

const NUMBER_BITS = Math.log2(NUMBER_CHOICES);

function getCrypto() {
  const cryptoSource = globalThis.crypto;
  if (!cryptoSource || typeof cryptoSource.getRandomValues !== "function") {
    throw new Error(
      "Secure random number generation is not available in this browser.",
    );
  }
  return cryptoSource;
}

function capitalizeWord(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/**
 * Normalize and validate passphrase options. Throws on invalid word counts or
 * separators.
 */
export function normalizePassphraseOptions(options = {}) {
  const {
    words = PASSPHRASE_DEFAULTS.words,
    separator = PASSPHRASE_DEFAULTS.separator,
    capitalize = PASSPHRASE_DEFAULTS.capitalize,
    addNumber = PASSPHRASE_DEFAULTS.addNumber,
  } = options ?? {};

  if (
    !Number.isInteger(words) ||
    words < PASSPHRASE_LIMITS.minWords ||
    words > PASSPHRASE_LIMITS.maxWords
  ) {
    throw new RangeError(
      `Word count must be a whole number between ${PASSPHRASE_LIMITS.minWords} and ${PASSPHRASE_LIMITS.maxWords}.`,
    );
  }

  if (!Object.prototype.hasOwnProperty.call(SEPARATORS, separator)) {
    throw new RangeError(`Unknown passphrase separator: ${String(separator)}.`);
  }

  return {
    words,
    separator,
    capitalize: Boolean(capitalize),
    addNumber: Boolean(addNumber),
  };
}

/**
 * Generate a random passphrase from the local word list.
 *
 * Each word is chosen independently with rejection-sampled randomness, so the
 * keyspace is exactly PASSPHRASE_WORD_COUNT ^ words. Capitalization is a
 * deterministic transform and adds no entropy; an optional two-digit number
 * adds log2(90) bits.
 */
export function generatePassphrase(options = {}, cryptoSource = getCrypto()) {
  const normalized = normalizePassphraseOptions(options);
  const source = cryptoSource ?? getCrypto();
  if (typeof source.getRandomValues !== "function") {
    throw new Error(
      "Secure random number generation is not available in this browser.",
    );
  }

  const words = [];
  for (let i = 0; i < normalized.words; i += 1) {
    const word = PASSPHRASE_WORDS[secureRandomInt(PASSPHRASE_WORD_COUNT, source)];
    words.push(normalized.capitalize ? capitalizeWord(word) : word);
  }

  if (normalized.addNumber) {
    words.push(String(NUMBER_MIN + secureRandomInt(NUMBER_CHOICES, source)));
  }

  return words.join(SEPARATORS[normalized.separator]);
}

/**
 * Estimate passphrase entropy in bits for the given settings.
 */
export function estimatePassphraseBits(options = {}) {
  const { words, addNumber } = normalizePassphraseOptions(options);
  return words * Math.log2(PASSPHRASE_WORD_COUNT) + (addNumber ? NUMBER_BITS : 0);
}
