import {
  DEFAULTS,
  LIMITS,
  analyzeStrength,
  formatCrackTime,
  generatePassword,
} from "./generator.js";
import { generateEmail, generateName } from "./extras.js";
import {
  PASSPHRASE_DEFAULTS,
  PASSPHRASE_LIMITS,
  estimatePassphraseBits,
  generatePassphrase,
} from "./passphrase.js";
import {
  formatCharacters,
  formatWords,
  getLocale,
  initI18n,
  readSavedLocale,
  setLocale,
  t,
} from "./i18n.js?v=2";

/* ───────────────────────────── State + elements ───────────────────────────── */

const state = {
  length: DEFAULTS.length,
  uppercase: DEFAULTS.uppercase,
  lowercase: DEFAULTS.lowercase,
  numbers: DEFAULTS.numbers,
  symbols: DEFAULTS.symbols,
  excludeAmbiguous: DEFAULTS.excludeAmbiguous,
  password: "",
  analysis: null,
  passWords: PASSPHRASE_DEFAULTS.words,
  passSeparator: PASSPHRASE_DEFAULTS.separator,
  passCapitalize: PASSPHRASE_DEFAULTS.capitalize,
  passAddNumber: PASSPHRASE_DEFAULTS.addNumber,
  copyTimer: null,
  announceTimer: null,
  denyTimer: null,
};

const byId = (id) => document.getElementById(id);

const els = {
  passwordOutput: byId("passwordOutput"),
  copyBtn: byId("copyBtn"),
  copyLabel: byId("copyLabel"),
  strength: byId("strength"),
  strengthLabel: byId("strengthLabel"),
  strengthMeter: byId("strengthMeter"),
  segments: Array.from(document.querySelectorAll("#strengthMeter .seg")),
  entropyValue: byId("entropyValue"),
  crackTime: byId("crackTime"),
  lengthSlider: byId("lengthSlider"),
  lengthValue: byId("lengthValue"),
  presets: Array.from(document.querySelectorAll(".preset[data-length]")),
  optionInputs: Array.from(document.querySelectorAll(".toggle input[data-option]")),
  regenBtn: byId("regenBtn"),
  regenIcon: byId("regenIcon"),
  ctaBtn: byId("ctaBtn"),
  generator: byId("generator"),
  liveStatus: byId("liveStatus"),
  faqItems: Array.from(document.querySelectorAll(".faq-item")),
  year: byId("year"),
  nameOutput: byId("nameOutput"),
  nameCopyBtn: byId("nameCopyBtn"),
  nameCopyLabel: byId("nameCopyLabel"),
  nameVibes: Array.from(document.querySelectorAll('input[name="nameVibe"]')),
  nameFormats: Array.from(document.querySelectorAll('input[name="nameFormat"]')),
  nameNumbers: byId("nameNumbers"),
  nameRegenBtn: byId("nameRegenBtn"),
  nameRegenIcon: byId("nameRegenIcon"),
  emailOutput: byId("emailOutput"),
  emailCopyBtn: byId("emailCopyBtn"),
  emailCopyLabel: byId("emailCopyLabel"),
  emailName: byId("emailName"),
  emailStyles: Array.from(document.querySelectorAll('input[name="emailStyle"]')),
  emailDomain: byId("emailDomain"),
  emailRegenBtn: byId("emailRegenBtn"),
  emailRegenIcon: byId("emailRegenIcon"),
  passphraseOutput: byId("passphraseOutput"),
  passCopyBtn: byId("passCopyBtn"),
  passCopyLabel: byId("passCopyLabel"),
  passphraseBits: byId("passphraseBits"),
  passWordSlider: byId("passWordSlider"),
  passWordValue: byId("passWordValue"),
  passSeparators: Array.from(document.querySelectorAll(".pass-separators .preset")),
  passCapitalize: byId("passCapitalize"),
  passAddNumber: byId("passAddNumber"),
  passRegenBtn: byId("passRegenBtn"),
  passRegenIcon: byId("passRegenIcon"),
  langButtons: Array.from(document.querySelectorAll("[data-lang]")),
};

const initialLocale =
  readSavedLocale() ??
  (String((typeof navigator !== "undefined" && navigator.language) || "en")
    .slice(0, 2)
    .toLowerCase() === "ar"
    ? "ar"
    : "en");

