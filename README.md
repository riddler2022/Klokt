# Klokt
A budgeting app for the Swedish market (then Nordics/EU), built GDPR-first. Full budgeting features (accounts, auto-categorization, budgets, subscription detection, goals, cash flow). The USP is ETHICAL budgeting: every vendor scored on a multi-axis ethics rubric with source-linked evidence. Budgeting core first; ethics layer on top.

## Phase 0 landing page

- `site/` — static, mobile-first, PWA-friendly. All user-facing strings live in
  `site/locales/en.json` (source of truth) and `site/locales/sv.json` (human-edited,
  per GLOSSARY.md). Flow: hero → waitlist signup (email + GDPR consent) →
  distinct fake-paywall step at 59 kr/month, with shown/accepted/abandoned
  tracked separately.
- `backend/` — zero-dependency Node API for waitlist + paywall events, plus an
  auth-gated `/api/metrics` endpoint for the Phase 0 gate.
- `DEPLOY.md` — EU-hosted deployment instructions and gate measurement.

