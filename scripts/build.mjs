#!/usr/bin/env node
/**
 * Build the localized Aurora landing pages.
 *
 *   src/template.html + src/i18n/<locale>.json  ->  index.html  (default locale)
 *                                                   <locale>/index.html
 *                                                   sitemap.xml
 *
 * No dependencies. Run with: node scripts/build.mjs
 */
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const I18N_DIR = join(root, "src", "i18n");
const TEMPLATE = join(root, "src", "template.html");

const SITE = "https://whitecostume.github.io/Aurora_Linux_Web/";
const DEFAULT_LOCALE = "zh-CN";

/** Display order of the language menu. */
const ORDER = ["zh-CN", "en", "ja", "ko", "de", "fr", "es", "pt-BR", "ru"];

const REQUIRED_META = ["htmlLang", "ogLocale", "nativeName", "short", "title", "description"];

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const escapeXml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const localePath = (locale) => (locale === DEFAULT_LOCALE ? "" : `${locale}/`);
const localeUrl = (locale) => `${SITE}${localePath(locale)}`;

async function loadLocales() {
  const files = (await readdir(I18N_DIR)).filter((f) => f.endsWith(".json"));
  const locales = new Map();

  for (const file of files) {
    const locale = file.replace(/\.json$/, "");
    const data = JSON.parse(await readFile(join(I18N_DIR, file), "utf8"));
    const missingMeta = REQUIRED_META.filter((key) => typeof data.meta?.[key] !== "string");
    if (missingMeta.length) {
      throw new Error(`${file}: missing meta fields ${missingMeta.join(", ")}`);
    }
    locales.set(locale, data);
  }

  if (!locales.has(DEFAULT_LOCALE)) {
    throw new Error(`default locale ${DEFAULT_LOCALE} is missing`);
  }

  const ordered = ORDER.filter((locale) => locales.has(locale));
  const extra = [...locales.keys()].filter((locale) => !ORDER.includes(locale));
  if (extra.length) {
    throw new Error(`locales not in the ORDER list: ${extra.join(", ")}`);
  }
  return ordered.map((locale) => [locale, locales.get(locale)]);
}

/** Every locale must expose exactly the same string keys, none empty. */
function validateLocales(locales) {
  const [, base] = locales.find(([locale]) => locale === DEFAULT_LOCALE);
  const baseKeys = Object.keys(base.strings).sort();
  const problems = [];

  for (const [locale, data] of locales) {
    const keys = Object.keys(data.strings);
    const missing = baseKeys.filter((key) => !(key in data.strings));
    const extra = keys.filter((key) => !(key in base.strings));
    const empty = keys.filter((key) => !String(data.strings[key] ?? "").trim());

    if (missing.length) problems.push(`${locale}: missing ${missing.join(", ")}`);
    if (extra.length) problems.push(`${locale}: unexpected ${extra.join(", ")}`);
    if (empty.length) problems.push(`${locale}: empty ${empty.join(", ")}`);
  }

  if (problems.length) {
    throw new Error(`locale validation failed:\n  ${problems.join("\n  ")}`);
  }
  return baseKeys;
}

function hreflangBlock(locales) {
  const lines = locales.map(
    ([locale, data]) =>
      `  <link rel="alternate" hreflang="${escapeHtml(data.meta.htmlLang)}" href="${localeUrl(locale)}">`
  );
  lines.push(`  <link rel="alternate" hreflang="x-default" href="${localeUrl(DEFAULT_LOCALE)}">`);
  return lines.join("\n");
}

function langOptions(current, locales) {
  const depth = localePath(current).split("/").filter(Boolean).length;
  const base = depth ? "../".repeat(depth) : "";

  return locales
    .map(([locale, data]) => {
      const active = locale === current;
      // Explicit index.html keeps language switching working when the built
      // pages are opened directly from disk (file://), where directory links
      // like "en/" would show a file listing instead of the page.
      const href = active ? "./index.html" : `${base}${localePath(locale)}index.html`;
      return [
        `            <li role="none">`,
        `              <a role="option" href="${href}" hreflang="${escapeHtml(data.meta.htmlLang)}" lang="${escapeHtml(data.meta.htmlLang)}" data-locale="${escapeHtml(locale)}"${active ? ' aria-selected="true" class="is-active"' : ""}>`,
        `                <span class="lang-name">${escapeHtml(data.meta.nativeName)}</span>`,
        `                <span class="lang-code">${escapeHtml(data.meta.short)}</span>`,
        `              </a>`,
        `            </li>`,
      ].join("\n");
    })
    .join("\n");
}

/**
 * First-visit language routing, emitted on the default-locale root page only.
 *
 * - A valid `aurora.lang` preference suppresses automatic detection, so a
 *   manual switch (saved by main.js) is never overridden by the system locale.
 * - With no preference, navigator.languages picks a supported locale, which
 *   is stored before redirecting non-zh-CN visitors to their locale page.
 * - Only index.html runs this, so localized pages can never redirect-loop.
 * - Skipped for file:// previews: local files have unreliable localStorage
 *   scoping and manual language links already work directly.
 */
