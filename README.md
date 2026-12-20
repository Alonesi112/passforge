if you want me happy give me a star
# Passforge

A free, private, browser-only strong password generator — plus a passphrase generator and name and email idea forgers. Hard to guess, easy to use.

![No build step](https://img.shields.io/badge/build-none-c9f73f) ![No dependencies](https://img.shields.io/badge/dependencies-0-c9f73f) ![Free forever](https://img.shields.io/badge/price-free-c9f73f)

## What it does

- **Strong by default** — 24 characters using uppercase, lowercase, numbers, and symbols (155 bits of entropy).
- **Cryptographically secure** — uses `crypto.getRandomValues()`, rejection sampling (no modulo bias), and a Fisher–Yates shuffle.
- **Guaranteed variety** — at least one character from every enabled character type.
- **Adjustable** — length 8–64, quick presets, four character-type switches, and an “Exclude look-alikes” option (`0 O o 1 l I |`).
- **Honest strength meter** — live entropy in bits and an estimated offline crack time with its assumptions stated on the page.
- **Passphrase generator** — memorable passphrases built from a built-in local list of 2,411 common English words (never fetched from the network). Choose 3–8 words (default 4), dash/space/dot separators, optional capitalization, and an optional two-digit number (10–99). Every pick uses `crypto.getRandomValues()` with rejection sampling, and the live entropy readout shows the honest bits for the current settings.
- **Name forger** — name ideas for games, profiles, or anything else in four vibes (Gamer, Fantasy, Cozy, Funny), four formats (PascalCase, lowercase, snake_case, kebab-case), with optional 2–3 digit numbers.
- **Email forger** — address ideas built from an optional name (including Arabic-script names, transliterated to Latin) or a random fallback, three styles (Professional, Casual, Playful), and five domains (Gmail, Outlook, iCloud, Proton, Yahoo). Ideas only: no inbox is created and availability is never checked. A name typed into the email forger is not stored.
- **Copy in one click** — applies to passwords, passphrases, names, and emails. Clipboard API with an `execCommand` fallback for older browsers and non-secure contexts.
- **Private by architecture** — static files only. No servers, no cookies, no analytics, no network requests after load, and generated passwords and passphrases are never stored (not even in `localStorage`). The passphrase word list ships as a local JavaScript module, and fonts are self-hosted.
- **English + Arabic** — a language switch in the header toggles the entire interface between English and Arabic, with right-to-left layout, Arabic typography (Cairo and Noto Naskh Arabic, self-hosted), Arabic plural rules, and LTR-safe password/email outputs. The choice is saved in `localStorage` (key `passforge.lang`); no account or sign-in is involved anywhere.
- **Accessible** — keyboard-friendly controls, visible focus rings, live-region status messages, native `<details>` FAQ, and reduced-motion support.
- **Responsive** — designed for phones, tablets, and desktops.

## Run it locally

No build step and no dependencies are required. Any static file server works:

```bash
npm start          # http://127.0.0.1:4173
# or: PORT=8080 node serve.mjs
# or: python3 -m http.server 4173
```

To deploy, upload `index.html`, `styles.css`, `app.js`, `generator.js`, `passphrase.js`, `words.js`, `extras.js`, `i18n.js`, and the `assets/` folder to any static host (GitHub Pages, Netlify, Cloudflare Pages, S3, etc.). Note: ES modules need to be served over `http(s)://`; opening `index.html` directly through `file://` is blocked by browser CORS rules.

When shipping an update, bump the `?v=` cache-busting query on `styles.css`, `app.js`, and changed module imports (such as `i18n.js`) together so browsers cannot combine fresh HTML with stale cached JavaScript after a deploy.

## Tests

```bash
npm test
```

The test suite covers the password engine (character-set guarantees, exclusion rules, length validation, rejection sampling, entropy/crack-time math, and English/Arabic duration formatting), the passphrase engine and local word list (word quality, option handling, rejection sampling via an injected crypto source, entropy math, and offline/no-`Math.random` checks), the name and email forgers (vibes, formats, numbering, diacritic/Arabic folding, styles, domains, length limits, variety, validation, and injected crypto sources), and localization (English/Arabic key and placeholder parity, HTML tag coverage, interpolation, plural rules, DOM switching, and locale persistence).

## Project layout

```
index.html            Page markup
styles.css            All styling (self-hosted @font-face, RTL/Arabic typography, responsive, reduced motion)
app.js                UI wiring: generation, validation, copy, live region, FAQ, language switch
generator.js          Pure password engine (no DOM; browser + Node compatible)
passphrase.js         Pure passphrase engine (no DOM; browser + Node compatible)
words.js              Local passphrase word list (2,411 common English words)
extras.js             Pure name + email idea engines (no DOM; browser + Node compatible)
i18n.js               English/Arabic messages, DOM translation, locale persistence, plural helpers
serve.mjs             Tiny static preview server (Node built-ins only)
tests/
  generator.test.mjs  Password engine + math tests
  passphrase.test.mjs Passphrase engine, word list, and entropy tests
  extras.test.mjs     Name + email engine tests
  i18n.test.mjs       Localization, RTL markup, and Arabic formatting tests
assets/
  favicon.svg
  fonts/              Archivo, Instrument Serif Italic, JetBrains Mono, Cairo, Noto Naskh Arabic
```

## How the strength numbers work

Entropy is estimated as `length × log2(pool size)`. With all four character types enabled, the pool is 88 characters (or 81 with look-alikes excluded). The crack time assumes an offline attacker running 100 billion guesses per second and average luck (half the keyspace). The receipt table uses those same assumptions. These are informed estimates, not guarantees.

Passphrase entropy is `words × log2(2,411)`, plus `log2(90)` when the optional two-digit number (10–99) is on. Capitalization and separator choice are deterministic transforms, so they add zero bits. Four words is about 45 bits; adding a number brings it to about 51 bits. Pick more words for higher-value accounts.

## A note on real-world safety

A strong password only helps if it is unique. Use a password manager, give every account its own generated password, and enable two-factor authentication where available.

## Fonts

Archivo, Instrument Serif, JetBrains Mono, Cairo, and Noto Naskh Arabic are self-hosted under the SIL Open Font License. Arabic files are loaded with `unicode-range` so English-only pages don't download them; the English UI still loads the Latin subsets.
