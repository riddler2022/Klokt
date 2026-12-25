# Deploying the Klokt Phase 0 landing page

- `site/` — the static landing page (no build step). Serve as-is over HTTPS.
- Data layer, choose one:
  - **Supabase (free, EU region)** — no backend to run at all. The site writes
    straight to Supabase's REST API; RLS is insert-only. See the next section.
  - **`backend/`** — the self-hosted zero-dependency Node API (Options A/B below).

All personal data (waitlist emails, paywall events) must live in the EU.

## Free deployment: Supabase + GitHub Pages (€0)

1. Create a Supabase project (free tier), region **Central EU (Frankfurt)** or
   **North EU (Stockholm)** — the region is the data-residency choice, so pick EU.
2. SQL Editor → paste `supabase/schema.sql` → Run. Creates `waitlist` +
   `paywall_events` with insert-only RLS for the anon role.
3. Project Settings → API: copy the **Project URL** and the anon `public` key
   into `site/js/config.js` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`). Neither is a
   secret: the anon key is public by design and the policies above only allow
   INSERT — nobody anonymous can read emails or events. Bump `CACHE` in
   `site/sw.js` in the same commit whenever `config.js` changes.
4. Merge to `main`. Pages deploys automatically via
   `.github/workflows/pages.yml` (it publishes `site/`). If Pages has never been
   enabled for the repo, first go to Settings → Pages → Source: **GitHub
   Actions**. The site goes live at
   `https://riddler2022.github.io/Klokt/` (custom domain optional later).
5. Gate measurement — SQL Editor:

```sql
with w as (select count(*) as signups from waitlist)
select
  w.signups,
  count(*) filter (where event = 'shown')     as paywall_shown,
  count(*) filter (where event = 'accepted')  as paywall_accepted,
  count(*) filter (where event = 'abandoned') as paywall_abandoned,
  round(
    count(*) filter (where event = 'accepted')::numeric
    / nullif(count(*) filter (where event in ('accepted', 'abandoned')), 0),
    4
  ) as acceptance_rate_of_decided
from paywall_events, w;
```

Or download the `waitlist` table as CSV from the Table Editor for the interview
outreach list.

GDPR notes for this path:

- All tables live in the chosen EU region; Supabase offers a DPA and a public
  subprocessor list. Only email, locale, consent and timestamps are stored —
  no IPs, no names. The consent checkbox on the page is the lawful basis.
- Free-tier caveat: Supabase pauses a free project after about a week with zero
  API traffic. The form would then error until you restore it in the dashboard
  (one click). A weekly visit + test signup keeps it alive and doubles as a gate
  metrics check.
- No server-side rate limiting on this path. If bots start spamming, add a
  Turnstile/hCaptcha check before submit.

## Self-hosted EU options (Supabase alternative)

Two pieces deploy separately:

- `site/` — the static landing page (no build step). Serve as-is over HTTPS.
- `backend/` — the waitlist + fake-paywall tracking API. Zero dependencies, Node ≥ 18.

## Option A (recommended): one EU VPS for everything

Any EU-region VPS works — e.g. Hetzner CX22 (~€4/mo, Nuremberg/Helsinki) or Scaleway
(Paris/Amsterdam). One box serves the static site and the API behind Caddy, so
`API_BASE_URL` in `site/js/config.js` stays `""` (same origin, no CORS needed).

1. Install Caddy and Node 22 (or run the backend via the Dockerfile).
2. Copy the site and start the backend:

```bash
sudo mkdir -p /var/www/klokt /opt/klokt-backend /var/lib/klokt
sudo rsync -a site/ /var/www/klokt/
sudo rsync -a backend/ /opt/klokt-backend/
```

3. systemd unit `/etc/systemd/system/klokt-backend.service`:

```ini
[Unit]
Description=Klokt waitlist API
After=network.target

[Service]
WorkingDirectory=/opt/klokt-backend
ExecStart=/usr/bin/node server.js
Environment=PORT=8787
Environment=ALLOWED_ORIGIN=https://YOUR-DOMAIN
Environment=ADMIN_TOKEN=<generate: openssl rand -hex 32>
Environment=DATA_DIR=/var/lib/klokt
User=www-data
Restart=always

[Install]
WantedBy=multi-user.target
```

4. Caddyfile (reverse-proxies `/api/*` to the backend, HTTPS automatic):

```
YOUR-DOMAIN {
    root * /var/www/klokt
    encode gzip
    handle /api/* {
        reverse_proxy 127.0.0.1:8787
    }
    handle {
        file_server
    }
    header /js/* Cache-Control "max-age=3600"
    header /locales/* Cache-Control "max-age=3600"
    header /css/* Cache-Control "max-age=3600"
}
```

