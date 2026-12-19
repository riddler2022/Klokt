const Backend = (() => {
  const cfg = window.KLOKT_CONFIG || {};
  const supabaseUrl = (cfg.SUPABASE_URL || "").replace(/\/+$/, "");
  const supabaseKey = cfg.SUPABASE_ANON_KEY || "";
  const apiBase = (cfg.API_BASE_URL || "").replace(/\/+$/, "");

  class BackendError extends Error {
    constructor(code) {
      super(code);
      this.name = "BackendError";
      this.code = code;
    }
  }

  async function requestJson(url, options) {
    let res;
    try {
      res = await fetch(url, { ...options, signal: AbortSignal.timeout(10000) });
    } catch (err) {
      throw new BackendError("network");
    }
    let data = null;
    try {
      data = await res.json();
    } catch (err) {}
    return { ok: res.ok, status: res.status, data };
  }

  function supabaseErrorCode(payload, status) {
    const code = payload && payload.code;
    if (code === "23505") return "duplicate";
    if (code === "23514") {
      const message = (payload && payload.message) || "";
      return message.includes("email_check") ? "invalid_email" : "consent_required";
    }
    if (code === "23503") return "unknown_token";
    if (status === 401 || status === 403) return "forbidden";
    return "server";
  }

  async function signup(email, consent, locale) {
    if (supabaseUrl && supabaseKey) {
      const token = crypto.randomUUID();
      const { ok, status, data } = await requestJson(`${supabaseUrl}/rest/v1/waitlist`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`
        },
        body: JSON.stringify([{ id: token, email, locale, consent }])
      });
      if (!ok) throw new BackendError(supabaseErrorCode(data, status));
      return { token };
    }
    const { ok, data } = await requestJson(`${apiBase}/api/waitlist`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, consent, locale })
    });
    if (!ok) throw new BackendError((data && data.error) || "server");
    return { token: data.token };
  }

  async function recordEvent(token, event, locale) {
    if (supabaseUrl && supabaseKey) {
      const { ok, status, data } = await requestJson(`${supabaseUrl}/rest/v1/paywall_events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`
        },
        body: JSON.stringify({ token, event, locale })
      });
      if (!ok) throw new BackendError(supabaseErrorCode(data, status));
      return true;
    }
    const { ok, data } = await requestJson(`${apiBase}/api/paywall-event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, event, locale })
    });
    if (!ok) throw new BackendError((data && data.error) || "server");
    return true;
  }

  async function gateProgress() {
    if (supabaseUrl && supabaseKey) {
      const { ok, status, data } = await requestJson(`${supabaseUrl}/rest/v1/rpc/gate_progress`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`
        },
        body: JSON.stringify({})
      });
      if (!ok) throw new BackendError(supabaseErrorCode(data, status));
      return data;
    }
    return null;
  }

  return { signup, recordEvent, gateProgress };
})();
