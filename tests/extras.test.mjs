import test from "node:test";
import assert from "node:assert/strict";

import {
  EMAIL_DOMAINS,
  EMAIL_FIRST_NAMES,
  EMAIL_LAST_NAMES,
  EMAIL_STYLES,
  NAME_FORMATS,
  NAME_VIBES,
  NAME_VIBE_KEYS,
  generateEmail,
  generateName,
  nameTokens,
} from "../extras.js";

const LOCAL_PART = /^[a-z0-9]+(?:[._-][a-z0-9]+)*$/;
const SUFFIX = /(?:\d{2,3})$/;

/* ───────────────────────────── Names ───────────────────────────── */

test("every vibe and format generates usable names", () => {
  for (const vibe of NAME_VIBE_KEYS) {
    for (const format of NAME_FORMATS) {
      for (const numbers of [true, false]) {
        for (let i = 0; i < 25; i += 1) {
          const name = generateName({ vibe, format, numbers });
          assert.equal(typeof name, "string");
          assert.ok(name.length >= 5 && name.length <= 28, `unexpected length: ${name}`);

          if (numbers) {
            assert.match(name, SUFFIX, `missing number suffix: ${name}`);
          } else {
            assert.doesNotMatch(name, /\d/, `unexpected digits: ${name}`);
          }

          const core = numbers ? name.replace(SUFFIX, "") : name;

          if (format === "pascal") {
            assert.match(core, /^[A-Z][a-z]+[A-Z][a-z]+$/, `pascal format: ${name}`);
          } else if (format === "lower") {
            assert.match(core, /^[a-z]+$/, `lower format: ${name}`);
          } else if (format === "snake") {
            assert.match(core, /^[a-z]+_[a-z]+$/, `snake format: ${name}`);
          } else {
            assert.match(core, /^[a-z]+-[a-z]+$/, `kebab format: ${name}`);
          }

          const { prefixes, cores } = NAME_VIBES[vibe];
          const plain = core.replace(/[_-]/g, "").toLowerCase();
          const matching = prefixes
            .filter((prefix) => plain.startsWith(prefix.toLowerCase()))
            .some((prefix) => {
              const rest = plain.slice(prefix.length);
              return cores.some((item) => rest.startsWith(item.toLowerCase()) && rest.length === item.length);
            });
          assert.ok(matching, `name was not built from ${vibe} pools: ${name}`);
        }
      }
    }
  }
});

test("name generator never repeats a prefix as its own core", () => {
  for (const vibe of NAME_VIBE_KEYS) {
    for (let i = 0; i < 300; i += 1) {
      const name = generateName({ vibe, format: "pascal", numbers: false });
      const { prefixes, cores } = NAME_VIBES[vibe];
      const prefix = prefixes.find((item) => name.startsWith(item));
      assert.ok(prefix, `no known prefix in ${name}`);
      const rest = name.slice(prefix.length);
      assert.ok(cores.includes(rest), `no known core in ${name}`);
      assert.notEqual(rest.toLowerCase(), prefix.toLowerCase(), `repeated word in ${name}`);
    }
  }
});

test("name generator produces plenty of variety", () => {
  const names = new Set(
    Array.from({ length: 200 }, () =>
      generateName({ vibe: "gamer", format: "pascal", numbers: true }),
    ),
  );
  assert.ok(names.size >= 190, `expected varied names, got ${names.size}/200`);

  const formats = new Set(
    NAME_FORMATS.map((format) => generateName({ vibe: "cozy", format, numbers: false })),
  );
  assert.equal(formats.size, 4);
});

test("name generator rejects unknown vibes and formats", () => {
  assert.throws(() => generateName({ vibe: "nope" }), RangeError);
  assert.throws(() => generateName({ format: "camel" }), RangeError);
});

test("randomness is supplied by the crypto source", () => {
  const calls = [];
  const fakeCrypto = {
    getRandomValues(array) {
      calls.push(array.length);
      array[0] = 0; // always pick the first option, no retries
      return array;
    },
  };

  const name = generateName({ vibe: "gamer", format: "pascal", numbers: false }, fakeCrypto);
  assert.equal(name, NAME_VIBES.gamer.prefixes[0] + NAME_VIBES.gamer.cores[0]);
  assert.ok(calls.length >= 2, `expected crypto calls, got ${calls.length}`);
  assert.ok(calls.every((length) => length === 1));
});

/* ───────────────────────────── Emails ───────────────────────────── */

test("nameTokens folds diacritics and strips punctuation", () => {
  assert.deepEqual(nameTokens("  José   García "), ["jose", "garcia"]);
  assert.deepEqual(nameTokens("Maya"), ["maya"]);
  assert.deepEqual(nameTokens("O'Neil-Smith"), ["o", "neil", "smith"]);
  assert.deepEqual(nameTokens("李雷"), []);
  assert.deepEqual(nameTokens(null), []);
  assert.deepEqual(nameTokens(undefined), []);
  assert.equal(nameTokens("A".repeat(80))[0].length, 24);
});

