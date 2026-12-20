import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (name) => fs.readFileSync(path.join(ROOT, name), "utf8");

test("entry assets and changed modules are cache-busted together", () => {
  const html = read("index.html");
  const app = read("app.js");

  assert.match(html, /<link rel="stylesheet" href="styles\.css\?v=\d+">/);
  assert.match(html, /<script type="module" src="app\.js\?v=\d+"><\/script>/);
  assert.match(app, /from "\.\/i18n\.js\?v=\d+"/);
});

test("passphrase initialization and length preset scoping stay wired", () => {
  const html = read("index.html");
  const app = read("app.js");

  assert.match(html, /id="passphraseOutput"[\s\S]*?dir="ltr"/);
  assert.match(app, /els\.passphraseOutput\.textContent = passphrase;/);
  assert.match(app, /regeneratePassphrase\(\{ animate: false \}\);/);
  assert.match(app, /querySelectorAll\("\.preset\[data-length\]"\)/);
  assert.doesNotMatch(app, /querySelectorAll\("\.preset"\)/);
});