initI18n(document, initialLocale);

const charsetInputs = els.optionInputs.filter(
  (input) => input.dataset.option !== "excludeAmbiguous",
);
const ambiguousInput = els.optionInputs.find(
  (input) => input.dataset.option === "excludeAmbiguous",
);

const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const prefersReducedMotion = () => motionQuery.matches;

/* ───────────────────────────── Helpers ───────────────────────────── */

function clampLength(value) {
  const numeric = Math.round(Number(value));
  if (!Number.isFinite(numeric)) return LIMITS.defaultLength;
  return Math.min(LIMITS.maxLength, Math.max(LIMITS.minLength, numeric));
}

function readOptions() {
  return {
    length: state.length,
    uppercase: state.uppercase,
    lowercase: state.lowercase,
    numbers: state.numbers,
    symbols: state.symbols,
    excludeAmbiguous: state.excludeAmbiguous,
  };
}

function clampWordCount(value) {
  const numeric = Math.round(Number(value));
  if (!Number.isFinite(numeric)) return PASSPHRASE_DEFAULTS.words;
  return Math.min(
    PASSPHRASE_LIMITS.maxWords,
    Math.max(PASSPHRASE_LIMITS.minWords, numeric),
  );
}

function readPassphraseOptions() {
  return {
    words: state.passWords,
    separator: state.passSeparator,
    capitalize: state.passCapitalize,
    addNumber: state.passAddNumber,
  };
}

function announce(message) {
  els.liveStatus.textContent = "";
  if (state.announceTimer) window.clearTimeout(state.announceTimer);
  state.announceTimer = window.setTimeout(() => {
    els.liveStatus.textContent = message;
    state.announceTimer = null;
  }, 40);
}

/* ───────────────────────────── Rendering ───────────────────────────── */

const SUPERSCRIPT_DIGITS = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
  "⁻": "-",
};

function isSuperscript(char) {
  return Object.prototype.hasOwnProperty.call(SUPERSCRIPT_DIGITS, char);
}

/**
 * Turn "7.4 × 10²⁷ years" into text + <sup> nodes so exponents use real,
 * full-size digits instead of font-dependent Unicode superscript glyphs.
 */
function renderFormattedTime(text) {
  const fragment = document.createDocumentFragment();
  let index = 0;

  while (index < text.length) {
    if (isSuperscript(text[index])) {
      let digits = "";
      while (index < text.length && isSuperscript(text[index])) {
        digits += SUPERSCRIPT_DIGITS[text[index]];
        index += 1;
      }
      const sup = document.createElement("sup");
      sup.textContent = digits;
      fragment.appendChild(sup);
    } else {
      let plain = "";
      while (index < text.length && !isSuperscript(text[index])) {
        plain += text[index];
        index += 1;
      }
      fragment.appendChild(document.createTextNode(plain));
    }
  }

  els.crackTime.replaceChildren(fragment);
}