test("email ideas are valid-looking addresses for every style and domain", () => {
  for (const style of EMAIL_STYLES) {
    for (const domain of EMAIL_DOMAINS) {
      for (let i = 0; i < 25; i += 1) {
        const idea = generateEmail({ name: "Maya Chen", style, domain });
        assert.equal(idea.domain, domain);
        assert.equal(idea.address, `${idea.local}@${domain}`);
        assert.match(idea.local, LOCAL_PART, `invalid local part: ${idea.local}`);
        assert.ok(idea.local.length <= 64);
        assert.ok(idea.address.length <= 254);
      }
    }
  }
});

test("a provided name is used in the address", () => {
  for (let i = 0; i < 80; i += 1) {
    const professional = generateEmail({ name: "Maya Chen", style: "professional" });
    assert.ok(
      professional.local.includes("maya") || professional.local.includes("chen"),
      `name missing from ${professional.local}`,
    );
    assert.match(professional.local, /maya|chen/);

    const casual = generateEmail({ name: "Maya Chen", style: "casual" });
    assert.ok(casual.local.startsWith("maya"), `first name missing from ${casual.local}`);

    const playful = generateEmail({ name: "Maya Chen", style: "playful" });
    assert.ok(playful.local.includes("maya"), `first name missing from ${playful.local}`);
  }
});

test("diacritics are normalized in emails", () => {
  for (let i = 0; i < 40; i += 1) {
    const { local } = generateEmail({ name: "José García", style: "professional" });
    assert.match(local, /jose|garcia/);
    assert.doesNotMatch(local, /[^a-z0-9._-]/);
  }
});

test("a single name still produces an address and blanks fall back to random names", () => {
  for (let i = 0; i < 30; i += 1) {
    const single = generateEmail({ name: "Maya", style: "professional" });
    assert.match(single.local, LOCAL_PART);
    assert.ok(single.local.startsWith("m") || single.local.includes("maya"));

    const blank = generateEmail({ name: "   ", style: "casual" });
    const first = EMAIL_FIRST_NAMES.find((item) => blank.local.startsWith(item));
    assert.ok(first, `expected a random first name in ${blank.local}`);
    assert.ok(blank.local.startsWith(first));
    assert.ok(blank.local.length > first.length, `expected more than just a first name: ${blank.local}`);
  }

  const nonLatin = generateEmail({ name: "李雷", style: "playful" });
  assert.match(nonLatin.local, LOCAL_PART);
});

test("very long names stay within email limits", () => {
  const longName = `${"a".repeat(90)} ${"b".repeat(90)}`;
  for (const style of EMAIL_STYLES) {
    for (let i = 0; i < 20; i += 1) {
      const idea = generateEmail({ name: longName, style });
      assert.ok(idea.local.length <= 64, `${style}: local length ${idea.local.length}`);
      assert.match(idea.local, LOCAL_PART);
      assert.ok(idea.address.length <= 254);
    }
  }
});

test("email ideas show variety and never produce double separators", () => {
  const addresses = new Set();
  for (let i = 0; i < 200; i += 1) {
    const idea = generateEmail({ name: "Maya Chen", style: "playful", domain: "proton.me" });
    addresses.add(idea.address);
    assert.doesNotMatch(idea.local, /[._-]{2}/, `double separator in ${idea.local}`);
    assert.doesNotMatch(idea.local, /^[._-]|[._-]$/, `leading/trailing separator in ${idea.local}`);
  }
  assert.ok(addresses.size >= 120, `expected varied emails, got ${addresses.size}/200`);
  for (const address of addresses) assert.ok(address.endsWith("@proton.me"));
});

test("email generator rejects bad styles and domains", () => {
  assert.throws(() => generateEmail({ style: "corporate" }), RangeError);
  for (const domain of ["", "gmail", "gmail..com", "-gmail.com", "gmail.com ", "http://gmail.com", "a".repeat(260), null]) {
    assert.throws(() => generateEmail({ domain }), RangeError, `domain should be rejected: ${String(domain)}`);
  }
  // A custom domain is allowed if it is well formed, even if it's not in EMAIL_DOMAINS.
  assert.equal(generateEmail({ domain: "maya.codes" }).domain, "maya.codes");
});

test("email generation uses the supplied crypto source", () => {
  const calls = [];
  const fakeCrypto = {
    getRandomValues(array) {
      calls.push(array[0]);
      array[0] = 0;
      return array;
    },
  };

  const idea = generateEmail(
    { name: "Maya Chen", style: "professional", domain: "gmail.com" },
    fakeCrypto,
  );
  assert.equal(idea.address, "maya.chen@gmail.com");
  assert.ok(calls.length >= 1);
  assert.ok(EMAIL_LAST_NAMES.includes("chen"));
});
