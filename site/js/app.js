const state = {
  token: null,
  paywallShown: false,
  busy: false
};

const SIGNUP_ERROR_KEYS = {
  invalid_email: "signup.errorEmail",
  consent_required: "signup.errorConsent",
  duplicate: "signup.errorTaken",
  rate_limited: "signup.errorRateLimited",
  network: "signup.errorNetwork"
};

function showView(name) {
  ["hero", "paywall", "accepted", "abandoned"].forEach((view) => {
    document.getElementById(`view-${view}`).hidden = view !== name;
  });
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}

function storeToken(token) {
  try {
    localStorage.setItem("klokt.token", token);
    sessionStorage.removeItem("klokt.token");
  } catch (err) {}
}

function storePaywallDecision(decision) {
  try {
    localStorage.setItem("klokt.paywall", decision);
  } catch (err) {}
}

function showError(el, message) {
  el.textContent = message;
  el.hidden = false;
}

function errorMessage(err, genericKey) {
  if (err && err.name === "BackendError" && SIGNUP_ERROR_KEYS[err.code]) {
    return t(SIGNUP_ERROR_KEYS[err.code]);
  }
  return t(genericKey);
}

async function recordPaywallEvent(event) {
  try {
    await Backend.recordEvent(state.token, event, I18n.locale);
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

  const email = document.getElementById("email").value.trim().toLowerCase();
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
    const data = await Backend.signup(email, consent, I18n.locale);
    state.token = data.token;
    storeToken(state.token);
    showPaywall();
  } catch (err) {
    showError(errorEl, errorMessage(err, "signup.errorGeneric"));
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
  storePaywallDecision(accepted ? "accepted" : "abandoned");
  showView(accepted ? "accepted" : "abandoned");
}

function restoreSession() {
  let token = null;
  try {
    token = localStorage.getItem("klokt.token");
  } catch (err) {}
  if (token) {
    state.token = token;
    document.getElementById("signup-form").hidden = true;
    document.getElementById("signup-done").hidden = false;
    return true;
  }
  return false;
}

async function loadGateProgress() {
  try {
    const data = await Backend.gateProgress();
    if (!data) return;
    const signups = Number(data.signups) || 0;
    const gate = Number(data.gate) || 500;
    const percent = Math.min(100, Math.round((signups / gate) * 1000) / 10);
    document.getElementById("gate-progress-count").textContent = String(signups);
    const bar = document.getElementById("gate-progress");
    bar.setAttribute("aria-valuemax", String(gate));
    bar.setAttribute("aria-valuenow", String(signups));
    document.getElementById("gate-progress-fill").style.width = percent + "%";
    document.getElementById("view-status").hidden = false;
  } catch (err) {}
}

async function initApp() {
  document.getElementById("signup-form").addEventListener("submit", handleSignup);
  document.getElementById("paywall-accept").addEventListener("click", () => handlePaywallChoice(true));
  document.getElementById("paywall-decline").addEventListener("click", () => handlePaywallChoice(false));

  await initI18n();
  restoreSession();
  loadGateProgress();

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    try {
      navigator.serviceWorker.register("./sw.js");
    } catch (err) {}
  }
}

initApp();