function syncControls() {
  els.lengthValue.textContent = String(state.length);
  els.lengthSlider.value = String(state.length);

  const progress =
    ((state.length - LIMITS.minLength) / (LIMITS.maxLength - LIMITS.minLength)) * 100;
  els.lengthSlider.style.setProperty("--pct", `${progress}%`);
  els.lengthSlider.setAttribute("aria-valuetext", formatCharacters(state.length));

  els.presets.forEach((button) => {
    const active = Number(button.dataset.length) === state.length;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  els.optionInputs.forEach((input) => {
    input.checked = Boolean(state[input.dataset.option]);
  });
}

function renderPassword(password, { animate = true } = {}) {
  els.passwordOutput.classList.remove("is-error");

  const fragment = document.createDocumentFragment();
  for (const char of password) {
    const span = document.createElement("span");
    if (char >= "0" && char <= "9") {
      span.className = "pw-digit";
    } else if (/[A-Za-z]/.test(char)) {
      span.className = "pw-letter";
    } else {
      span.className = "pw-symbol";
    }
    span.textContent = char;
    fragment.appendChild(span);
  }
  els.passwordOutput.replaceChildren(fragment);

  els.passwordOutput.classList.remove("is-new");
  if (animate && !prefersReducedMotion()) {
    // Force a reflow so the animation restarts on every regeneration.
    void els.passwordOutput.offsetWidth;
    els.passwordOutput.classList.add("is-new");
  }
}

function renderAnalysis(analysis) {
  const bits = Math.round(analysis.bits);
  const label = t(`strength.${analysis.score}`);

  els.strength.dataset.level = String(analysis.score);
  els.strengthLabel.textContent = label;
  els.strengthMeter.setAttribute("aria-valuenow", String(analysis.score));
  els.strengthMeter.setAttribute(
    "aria-valuetext",
    t("strength.meterValue", { label, bits }),
  );
  els.segments.forEach((segment, index) => {
    segment.classList.toggle("is-on", index < analysis.score);
  });
  els.entropyValue.textContent = String(bits);
  renderFormattedTime(formatCrackTime(analysis.crackSeconds, getLocale()));
}

/* ───────────────────────────── Copy button ───────────────────────────── */

function setCopyState(copied) {
  els.copyBtn.classList.toggle("is-copied", copied);
  els.copyLabel.textContent = t(copied ? "copy.copied" : "copy.copy");
  els.copyBtn.setAttribute(
    "aria-label",
    t(copied ? "gen.copyCopiedAria" : "gen.copyAria"),
  );
}

function resetCopyState() {
  if (state.copyTimer) {
    window.clearTimeout(state.copyTimer);
    state.copyTimer = null;
  }
  setCopyState(false);
}

function legacyCopy(text) {
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.setAttribute("aria-hidden", "true");
  helper.style.position = "fixed";
  helper.style.top = "0";
  helper.style.left = "-9999px";
  helper.style.opacity = "0";

  const previouslyFocused = document.activeElement;
  document.body.appendChild(helper);
  helper.focus({ preventScroll: true });
  helper.select();
  helper.setSelectionRange(0, text.length);

  let succeeded = false;
  try {
    succeeded = document.execCommand("copy");
  } catch {
    succeeded = false;
  }

  helper.remove();
  if (previouslyFocused instanceof HTMLElement) {
    previouslyFocused.focus({ preventScroll: true });
  }
  return succeeded;
}

async function copyPassword() {
  if (!state.password) {
    announce(t("announce.noPassword"));
    return;
  }

  const text = state.password;
  let succeeded = false;

  try {
    if (
      window.isSecureContext &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      await navigator.clipboard.writeText(text);
      succeeded = true;
    }
  } catch {
    succeeded = false;
  }

  if (!succeeded) succeeded = legacyCopy(text);

  if (!succeeded) {
    announce(t("announce.copyFailPassword"));
    return;
  }

  setCopyState(true);
  if (state.copyTimer) window.clearTimeout(state.copyTimer);
  state.copyTimer = window.setTimeout(() => {
    setCopyState(false);
    state.copyTimer = null;
  }, 2000);
  announce(t("announce.passwordCopied"));
}

/* ───────────────────────────── Generation ───────────────────────────── */

function regenerate({ announceGeneration = false, animate = true, spin = false } = {}) {
  try {
    const options = readOptions();
    const password = generatePassword(options);
    const analysis = analyzeStrength(password, options);

    state.password = password;
    state.analysis = analysis;
    renderPassword(password, { animate });
    renderAnalysis(analysis);
    resetCopyState();

    if (spin && !prefersReducedMotion()) {
      els.regenIcon.classList.remove("is-spinning");
      void els.regenIcon.offsetWidth;
      els.regenIcon.classList.add("is-spinning");
    }

    if (announceGeneration) announce(t("announce.passwordGenerated"));
  } catch (error) {
    console.error("Passforge: password generation failed.", error);
    state.password = "";
    state.analysis = null;
    els.passwordOutput.classList.add("is-error");
    els.passwordOutput.textContent = t("error.password");
    announce(t("announce.passwordFailed"));
  }
}

function flashDenied(input) {
  const label = input.closest(".toggle");
  if (!label) return;
  label.classList.remove("is-denied");
  void label.offsetWidth;
  label.classList.add("is-denied");

  if (state.denyTimer) window.clearTimeout(state.denyTimer);
  state.denyTimer = window.setTimeout(() => {
    label.classList.remove("is-denied");
    state.denyTimer = null;
  }, 380);
}

/* ───────────────────────────── More forges: names + emails ───────────────────────────── */

const forged = {
  name: "",
  email: "",
  passphrase: "",
};

function checkedRadioValue(inputs, fallback) {
  const checked = inputs.find((input) => input.checked);
  return checked ? checked.value : fallback;
}

function pulseForgeOutput(output, animate) {
  output.classList.remove("is-new");
  if (animate && !prefersReducedMotion()) {
    // Restart the fade animation on every forge.
    void output.offsetWidth;
    output.classList.add("is-new");
  }
}

function spinForgeIcon(icon, spin) {
  if (!spin || prefersReducedMotion()) return;
  icon.classList.remove("is-spinning");
  void icon.offsetWidth;
  icon.classList.add("is-spinning");
}

function syncPassControls() {
  els.passWordValue.textContent = String(state.passWords);
  els.passWordSlider.value = String(state.passWords);

  const progress =
    ((state.passWords - PASSPHRASE_LIMITS.minWords) /
      (PASSPHRASE_LIMITS.maxWords - PASSPHRASE_LIMITS.minWords)) *
    100;
  els.passWordSlider.style.setProperty("--pct", `${progress}%`);
  els.passWordSlider.setAttribute(
    "aria-valuetext",
    formatWords(state.passWords, getLocale()),
  );

  els.passSeparators.forEach((button) => {
    const active = button.dataset.separator === state.passSeparator;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  els.passCapitalize.checked = state.passCapitalize;
  els.passAddNumber.checked = state.passAddNumber;
}

function regenerateName({ announceGeneration = false, animate = true, spin = false } = {}) {
  try {
    const name = generateName({
      vibe: checkedRadioValue(els.nameVibes, "gamer"),
      format: checkedRadioValue(els.nameFormats, "pascal"),
      numbers: els.nameNumbers.checked,
    });

    forged.name = name;
    els.nameOutput.classList.remove("is-error");
    els.nameOutput.textContent = name;
    pulseForgeOutput(els.nameOutput, animate);
    resetForgeCopy("name");
    spinForgeIcon(els.nameRegenIcon, spin);

    if (announceGeneration) announce(t("announce.nameForged"));
  } catch (error) {
    console.error("Passforge: name generation failed.", error);
    forged.name = "";
    resetForgeCopy("name");
    els.nameOutput.classList.add("is-error");
    els.nameOutput.textContent = t("error.name");
    announce(t("announce.nameFailed"));
  }
}

function renderEmailIdea(idea) {
  const local = document.createElement("span");
  local.className = "email-local";
  local.textContent = idea.local;

  const domain = document.createElement("span");
  domain.className = "email-domain";
  domain.textContent = `@${idea.domain}`;

  els.emailOutput.replaceChildren(local, domain);
}

function regenerateEmail({ announceGeneration = false, animate = true, spin = false } = {}) {
  try {
    const idea = generateEmail({
      name: els.emailName.value,
      style: checkedRadioValue(els.emailStyles, "professional"),
      domain: els.emailDomain.value,
    });

    forged.email = idea.address;
    els.emailOutput.classList.remove("is-error");
    renderEmailIdea(idea);
    pulseForgeOutput(els.emailOutput, animate);
    resetForgeCopy("email");
    spinForgeIcon(els.emailRegenIcon, spin);

    if (announceGeneration) announce(t("announce.emailForged"));
  } catch (error) {
    console.error("Passforge: email generation failed.", error);
    forged.email = "";
    resetForgeCopy("email");
    els.emailOutput.classList.add("is-error");
    els.emailOutput.textContent = t("error.email");
    announce(t("announce.emailFailed"));
  }
}

function regeneratePassphrase({ announceGeneration = false, animate = true, spin = false } = {}) {
  try {
    const options = readPassphraseOptions();
    const passphrase = generatePassphrase(options);
    const bits = estimatePassphraseBits(options);

    forged.passphrase = passphrase;
    els.passphraseOutput.classList.remove("is-error");
    els.passphraseOutput.textContent = passphrase;
    els.passphraseBits.textContent = String(Math.round(bits));
    pulseForgeOutput(els.passphraseOutput, animate);
    resetForgeCopy("passphrase");
    spinForgeIcon(els.passRegenIcon, spin);

    if (announceGeneration) announce(t("announce.passphraseGenerated"));
  } catch (error) {
    console.error("Passforge: passphrase generation failed.", error);
    forged.passphrase = "";
    resetForgeCopy("passphrase");
    els.passphraseOutput.classList.add("is-error");
    els.passphraseOutput.textContent = t("error.passphrase");
    announce(t("announce.passphraseFailed"));
  }
}

const FORGE_COPY = {
  name: {
    getText: () => forged.name,
    button: els.nameCopyBtn,
    label: els.nameCopyLabel,
    idleAriaKey: "forge.name.copyAria",
    copiedAriaKey: "forge.name.copyCopiedAria",
    noTextKey: "announce.noName",
    copyFailKey: "announce.copyFailName",
    copiedKey: "announce.nameCopied",
    timer: null,
  },
  email: {
    getText: () => forged.email,
    button: els.emailCopyBtn,
    label: els.emailCopyLabel,
    idleAriaKey: "forge.email.copyAria",
    copiedAriaKey: "forge.email.copyCopiedAria",
    noTextKey: "announce.noEmail",
    copyFailKey: "announce.copyFailEmail",
    copiedKey: "announce.emailCopied",
    timer: null,
  },
  passphrase: {
    getText: () => forged.passphrase,
    button: els.passCopyBtn,
    label: els.passCopyLabel,
    idleAriaKey: "pass.copyAria",
    copiedAriaKey: "pass.copyCopiedAria",
    noTextKey: "announce.noPassphrase",
    copyFailKey: "announce.copyFailPassphrase",
    copiedKey: "announce.passphraseCopied",
    timer: null,
  },
};

function setForgeCopyState(kind, copied) {
  const config = FORGE_COPY[kind];
  config.button.classList.toggle("is-copied", copied);
  config.label.textContent = t(copied ? "copy.copied" : "copy.copy");
  config.button.setAttribute(
    "aria-label",
    t(copied ? config.copiedAriaKey : config.idleAriaKey),
  );
}

function resetForgeCopy(kind) {
  const config = FORGE_COPY[kind];
  if (config.timer) {
    window.clearTimeout(config.timer);
    config.timer = null;
  }
  setForgeCopyState(kind, false);
}

async function copyForged(kind) {
  const config = FORGE_COPY[kind];
  const text = config.getText();
  if (!text) {
    announce(t(config.noTextKey));
    return;
  }

  let succeeded = false;
  try {
    if (
      window.isSecureContext &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      await navigator.clipboard.writeText(text);
      succeeded = true;
    }
  } catch {
    succeeded = false;
  }

  if (!succeeded) succeeded = legacyCopy(text);

  if (!succeeded) {
    announce(t(config.copyFailKey));
    return;
  }

  setForgeCopyState(kind, true);
  if (config.timer) window.clearTimeout(config.timer);
  config.timer = window.setTimeout(() => {
    setForgeCopyState(kind, false);
    config.timer = null;
  }, 2000);
  announce(t(config.copiedKey));
}

function syncLangButtons() {
  const current = getLocale();
  els.langButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.lang === current));
  });
}

