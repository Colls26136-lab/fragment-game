import en from "./locales/en.json";
import fr from "./locales/fr.json";
import ja from "./locales/ja.json";

const resources = { en, fr, ja };
const supportedLocales = Object.keys(resources);
const storageKey = "fragment.locale";

function browserLocale() {
  const locale = navigator.language?.slice(0, 2).toLowerCase();
  return supportedLocales.includes(locale) ? locale : "en";
}

export function getInitialLocale() {
  let stored;
  try { stored = localStorage.getItem(storageKey); } catch { /* Storage unavailable. */ }
  if (supportedLocales.includes(stored)) return stored;
  return browserLocale();
}

let locale = getInitialLocale();

export function getLocale() {
  return locale;
}

export function setLocale(nextLocale) {
  if (!supportedLocales.includes(nextLocale)) return false;
  locale = nextLocale;
  try { localStorage.setItem(storageKey, locale); } catch { /* Use the in-memory preference. */ }
  document.documentElement.lang = locale;
  window.dispatchEvent(new CustomEvent("fragment:localechange", { detail: { locale } }));
  return true;
}

export function formatNumber(value, options) {
  return new Intl.NumberFormat(locale, options).format(value);
}

export function formatDate(value, options = {}) {
  return new Intl.DateTimeFormat(locale, options).format(new Date(value));
}

function interpolate(template, values) {
  return template.replace(/\{(\w+)\}/g, (_match, key) =>
    values?.[key] === undefined ? `{${key}}` : String(values[key]),
  );
}

export function t(key, values) {
  const parts = key.split(".");
  let value = resources[locale];
  for (const part of parts) value = value?.[part];
  if (typeof value !== "string") {
    let fallback = resources.en;
    for (const part of parts) fallback = fallback?.[part];
    if (typeof fallback !== "string") return key;
    value = fallback;
  }
  return interpolate(value, values);
}

export function getSupportedLocales() {
  return {
    en: "English",
    fr: "Français",
    ja: "日本語",
  };
}

document.documentElement.lang = locale;
