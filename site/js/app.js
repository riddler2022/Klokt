const API = (window.KLOKT_CONFIG && window.KLOKT_CONFIG.API_BASE_URL ? window.KLOKT_CONFIG.API_BASE_URL : "").replace(/\/+$/, "");

const state = {
  token: null,
  paywallShown: false,
  busy: false
};

const SIGNUP_ERROR_KEYS = {
  invalid_email: "signup.errorEmail",
  consent_required: "signup.errorConsent",
  duplicate: "signup.errorTaken",
  rate_limited: "signup.errorRateLimited"
};

function apiPath(path) {
  return `${API}${path}`;
}

async function postJSON(path, body) {
  const res = await fetch(apiPath(path), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000)
  });
  let data = {};
  try {
    data = await res.json();
  } catch (err) {}
  if (!res.ok) {
    const error = new Error(data.error || `http_${res.status}`);
    error.code = data.error || `http_${res.status}`;
    throw error;
  }
  return data;
}

function showView(name) {
  ["hero", "paywall", "accepted", "abandoned"].forEach((view) => {
    document.getElementById(`view-${view}`).hidden = view !== name;
  });
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}

function showError(el, message) {
  el.textContent = message;
  el.hidden = false;
}

async function recordPaywallEvent(event) {
  try {
    await postJSON("/api/paywall-event", { token: state.token, event, locale: I18n.locale });
    return true;
  } catch (err) {
    return false;
  }
}

async function handleSignup(event) {
  event.preventDefault();
  if (state.busy) return;
  const form = event.currentTarget;
  const errorEl = document.getElementById("form-error");
  const submitBtn = document.getElementById("signup-submit");
  errorEl.hidden = true;

  const email = document.getElementById("email").value.trim();
  const consent = document.getElementById("consent").checked;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    showError(errorEl, t("signup.errorEmail"));
    return;
  }
  if (!consent) {
    showError(errorEl, t("signup.errorConsent"));
    return;
  }

  state.busy = true;
  submitBtn.disabled = true;
  const originalLabel = submitBtn.textContent;
  submitBtn.textContent = t("signup.submitting");

  try {
    const data = await postJSON("/api/waitlist", { email, consent, locale: I18n.locale });
    state.token = data.token;
    try {
      sessionStorage.setItem("klokt.token", state.token);
    } catch (err) {}
    showPaywall();
  } catch (err) {
    showError(errorEl, t(SIGNUP_ERROR_KEYS[err.code] || (err.name === "TimeoutError" || err.name === "TypeError" ? "signup.errorNetwork" : "signup.errorGeneric")));
  } finally {
    state.busy = false;
    submitBtn.disabled = false;
    submitBtn.textContent = originalLabel;
  }
}

function showPaywall() {
  showView("paywall");
  if (state.paywallShown) return;
  state.paywallShown = true;
  recordPaywallEvent("shown");
}

async function handlePaywallChoice(accepted) {
  if (state.busy) return;
  state.busy = true;
  const acceptBtn = document.getElementById("paywall-accept");
  const declineBtn = document.getElementById("paywall-decline");
  const statusEl = document.getElementById("paywall-status");
  statusEl.hidden = true;
  acceptBtn.disabled = true;
  declineBtn.disabled = true;

  const ok = await recordPaywallEvent(accepted ? "accepted" : "abandoned");
  state.busy = false;
  acceptBtn.disabled = false;
  declineBtn.disabled = false;

  if (!ok) {
    statusEl.textContent = t("paywall.errorNetwork");
    statusEl.hidden = false;
    return;
  }
  showView(accepted ? "accepted" : "abandoned");
}

function restoreSession() {
  let token = null;
  try {
    token = sessionStorage.getItem("klokt.token");
  } catch (err) {}
  if (token) {
    state.token = token;
    showPaywall();
  }
}

async function initApp() {
  document.getElementById("signup-form").addEventListener("submit", handleSignup);
  document.getElementById("paywall-accept").addEventListener("click", () => handlePaywallChoice(true));
  document.getElementById("paywall-decline").addEventListener("click", () => handlePaywallChoice(false));

  await initI18n();
  restoreSession();

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    try {
      navigator.serviceWorker.register("./sw.js");
    } catch (err) {}
  }
}

initApp();