/**
 * Re-apply every piece of localized state that lives outside the static
 * data-i18n markup: dynamic labels, errors, statuses, strength copy, etc.
 * Generated passwords, names, and emails are kept as they are.
 */
function refreshLocalizedState() {
  syncLangButtons();
  syncControls();
  syncPassControls();
  if (state.analysis) {
    renderAnalysis(state.analysis);
  } else if (els.passwordOutput.classList.contains("is-error")) {
    els.passwordOutput.textContent = t("error.password");
  }
  setCopyState(els.copyBtn.classList.contains("is-copied"));
  if (els.nameOutput.classList.contains("is-error")) {
    els.nameOutput.textContent = t("error.name");
  }
  setForgeCopyState("name", els.nameCopyBtn.classList.contains("is-copied"));
  if (els.emailOutput.classList.contains("is-error")) {
    els.emailOutput.textContent = t("error.email");
  }
  setForgeCopyState("email", els.emailCopyBtn.classList.contains("is-copied"));
  if (els.passphraseOutput.classList.contains("is-error")) {
    els.passphraseOutput.textContent = t("error.passphrase");
  }
  setForgeCopyState("passphrase", els.passCopyBtn.classList.contains("is-copied"));
}

function switchLocale(locale, { persist = true } = {}) {
  if (locale !== "en" && locale !== "ar") return getLocale();
  const next = setLocale(locale, { root: document, persist });
  refreshLocalizedState();
  return next;
}

