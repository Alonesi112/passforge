/**
 * Passforge extras: game/any-purpose name ideas and email address ideas.
 *
 * Pure, dependency-free, and browser + Node compatible. Uses the same
 * cryptographically secure random source as the password engine.
 */
import { secureRandomInt } from "./generator.js";

/* ───────────────────────────── Names ───────────────────────────── */

export const NAME_VIBES = Object.freeze({
  gamer: Object.freeze({
    prefixes: Object.freeze([
      "Neon", "Shadow", "Frost", "Blaze", "Pixel", "Cosmic", "Turbo", "Silent",
      "Golden", "Crimson", "Wild", "Lunar", "Echo", "Iron", "Velvet", "Rapid",
      "Lucky", "Chaotic", "Mystic", "Hyper", "Retro", "Feral", "Solar", "Midnight",
      "Electric", "Stealth", "Alpha", "Ultra", "Ghost", "Glitch", "Nova", "Onyx",
      "Drift", "Spark", "Storm", "Void",
    ]),
    cores: Object.freeze([
      "Falcon", "Wolf", "Fox", "Dragon", "Ninja", "Pirate", "Wizard", "Phoenix",
      "Comet", "Tiger", "Raven", "Panther", "Viper", "Otter", "Penguin", "Phantom",
      "Vortex", "Blade", "Specter", "Ranger", "Scout", "Titan", "Oracle", "Nomad",
      "Badger", "Koala", "Mantis", "Gecko", "Storm", "Sprint", "Rider", "Keeper",
      "Seeker", "Breaker", "Striker", "Rogue",
    ]),
  }),
  fantasy: Object.freeze({
    prefixes: Object.freeze([
      "Ember", "Thorn", "Mist", "Silver", "Moon", "Storm", "Ash", "Iron",
      "Raven", "Wyrm", "Dawn", "Dusk", "Star", "Rune", "Frost", "Wild",
      "Elder", "Hollow", "Golden", "Shadow", "Briar", "Obsidian", "Sapphire", "Crystal",
      "Soul", "Dream", "Sun", "Night", "Wind", "Fire", "Stone", "Ivy",
      "Amber", "Onyx", "Jade", "Opal", "Ruby", "Wolf", "Dragon",
    ]),
    cores: Object.freeze([
      "Vale", "Wood", "Fall", "Crest", "Song", "Shard", "Borne", "Guard",
      "Bane", "Blade", "Wing", "Heart", "Spire", "Thorn", "Hunter", "Weaver",
      "Warden", "Wanderer", "Call", "Whisper", "Fire", "Storm", "Shadow", "Moon",
      "Claw", "Fang", "Crown", "Tear", "Feather", "Briar", "Stone", "River",
      "Glade", "Haven", "Watch", "Forge", "Keeper", "Seeker",
    ]),
  }),
  cozy: Object.freeze({
    prefixes: Object.freeze([
      "Mint", "Honey", "Maple", "Cozy", "Cloud", "Berry", "Willow", "Sunny",
      "Velvet", "Pebble", "Clover", "Peach", "Butter", "Cinnamon", "Mochi", "Marshmallow",
      "Sleepy", "Sunday", "Pillow", "Meadow", "Puddle", "Biscuit", "Lemon", "Lavender",
      "Pumpkin", "Bumble", "Doodle", "Snuggle", "Fuzzy", "Bubble", "Daisy", "Acorn",
      "Teacup", "Blanket", "Cookie", "Mitten", "Pudding", "Sprout",
    ]),
    cores: Object.freeze([
      "Fox", "Bear", "Bunny", "Otter", "Badger", "Sparrow", "Loaf", "Bean",
      "Nook", "Burrow", "Cove", "Hearth", "Garden", "Meadow", "Cottage", "Pond",
      "Nest", "Sweater", "Kettle", "Paws", "Whisker", "Snout", "Tail", "Toast",
      "Muffin", "Scone", "Puddle", "Breeze", "Window", "Lantern", "Library", "Gnome",
      "Nap", "Snooze", "Patch", "Pocket", "Button", "Pebble",
    ]),
  }),
  funny: Object.freeze({
    prefixes: Object.freeze([
      "Sir", "Lord", "Captain", "Doctor", "Professor", "Chef", "Disco", "Soggy",
      "Spicy", "Grumpy", "Sleepy", "Angry", "Tiny", "Giant", "Salty", "Crispy",
      "Turbo", "Wobbly", "Sassy", "Uncle", "Auntie", "Bubble", "Pickle", "Taco",
      "Waffle", "Burrito", "Noodle", "Cosmic", "Feral", "Suspicious", "Certified", "Emotional",
      "Professional", "Casual", "Rookie", "Retired", "Legendary", "Unofficial",
    ]),
    cores: Object.freeze([
      "Llama", "Toast", "Wizard", "Ninja", "Potato", "Turnip", "Cactus", "Goose",
      "Otter", "Sloth", "Waffle", "Taco", "Nugget", "Noodle", "Pickle", "Bandit",
      "Gremlin", "Goblin", "Penguin", "Pigeon", "Donut", "Bagel", "Banana", "Meatball",
      "Spatula", "Sock", "Moth", "Raccoon", "Hamster", "Grandpa", "Grandma", "Referee",
      "Intern", "Overlord", "Duckling", "Cat", "Doggo", "Tofu", "Broccoli",
    ]),
  }),
});

