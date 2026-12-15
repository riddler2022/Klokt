# Klokt
A budgeting app for the Swedish market (then Nordics/EU), built GDPR-first. Full budgeting features (accounts, auto-categorization, budgets, subscription detection, goals, cash flow). The USP is ETHICAL budgeting: every vendor scored on a multi-axis ethics rubric with source-linked evidence. Budgeting core first; ethics layer on top.

## Phase 0 landing page

- `site/` — static, mobile-first, PWA-friendly. All user-facing strings live in
  `site/locales/en.json` (source of truth) and `site/locales/sv.json` (human-edited,
  per GLOSSARY.md). Flow: hero → waitlist signup (email + GDPR consent) →
  distinct fake-paywall step at 59 kr/month, with shown/accepted/abandoned
  tracked separately.
- `backend/` — optional self-hosted zero-dependency Node API for waitlist +
  paywall events, plus an auth-gated `/api/metrics` endpoint for the Phase 0 gate.
  Alternatively, `supabase/schema.sql` sets up the free Supabase path (EU region,
  insert-only RLS) that the site talks to directly — no backend needed.
- `DEPLOY.md` — deployment instructions (free Supabase + GitHub Pages, or EU VPS)
  and gate measurement.