/* ───────────────────────────── Events ───────────────────────────── */

els.lengthSlider.addEventListener("input", () => {
  state.length = clampLength(els.lengthSlider.value);
  syncControls();
  regenerate();
});

els.presets.forEach((button) => {
  button.addEventListener("click", () => {
    state.length = clampLength(button.dataset.length);
    syncControls();
    regenerate();
  });
});

charsetInputs.forEach((input) => {
  input.addEventListener("change", () => {
    if (
      !input.checked &&
      !charsetInputs.some((other) => other !== input && other.checked)
    ) {
      // Never allow an empty character pool.
      input.checked = true;
      flashDenied(input);
      announce(t("announce.keepOneType"));
      return;
    }

    state[input.dataset.option] = input.checked;
    regenerate();
  });
});

if (ambiguousInput) {
  ambiguousInput.addEventListener("change", () => {
    state.excludeAmbiguous = ambiguousInput.checked;
    regenerate();
  });
}

els.copyBtn.addEventListener("click", copyPassword);

els.regenBtn.addEventListener("click", () => {
  regenerate({ announceGeneration: true, spin: true });
});

els.regenIcon.addEventListener("animationend", () => {
  els.regenIcon.classList.remove("is-spinning");
});

/* More forges events */

els.nameVibes.forEach((input) => {
  input.addEventListener("change", () => regenerateName());
});

