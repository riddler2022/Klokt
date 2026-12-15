'use strict';

const http = require('node:http');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT || 8787);
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const SIGNUPS_FILE = path.join(DATA_DIR, 'signups.json');
const EVENTS_FILE = path.join(DATA_DIR, 'events.jsonl');
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';
const RATE_LIMIT = 10;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EVENT_TYPES = new Set(['shown', 'accepted', 'abandoned']);
const LOCALES = new Set(['sv', 'en']);

fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(SIGNUPS_FILE)) fs.writeFileSync(SIGNUPS_FILE, '[]');

function readSignups() {
  try {
    return JSON.parse(fs.readFileSync(SIGNUPS_FILE, 'utf8'));
  } catch (err) {
    return [];
  }
}

function writeSignups(signups) {
  const tmp = `${SIGNUPS_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(signups, null, 2));
  fs.renameSync(tmp, SIGNUPS_FILE);
}

function appendEvent(event) {
  fs.appendFileSync(EVENTS_FILE, `${JSON.stringify(event)}\n`);
}

const hits = new Map();
function isRateLimited(ip) {
  const cutoff = Date.now() - 60000;
  const recent = (hits.get(ip) || []).filter((t) => t > cutoff);
  if (recent.length >= RATE_LIMIT) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(Date.now());
  hits.set(ip, recent);
  return false;
}

function sendJson(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(data)
  });
  res.end(data);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 10000) {
        reject(new Error('payload_too_large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {});
      } catch (err) {
        reject(new Error('invalid_json'));
      }
    });
    req.on('error', reject);
  });
}

function metrics(signups, events) {
  const byLocale = { sv: 0, en: 0 };
  for (const signup of signups) {
    if (LOCALES.has(signup.locale)) byLocale[signup.locale] += 1;
  }
  const paywall = { shown: 0, accepted: 0, abandoned: 0 };
  for (const event of events) {
    if (EVENT_TYPES.has(event.event)) paywall[event.event] += 1;
  }
  const decided = paywall.accepted + paywall.abandoned;
  return {
    signups: signups.length,
    signupsByLocale: byLocale,
    paywall,
    acceptanceRateOfShown: paywall.shown ? Number((paywall.accepted / paywall.shown).toFixed(4)) : 0,
    acceptanceRateOfDecided: decided ? Number((paywall.accepted / decided).toFixed(4)) : 0
  };
}

async function handleWaitlist(req, res) {
  let body;
  try {
    body = await readBody(req);
  } catch (err) {
    return sendJson(res, 400, { error: 'invalid_json' });
  }
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const consent = body.consent === true;
  const locale = LOCALES.has(body.locale) ? body.locale : 'sv';
  if (!EMAIL_RE.test(email) || email.length > 254) return sendJson(res, 422, { error: 'invalid_email' });
  if (!consent) return sendJson(res, 422, { error: 'consent_required' });

  const signups = readSignups();
  if (signups.some((signup) => signup.email === email)) {
    return sendJson(res, 409, { error: 'duplicate' });
  }
  const token = crypto.randomUUID();
  signups.push({
    id: token,
    email,
    locale,
    createdAt: new Date().toISOString()
  });
  writeSignups(signups);
  return sendJson(res, 201, { ok: true, token });
}

async function handlePaywallEvent(req, res) {
  let body;
  try {
    body = await readBody(req);
  } catch (err) {
    return sendJson(res, 400, { error: 'invalid_json' });
  }
  const token = typeof body.token === 'string' ? body.token : '';
  const event = typeof body.event === 'string' ? body.event : '';
  if (!EVENT_TYPES.has(event)) return sendJson(res, 422, { error: 'invalid_event' });
  if (!readSignups().some((signup) => signup.id === token)) {
    return sendJson(res, 404, { error: 'unknown_token' });
  }
  appendEvent({
    token,
    event,
    locale: LOCALES.has(body.locale) ? body.locale : null,
    at: new Date().toISOString()
  });
  return sendJson(res, 201, { ok: true });
}

function handleMetrics(req, res) {
  if (!ADMIN_TOKEN) return sendJson(res, 404, { error: 'not_available' });
  const auth = req.headers.authorization || '';
  if (auth !== `Bearer ${ADMIN_TOKEN}`) return sendJson(res, 401, { error: 'unauthorized' });
  let events = [];
  if (fs.existsSync(EVENTS_FILE)) {
    events = fs
      .readFileSync(EVENTS_FILE, 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        try {
          return JSON.parse(line);
        } catch (err) {
          return null;
        }
      })
      .filter(Boolean);
  }
  return sendJson(res, 200, metrics(readSignups(), events));
}

const server = http.createServer(async (req, res) => {
  const route = req.url.split('?')[0].replace(/\/+$/, '') || '/';
  if (req.method === 'OPTIONS') return sendJson(res, 204, {});

  const ip = req.socket.remoteAddress || 'unknown';
  if (req.method === 'POST' && isRateLimited(ip)) {
    return sendJson(res, 429, { error: 'rate_limited' });
  }

  try {
    if (req.method === 'GET' && route === '/api/health') return sendJson(res, 200, { ok: true });
    if (req.method === 'POST' && route === '/api/waitlist') return await handleWaitlist(req, res);
    if (req.method === 'POST' && route === '/api/paywall-event') return await handlePaywallEvent(req, res);
    if (req.method === 'GET' && route === '/api/metrics') return handleMetrics(req, res);
    return sendJson(res, 404, { error: 'not_found' });
  } catch (err) {
    return sendJson(res, 500, { error: 'internal_error' });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`klokt backend listening on 127.0.0.1:${PORT}`);
});
