# Deploying the Klokt Phase 0 landing page

Two pieces deploy separately:

- `site/` — the static landing page (no build step). Serve as-is over HTTPS.
- `backend/` — the waitlist + fake-paywall tracking API. Zero dependencies, Node ≥ 18.

Both must run in the EU (data-residency decision, STATUS.md 2026-12-11).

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

Gate (ROADMAP.md): ≥500 waitlist signups AND ≥5% fake-paywall acceptance at 59 kr/mo.

The paywall is a distinct step with three separately recorded events, all tied to
the signup's anonymous token: `shown` (denominator), `accepted`, `abandoned`.

```bash
curl -s -H "Authorization: Bearer $ADMIN_TOKEN" https://YOUR-DOMAIN/api/metrics
```

Returns signups (total + per locale), `paywall.shown/accepted/abandoned`, and
acceptance rates (of shown, and of decided). Raw data: `signups.json` and
`events.jsonl` in `DATA_DIR`. No IP addresses are stored anywhere; the rate
limiter is in-memory only.