export const NAME_VIBE_KEYS = Object.freeze(Object.keys(NAME_VIBES));
export const NAME_FORMATS = Object.freeze(["pascal", "lower", "snake", "kebab"]);

function pickFrom(list, cryptoSource, exclude = null) {
  if (list.length === 1) return list[0];
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const choice = list[secureRandomInt(list.length, cryptoSource)];
    if (exclude === null || choice.toLowerCase() !== exclude) return choice;
  }
  return list[secureRandomInt(list.length, cryptoSource)];
}

/**
 * Generate a name idea for games, profiles, or anything else.
 *
 * @param {object} options
 * @param {"gamer"|"fantasy"|"cozy"|"funny"} [options.vibe]
 * @param {"pascal"|"lower"|"snake"|"kebab"} [options.format]
 * @param {boolean} [options.numbers] Append a 2–3 digit number.
 */
export function generateName(options = {}, cryptoSource = globalThis.crypto) {
  const {
    vibe = "gamer",
    format = "pascal",
    numbers = true,
  } = options ?? {};

  if (!Object.prototype.hasOwnProperty.call(NAME_VIBES, vibe)) {
    throw new RangeError(`Unknown name vibe: ${String(vibe)}.`);
  }
  if (!NAME_FORMATS.includes(format)) {
    throw new RangeError(`Unknown name format: ${String(format)}.`);
  }

  const { prefixes, cores } = NAME_VIBES[vibe];
  const prefix = pickFrom(prefixes, cryptoSource);
  const core = pickFrom(cores, cryptoSource, prefix.toLowerCase());

  let name;
  switch (format) {
    case "lower":
      name = `${prefix}${core}`.toLowerCase();
      break;
    case "snake":
      name = `${prefix}_${core}`.toLowerCase();
      break;
    case "kebab":
      name = `${prefix}-${core}`.toLowerCase();
      break;
    case "pascal":
    default:
      name = `${prefix}${core}`;
      break;
  }

  if (numbers) {
    // 01–999 keeps the result compact while leaving plenty of variations.
    name += String(1 + secureRandomInt(999, cryptoSource)).padStart(2, "0");
  }

  return name;
}

/* ───────────────────────────── Emails ───────────────────────────── */

export const EMAIL_STYLES = Object.freeze(["professional", "casual", "playful"]);
export const EMAIL_DOMAINS = Object.freeze([
  "gmail.com",
  "outlook.com",
  "icloud.com",
  "proton.me",
  "yahoo.com",
]);
export const EMAIL_DOMAIN_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z]{2,63})+$/;

