const SITE_URL = (Deno.env.get("SITE_URL") || "https://riddler2022.github.io/Klokt").replace(/\/+$/, "");

function welcomeHtml(locale, unsubscribeUrl) {
  if (locale === "en") {
    return `
      <p>Hi!</p>
      <p>Thanks for joining the Klokt waitlist. We'll email you when we launch — as a founding member you start with three months free, then it's 79 kr/month.</p>
      <p>Meanwhile, we're writing on the blog about how the ratings are built and what we find: <a href="${SITE_URL}/blog/">Klokt blog</a></p>
      <p>Klokt is paid from day one — that is our guarantee that we will never sell your data.</p>
      <p style="font-size:12px;color:#666">Don't want emails from us? <a href="${unsubscribeUrl}">Unsubscribe</a>.</p>
    `;
  }
  return `
    <p>Hej!</p>
    <p>Tack för att du går med i Klokt väntelista. Vi mejlar när vi lanserar — som founding-medlem börjar du med tre månader gratis, därefter 79 kr/mån.</p>
    <p>Under tiden skriver vi på bloggen om hur omdömena byggs och vad vi hittar: <a href="${SITE_URL}/blog/">Klokt blogg</a></p>
    <p>Klokt är betalt från dag ett — det är vår garanti för att vi aldrig säljer dina data.</p>
    <p style="font-size:12px;color:#666">Vill du inte ha mejl från oss? <a href="${unsubscribeUrl}">Avanmäl dig här</a>.</p>
  `;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "method_not_allowed" }), { status: 405 });
  }
  let payload = null;
  try {
    payload = await req.json();
  } catch (err) {
    return new Response(JSON.stringify({ error: "bad_payload" }), { status: 400 });
  }
  const record = payload?.record;
  const email = typeof record?.email === "string" ? record.email : "";
  const token = typeof record?.id === "string" ? record.id : "";
  if (!email || !token) {
    return new Response(JSON.stringify({ error: "ignored" }), { status: 200 });
  }
  const locale = record?.locale === "en" ? "en" : "sv";
  const brevoKey = Deno.env.get("BREVO_API_KEY");
  const senderEmail = Deno.env.get("SENDER_EMAIL");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  if (!brevoKey || !senderEmail || !supabaseUrl) {
    return new Response(JSON.stringify({ error: "email_not_configured" }), { status: 200 });
  }
  const unsubscribeUrl = `${supabaseUrl}/functions/v1/unsubscribe?token=${token}`;
  const subject = locale === "sv"
    ? "Välkommen till Klokt — du är med i väntelistan"
    : "Welcome to Klokt — you're on the waitlist";
  const brevoRes = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": brevoKey,
      "content-type": "application/json",
      accept: "application/json"
    },
    body: JSON.stringify({
      sender: { name: "Klokt", email: senderEmail },
      to: [{ email }],
      subject,
      htmlContent: welcomeHtml(locale, unsubscribeUrl)
    })
  });
  let brevoBody = null;
  try {
    brevoBody = await brevoRes.json();
  } catch (err) {}
  return new Response(JSON.stringify({ ok: brevoRes.ok, brevo: brevoBody }), {
    status: 200,
    headers: { "content-type": "application/json" }
  });
});
