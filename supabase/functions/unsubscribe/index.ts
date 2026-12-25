Deno.serve(async (req) => {
  const url = new URL(req.url);
  const token = url.searchParams.get("token") || "";
  let unsubscribed = false;
  let patchStatus = 0;
  let patchError = null;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token)) {
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    if (serviceKey && supabaseUrl) {
      const res = await fetch(`${supabaseUrl}/rest/v1/waitlist?id=eq.${token}`, {
        method: "PATCH",
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify({ unsubscribed: true })
      });
      patchStatus = res.status;
      unsubscribed = res.ok;
      if (!res.ok) {
        try {
          patchError = await res.text();
        } catch (err) {}
      }
    }
  }
  const debug = url.searchParams.has("debug");
  const detail = debug && !unsubscribed && (patchStatus || patchError)
    ? `<pre style="text-align:left;white-space:pre-wrap;background:#eee;padding:1rem;border-radius:8px">status: ${patchStatus}\n${patchError ?? ""}</pre>`
    : "";
  const state = unsubscribed
    ? {
        sv: "Du är avanmäld. Du får inga fler mejl från oss.",
        en: "You are unsubscribed. You won't receive any more emails from us."
      }
    : {
        sv: "Något gick fel. Försök igen via länken i mejlet, eller kontakta oss.",
        en: "Something went wrong. Try the link in the email again, or contact us."
      };
  const html = `<!doctype html>
<html lang="sv">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Klokt — Avanmäl / Unsubscribe</title>
  <style>body{font-family:system-ui,sans-serif;background:#f7f6f2;color:#1c2420;display:grid;place-items:center;min-height:100vh;margin:0}main{max-width:28rem;padding:2rem;text-align:center}p{line-height:1.5}</style>
</head>
<body>
  <main>
    <h1>Klokt</h1>
    <p>${state.sv}</p>
    <p>${state.en}</p>
    ${detail}
  </main>
</body>
</html>`;
  return new Response(html, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" }
  });
});