export const EMAIL_FIRST_NAMES = Object.freeze([
  "alex", "maya", "jordan", "riley", "sam", "taylor", "morgan", "casey",
  "quinn", "avery", "mia", "leo", "nova", "theo", "zoe", "luna",
  "kai", "ivy", "ezra", "cleo", "noah", "emma", "liam", "nora",
  "finn", "ruby", "milo", "iris", "otto", "wren", "june", "ray",
  "ada", "max", "ellie", "jude", "nina", "cole", "remy", "sara",
]);

export const EMAIL_LAST_NAMES = Object.freeze([
  "chen", "morgan", "patel", "nguyen", "silva", "kim", "park", "rivera",
  "brooks", "foster", "reed", "shaw", "lane", "hayes", "price", "ross",
  "bell", "ward", "cole", "hart", "west", "stone", "chase", "ford",
  "hale", "ray", "wells", "frost", "bloom", "pine", "clark", "lewis",
  "young", "hall", "wood", "king", "page", "bowen", "nash", "quinn",
]);

const PLAYFUL_EMAIL_WORDS = Object.freeze([
  "plays", "codes", "draws", "creates", "explores", "spark", "quest", "zone",
  "lab", "club", "wave", "pop", "byte", "loop", "fox", "star",
  "moon", "pixel", "nova", "games", "crafts", "reads", "bakes", "sings",
  "dreams", "adventures", "blooms", "glows", "zooms", "rocks",
]);

const MAX_NAME_PART_LENGTH = 24;

/**
 * Arabic names are folded into lowercase Latin tokens for the email forger,
 * so Arabic-script input still produces a usable ASCII address idea.
 * Common names get conventional spellings; everything else is transliterated
 * letter by letter (short vowels are written as nothing, as in the script).
 */
const ARABIC_LETTERS = Object.freeze({
  ا: "a", ب: "b", ت: "t", ث: "th", ج: "j", ح: "h", خ: "kh",
  د: "d", ذ: "dh", ر: "r", ز: "z", س: "s", ش: "sh", ص: "s", ض: "d",
  ط: "t", ظ: "z", ع: "a", غ: "gh", ف: "f", ق: "q", ك: "k", ل: "l",
  م: "m", ن: "n", ه: "h", ة: "a", و: "w", ي: "y", ى: "a", ء: "",
  ؤ: "w", ئ: "y", پ: "p", چ: "ch", ژ: "zh", گ: "g", ک: "k", ی: "y",
  ڤ: "v",
});

// Keys are written without hamza because normalization strips it below.
const ARABIC_NAMES = Object.freeze({
  محمد: "mohamed", احمد: "ahmed", محمود: "mahmoud", مصطفى: "mostafa",
  علي: "ali", عمر: "omar", خالد: "khaled", حسن: "hasan", حسين: "hussein",
  ابراهيم: "ibrahim", اسماعيل: "ismail", يوسف: "youssef", عثمان: "othman",
  مايا: "maya", سارة: "sara", نور: "noor", ليلى: "layla", فاطمة: "fatima",
  مريم: "mariam", هدى: "huda", رنا: "rana", دانا: "dana", لينا: "lina",
  ريم: "reem", لمى: "lama", ياسمين: "yasmin", سلمى: "salma", امل: "amal",
  هالة: "hala", نهى: "noha", منى: "mona", نورة: "noura", جنى: "jana",
  تالا: "tala", جود: "joud", ليان: "lian", كريم: "karim", طارق: "tarek",
  سامي: "sami", نادر: "nader", عبدالله: "abdullah", عبد: "abd", الله: "allah",
  عبدالرحمن: "abdulrahman", رحمن: "rahman", ايمان: "iman", امير: "amir",
  اسامة: "osama", اية: "aya",
});

const ARABIC_MARKS = /[\u064B-\u065F\u0670\u0640]/g;
const NAME_RUN = /[\u0600-\u06FF]+|[a-z0-9]+/g;

function foldArabicRun(run) {
  if (Object.prototype.hasOwnProperty.call(ARABIC_NAMES, run)) return ARABIC_NAMES[run];
  let latin = "";
  for (const char of run) {
    if (Object.prototype.hasOwnProperty.call(ARABIC_LETTERS, char)) {
      latin += ARABIC_LETTERS[char];
    }
  }
  return latin;
}