## Option B: split static host + EU PaaS

- Static: any EU-hosted static host serving `site/`.
- Backend: EU-region container host, e.g. `fly deploy --region arn` (Stockholm) or
  Clever Cloud (Paris) using `backend/Dockerfile`. Set `PORT`, `ALLOWED_ORIGIN`
  (your site origin), `ADMIN_TOKEN`, and a persistent volume mounted at `DATA_DIR`.
- Then set `API_BASE_URL` in `site/js/config.js` to the backend's public URL
  (e.g. `"https://api.klokt.se"`). It must be HTTPS — the page is served over HTTPS.

## Measuring the Phase 0 gate

Gate (ROADMAP.md): ≥500 waitlist signups AND ≥5% fake-paywall acceptance at 79 kr/mo.

The landing page shows a live progress bar toward the 500-signup gate. On the
Supabase path it reads from the `gate_progress()` function in
`supabase/schema.sql` — a security-definer RPC that returns **only counts**
(signups and the gate value), never personal data; anon can execute it but
cannot read the `waitlist` table. On the self-hosted backend path the section
stays hidden (the metrics endpoint is admin-gated by design).

The paywall is a distinct step with three separately recorded events, all tied to
the signup's anonymous token: `shown` (denominator), `accepted`, `abandoned`.
Each browser records its paywall decision once (`localStorage`), so returning
visitors never re-inflate the `shown` count.

```bash
curl -s -H "Authorization: Bearer $ADMIN_TOKEN" https://YOUR-DOMAIN/api/metrics
```

Returns signups (total + per locale), `paywall.shown/accepted/abandoned`, and
acceptance rates (of shown, and of decided). Raw data: `signups.json` and
`events.jsonl` in `DATA_DIR`. No IP addresses are stored anywhere; the rate
limiter is in-memory only.

## Blog

`site/blog/` is a plain static directory: no build step, no JavaScript
frameworks, no trackers, no external fonts or scripts — everything is served
from `site/`, same as the landing page. Pages reuse `site/css/style.css` and the
site i18n (`site/locales/`, keys under `blog.*` and `footer.*`) for chrome; post
bodies are authored content, Swedish first with an English version below a
language divider so one URL serves both.

Publishing a post:

1. Copy `site/blog/post-template.html` to `site/blog/<post-name>.html`
   (kebab-case).
2. Write the Swedish body, then the English version below the divider. Update
   `<title>`, meta/og description, date and teaser.
3. Add a card at the top of the list in `site/blog/index.html` (newest first).
4. Add an `<item>` to `site/blog/rss.xml`. Links there are absolute URLs and
   currently point at `https://riddler2022.github.io/Klokt/…` — update them if a
   custom domain is added.
5. Add the new file to the precache list in `site/sw.js` and bump `CACHE` in the
   same commit (see the rule above about config/cache changes).

Never add analytics, comments, cookie banners or embedded content to the blog —
privacy positioning is the product.

## Emails (welcome + one-click unsubscribe)

Automated with two Supabase Edge Functions sending via **Brevo** (French
company, EU-hosted, free tier 300 emails/day). Nothing sends until this is set
up — the site only writes to Supabase.

1. Brevo: create a free account, verify your sender address (Senders), then
   create an SMTP/API key (SMTP & API → API keys).
2. Supabase → SQL Editor: run the `alter table … unsubscribed` line at the end
   of `supabase/schema.sql`.
3. Supabase → Edge Functions: create `send-welcome` and `unsubscribe` and paste
   each file from `supabase/functions/<name>/index.ts`.
4. Edge Function secrets (Edge Functions → project → Secrets):
   - `BREVO_API_KEY` — the key from step 1
   - `SENDER_EMAIL` — your verified sender address
   - `SITE_URL` — e.g. `https://riddler2022.github.io/Klokt`
   (`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are injected automatically.)
5. Supabase → Database → Webhooks: create a hook on table `waitlist`, event
   INSERT, that calls the `send-welcome` function.

How unsubscribing works: every welcome email links to the `unsubscribe`
function with the row's anonymous token; it flags `unsubscribed = true` via the
service role (the `service_role` grant in `supabase/schema.sql` — new projects
give Edge Functions' role no default table privileges, just like `anon`) and
shows a bilingual confirmation page. **Before any bulk email is ever sent, it
must filter `unsubscribed = false`** — Phase 0 only sends the triggered welcome
email, so this is a rule for the future. GDPR deletion requests: delete the row
in the Table Editor (anonymization on request is manual at this scale).