els.nameFormats.forEach((input) => {
  input.addEventListener("change", () => regenerateName());
});

els.nameNumbers.addEventListener("change", () => regenerateName());

els.nameRegenBtn.addEventListener("click", () => {
  regenerateName({ announceGeneration: true, spin: true });
});

els.nameCopyBtn.addEventListener("click", () => copyForged("name"));

els.nameRegenIcon.addEventListener("animationend", () => {
  els.nameRegenIcon.classList.remove("is-spinning");
});

els.emailName.addEventListener("input", () => {
  regenerateEmail({ animate: false });
});

els.emailStyles.forEach((input) => {
  input.addEventListener("change", () => regenerateEmail());
});

els.emailDomain.addEventListener("change", () => regenerateEmail());

els.emailRegenBtn.addEventListener("click", () => {
  regenerateEmail({ announceGeneration: true, spin: true });
});

els.emailCopyBtn.addEventListener("click", () => copyForged("email"));

els.emailRegenIcon.addEventListener("animationend", () => {
  els.emailRegenIcon.classList.remove("is-spinning");
});

/* Passphrase generator events */

els.passWordSlider.addEventListener("input", () => {
  state.passWords = clampWordCount(els.passWordSlider.value);
  syncPassControls();
  regeneratePassphrase();
});

els.passSeparators.forEach((button) => {
  button.addEventListener("click", () => {
    state.passSeparator = button.dataset.separator;
    syncPassControls();
    regeneratePassphrase();
  });
});

els.passCapitalize.addEventListener("change", () => {
  state.passCapitalize = els.passCapitalize.checked;
  regeneratePassphrase();
});

els.passAddNumber.addEventListener("change", () => {
  state.passAddNumber = els.passAddNumber.checked;
  regeneratePassphrase();
});

els.passRegenBtn.addEventListener("click", () => {
  regeneratePassphrase({ announceGeneration: true, spin: true });
});

els.passCopyBtn.addEventListener("click", () => copyForged("passphrase"));

els.passRegenIcon.addEventListener("animationend", () => {
  els.passRegenIcon.classList.remove("is-spinning");
});

if (els.ctaBtn) {
  els.ctaBtn.addEventListener("click", () => {
    regenerate({ announceGeneration: true });
    els.copyBtn.focus({ preventScroll: true });
    els.generator.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "center",
    });
  });
}

els.langButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const next = button.dataset.lang;
    if (next === getLocale()) return;
    switchLocale(next, { persist: true });
  });
});

els.faqItems.forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    els.faqItems.forEach((other) => {
      if (other !== item && other.open) other.open = false;
    });
  });
});

if (els.year) {
  els.year.textContent = String(new Date().getFullYear());
}

/* ───────────────────────────── Init ───────────────────────────── */

syncLangButtons();
syncControls();
syncPassControls();
regenerate({ animate: false });
regenerateName({ animate: false });
regenerateEmail({ animate: false });
regeneratePassphrase({ animate: false });