/**
 * Fold a display name into lowercase ASCII tokens, splitting on anything
 * that isn't a letter or digit. Diacritics are removed (José → jose).
 * Arabic script is transliterated (مايا حسن → maya hasan).
 */
export function nameTokens(rawName) {
  const source = String(rawName ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(ARABIC_MARKS, "")
    .toLowerCase();

  const tokens = [];
  for (const [run] of source.matchAll(NAME_RUN)) {
    const isArabic = run.charCodeAt(0) >= 0x0600;
    const token = isArabic ? foldArabicRun(run) : run;
    if (!token) continue;
    tokens.push(token.slice(0, MAX_NAME_PART_LENGTH));
  }
  return tokens;
}

function randomNumberSuffix(cryptoSource) {
  return String(1 + secureRandomInt(999, cryptoSource)).padStart(2, "0");
}

function localPartFor(style, first, last, cryptoSource) {
  const digits = () => randomNumberSuffix(cryptoSource);
  const pick = (count) => secureRandomInt(count, cryptoSource);

  if (style === "professional") {
    switch (pick(8)) {
      case 0: return `${first}.${last}`;
      case 1: return `${first}${last}`;
      case 2: return `${first}_${last}`;
      case 3: return `${first[0]}${last}`;
      case 4: return `${first}${last[0]}`;
      case 5: return `${first}.${last}${digits()}`;
      case 6: return `${first[0]}${last}${digits()}`;
      default: return `${last}.${first}`;
    }
  }

  if (style === "casual") {
    switch (pick(8)) {
      case 0: return `${first}${last}`;
      case 1: return `${first}.${last}`;
      case 2: return `${first}${digits()}`;
      case 3: return `${first}${last}${digits()}`;
      case 4: return `${first}_${last}`;
      case 5: return `${first}${last[0]}${digits()}`;
      case 6: return `${first}.${last[0]}${digits()}`;
      default: return `${first}_${digits()}`;
    }
  }

  // Playful: pair the name with a hobby-ish word.
  const word = PLAYFUL_EMAIL_WORDS[secureRandomInt(PLAYFUL_EMAIL_WORDS.length, cryptoSource)];
  switch (pick(8)) {
    case 0: return `${first}${word}`;
    case 1: return `${first}.${word}`;
    case 2: return `${first}${word}${digits()}`;
    case 3: return `${first}_${word}`;
    case 4: return `${word}.${first}`;
    case 5: return `${first}.${word}${digits()}`;
    case 6: return `${word}${first}`;
    default: return `${first}-${word}`;
  }
}

/**
 * Generate an email address *idea*. Nothing is registered or checked.
 *
 * @param {object} options
 * @param {string} [options.name] Optional real name to build from.
 * @param {"professional"|"casual"|"playful"} [options.style]
 * @param {string} [options.domain] One of EMAIL_DOMAINS.
 */
export function generateEmail(options = {}, cryptoSource = globalThis.crypto) {
  const {
    name = "",
    style = "professional",
    domain = "gmail.com",
  } = options ?? {};

  if (!EMAIL_STYLES.includes(style)) {
    throw new RangeError(`Unknown email style: ${String(style)}.`);
  }
  if (
    typeof domain !== "string" ||
    domain.length > 253 ||
    !EMAIL_DOMAIN_PATTERN.test(domain)
  ) {
    throw new RangeError(`Invalid email domain: ${String(domain)}.`);
  }

  const tokens = nameTokens(name);
  const first = tokens[0] ?? pickFrom(EMAIL_FIRST_NAMES, cryptoSource);
  const last = tokens.length > 1
    ? tokens[tokens.length - 1]
    : pickFrom(EMAIL_LAST_NAMES, cryptoSource, tokens[0] ?? first);

  let local = localPartFor(style, first, last, cryptoSource);
  // Keep the local part well inside the 64-character RFC limit.
  local = local.replace(/[._-]+$/g, "").slice(0, 64);

  return {
    local,
    domain,
    address: `${local}@${domain}`,
  };
}
