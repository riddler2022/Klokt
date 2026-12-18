const I18n = {
  locale: null,
  messages: {},
  fallback: {}
};

function i18nResolve(obj, path) {
  return path.split(".").reduce((node, key) => (node == null ? undefined : node[key]), obj);
}

function t(path) {
  const value = i18nResolve(I18n.messages, path);
  if (value !== undefined && value !== null) return value;
  const fb = i18nResolve(I18n.fallback, path);
  if (fb !== undefined && fb !== null) return fb;
  return path;
}

async function loadLocale(locale) {
  const res = await fetch(`./locales/${locale}.json`);
  if (!res.ok) throw new Error(`locale_load_failed:${locale}`);
  return res.json();
}

function applyTranslations(root = document) {
  root.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  root.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
  });
}

function renderDynamicLists() {
  const axesList = document.getElementById("axes-list");
  if (!axesList) return;

  axesList.replaceChildren(
    ...t("axes.items").map((item) => {
      const li = document.createElement("li");
      const h3 = document.createElement("h3");
      h3.textContent = item.title;
      const p = document.createElement("p");
      p.textContent = item.text;
      li.append(h3, p);
      return li;
    })
  );

  const howList = document.getElementById("how-list");
  howList.replaceChildren(
    ...t("how.items").map((item) => {
      const li = document.createElement("li");
      const h3 = document.createElement("h3");
      h3.textContent = item.title;
      const p = document.createElement("p");
      p.textContent = item.text;
      li.append(h3, p);
      return li;
    })
  );

  const privacyList = document.getElementById("privacy-list");
  privacyList.replaceChildren(
    ...t("privacy.items").map((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      return li;
    })
  );

  const benefits = document.getElementById("paywall-benefits");
  benefits.replaceChildren(
    ...t("paywall.benefits").map((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      return li;
    })
  );
}

function renderLangSwitch() {
  const nav = document.getElementById("lang-switch");
  nav.replaceChildren();
  ["sv", "en"].forEach((code) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = t(`lang.${code}`);
    btn.setAttribute("aria-pressed", String(I18n.locale === code));
    btn.setAttribute("aria-label", t(code === "sv" ? "lang.switchToSv" : "lang.switchToEn"));
    btn.addEventListener("click", () => setLocale(code));
    nav.append(btn);
  });
}

async function setLocale(locale) {
  const messages = await loadLocale(locale);
  I18n.locale = locale;
  I18n.messages = messages;
  try {
    localStorage.setItem("klokt.locale", locale);
  } catch (err) {}
  if (!document.body.hasAttribute("data-static-meta")) {
    document.documentElement.lang = messages.meta.htmlLang || locale;
    const titleKey = document.body.getAttribute("data-title-key") || "meta.title";
    document.title = t(titleKey);
    const descriptionKey = document.body.getAttribute("data-description-key");
    const description = descriptionKey ? t(descriptionKey) : messages.meta.description;
    document.querySelector('meta[name="description"]').setAttribute("content", description);
    document.querySelector('meta[property="og:description"]').setAttribute("content", description);
  }
  document.getElementById("lang-switch").setAttribute("aria-label", t("lang.navAria"));
  applyTranslations();
  renderDynamicLists();
  renderLangSwitch();
  document.dispatchEvent(new CustomEvent("klokt:locale", { detail: { locale } }));
}

async function initI18n() {
  I18n.fallback = await loadLocale("en");
  let saved = null;
  try {
    saved = localStorage.getItem("klokt.locale");
  } catch (err) {}
  const initial = saved === "sv" || saved === "en" ? saved : (navigator.language || "").toLowerCase().startsWith("sv") ? "sv" : "en";
  await setLocale(initial);
}