function langRedirect(locale) {
  if (locale !== DEFAULT_LOCALE) return "";
  return [
    `  <script>`,
    `    (function () {`,
    `      if (window.location.protocol === "file:") return;`,
    `      var KEY = "aurora.lang";`,
    `      var SUPPORTED = ["zh-CN", "en", "ja", "ko", "de", "fr", "es", "pt-BR", "ru"];`,
    `      var stored = null;`,
    `      try { stored = window.localStorage.getItem(KEY); } catch (error) {}`,
    `      function redirectTo(code) {`,
    `        if (code === "zh-CN") return;`,
    `        window.location.replace(code + "/" + window.location.search + window.location.hash);`,
    `      }`,
    `      if (stored && SUPPORTED.indexOf(stored) !== -1) return;`,
    `      function match(tag) {`,
    `        tag = String(tag || "").toLowerCase();`,
    `        if (!tag) return "";`,
    `        if (tag === "zh" || tag.indexOf("zh-") === 0) return "zh-CN";`,
    `        if (tag === "en" || tag.indexOf("en-") === 0) return "en";`,
    `        if (tag === "ja" || tag.indexOf("ja-") === 0) return "ja";`,
    `        if (tag === "ko" || tag.indexOf("ko-") === 0) return "ko";`,
    `        if (tag === "de" || tag.indexOf("de-") === 0) return "de";`,
    `        if (tag === "fr" || tag.indexOf("fr-") === 0) return "fr";`,
    `        if (tag === "es" || tag.indexOf("es-") === 0) return "es";`,
    `        if (tag === "pt" || tag.indexOf("pt-") === 0) return "pt-BR";`,
    `        if (tag === "ru" || tag.indexOf("ru-") === 0) return "ru";`,
    `        return "";`,
    `      }`,
    `      var tags = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];`,
    `      var detected = "zh-CN";`,
    `      for (var i = 0; i < tags.length; i += 1) {`,
    `        var matched = match(tags[i]);`,
    `        if (matched) { detected = matched; break; }`,
    `      }`,
    `      try { window.localStorage.setItem(KEY, detected); } catch (error) {}`,
    `      redirectTo(detected);`,
    `    })();`,
    `  </script>`,
  ].join("\n");
}

function renderPage(locale, data, template, locales) {
  const depth = localePath(locale).split("/").filter(Boolean).length;
  const base = depth ? "../".repeat(depth) : "";

  const installGuide = locale === "zh-CN" ? "docs/install.zh-CN.md" : "docs/install.md";
  const values = {
    ...data.strings,
    htmlLang: data.meta.htmlLang,
    ogLocale: data.meta.ogLocale,
    short: data.meta.short,
    title: data.meta.title,
    description: data.meta.description,
    canonical: localeUrl(locale),
    installUrl: `https://github.com/whitecostume/aurora-linux/blob/main/${installGuide}`,
    base,
    HREFLANG: hreflangBlock(locales),
    LANG_OPTIONS: langOptions(locale, locales),
    LANG_REDIRECT: langRedirect(locale),
  };

  const used = new Set();

  // Markup blocks generated by this script, not localized strings, so they are
  // inserted verbatim instead of passing through the text escaper.
  const RAW = new Set(["HREFLANG", "LANG_OPTIONS", "LANG_REDIRECT"]);

  const html = template.replace(/\{\{([a-zA-Z0-9._]+)\}\}/g, (_, key) => {
    if (!(key in values)) throw new Error(`${locale}: template placeholder {{${key}}} has no value`);
    used.add(key);

    if (RAW.has(key)) return values[key];

    let out = escapeHtml(values[key]);
    // The architecture copy carries a {code} anchor for the /usr token. Escape
    // the text first, then inject the only piece of markup the data may request.
    if (key === "arch.lead") {
      out = out.replace("{code}", "<code>/usr</code>");
    }
    return out;
  });

  if (html.includes("{{")) {
    const rest = html.match(/\{\{[^}]+\}\}/g);
    throw new Error(`${locale}: unresolved placeholders ${rest.join(", ")}`);
  }

  return { html, used };
}

function sitemap(locales) {
  const entries = locales
    .map(([locale]) => {
      const alternates = locales
        .map(
          ([alt, data]) =>
            `    <xhtml:link rel="alternate" hreflang="${escapeHtml(data.meta.htmlLang)}" href="${localeUrl(alt)}"/>`
        )
        .join("\n");

      return [
        "  <url>",
        `    <loc>${localeUrl(locale)}</loc>`,
        alternates,
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${localeUrl(DEFAULT_LOCALE)}"/>`,
        "  </url>",
      ].join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    entries,
    "</urlset>",
    "",
  ].join("\n");
}

async function main() {
  const template = await readFile(TEMPLATE, "utf8");
  const locales = await loadLocales();
  const baseKeys = validateLocales(locales);
  const usedKeys = new Set();

  for (const [locale, data] of locales) {
    const { html, used } = renderPage(locale, data, template, locales);
    used.forEach((key) => usedKeys.add(key));

    const target = locale === DEFAULT_LOCALE ? root : join(root, locale);
    if (target !== root) await mkdir(target, { recursive: true });
    await writeFile(join(target, "index.html"), html, "utf8");
    console.log(`  ${locale.padEnd(6)} -> ${localePath(locale) || "./"}index.html`);
  }

  await writeFile(join(root, "sitemap.xml"), sitemap(locales), "utf8");

  const unused = baseKeys.filter((key) => !usedKeys.has(key));
  if (unused.length) {
    console.warn(`\n  note: ${unused.length} string(s) not referenced by the template:`);
    console.warn(`  ${unused.join(", ")}`);
  }

  console.log(`\n  ${locales.length} pages + sitemap.xml built`);
}

main().catch((error) => {
  console.error(`\nbuild failed: ${error.message}`);
  process.exitCode = 1;
});
