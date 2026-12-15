# STATUS

_Last updated: 2026-12-15 (by Vibe Code, landing-page session)_

## Current phase
Phase 0 — Validate (months 0–3)

## Phase gate (from ROADMAP.md)
- [ ] ≥500 waitlist signups
- [ ] ≥5% fake-paywall acceptance at 59 kr/mo
- [ ] Ethics (not just climate) resonates in ≥20 interviews
- [ ] 25 Swedish brands hand-researched (pressure-tests data model)
- [ ] Aggregator sandbox working on own accounts (descriptor quality assessed)

## Current assessment (2026-12-15, later session)
Landing page built in this repo: static mobile-first PWA site (`site/`, en/sv
locales from en.json/sv.json, no hardcoded strings) plus zero-dependency tracking
backend (`backend/`) with a distinct fake-paywall step — shown/accepted/abandoned
recorded separately per anonymous signup token, gate metrics at `/api/metrics`.
Verified locally (signup, duplicate, consent, paywall events, metrics, locale
parity). Remaining gate-blocker: deploy to EU hosting per DEPLOY.md (needs the
owner's hosting account/domain), then wire the weekly content + interviews to it.

## This week's actions
1. Build + deploy landing page with waitlist and fake-door paywall — BUILT (this
   session); DEPLOY to EU host remains (owner account/domain needed per DEPLOY.md)
2. Start weekly content channel (first post)
3. Enable Banking sandbox: connect own accounts, dump 50 transactions (only after #1 is live)
4. Draft interview script; book 5 interviews (Work chat, after #1 live)
5. Begin top-25 brand research in Vendor data chat (Work chat, after #1 live)

## Blockers
- Landing page not yet deployed: needs an EU host + domain (instructions in DEPLOY.md).

## Decisions log
| Date | Decision | Rationale | Status |
| --- | --- | --- | --- |
| 2026-12-11 | PWA first, no native apps | Avoid Apple dev fee/cut; BankID flows work in browser | Active |
| 2026-12-11 | Ride aggregator AISP license (Enable Banking / Yapily Connect) | Avoid own PSD2 license before Phase 3 | Active |
| 2026-12-11 | Ethics-first, climate as one axis | Differentiated vs occupied carbon-only market | Active |
| 2026-12-11 | i18n from day one (en source, sv human-edited) | Retrofit cost too high | Active |
| 2026-12-11 | EU data residency end to end | Makes US expansion independent of DPF fate | Active |
| 2026-12-11 | Freemium hypothesis 59–79 kr/mo | To validate, not assume | Testing |
| 2026-12-15 | Fake-paywall must be a distinct tracked step (accept vs abandon), not an afterthought | Gate metric is meaningless without clean measurement | Active |

## Open questions
- Swedish willingness to pay (Phase 0 test answers)
- Ethics vs climate demand split (interviews)
