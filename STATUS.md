# STATUS

_Last updated: 2026-12-17 (by Vibe, routing session)_

## Current phase
Phase 0 — Validate (months 0–3)

## Phase gate (from ROADMAP.md)
- [ ] ≥500 waitlist signups
- [ ] ≥5% fake-paywall acceptance at 59 kr/mo
- [ ] Ethics (not just climate) resonates in ≥20 interviews
- [ ] 25 Swedish brands hand-researched (pressure-tests data model)
- [ ] Aggregator sandbox working on own accounts (descriptor quality assessed)

## Current assessment (2026-12-17)
Landing page deployed at https://riddler2022.github.io/Klokt/ (GitHub Pages).
Fake-door implemented correctly: distinct 59 kr/mo Premium step with separate
acceptance page + waitlist fallback. Copy covers 4-axis rubric, sourcing, GDPR.

## Blockers
- UNVERIFIED: where the signup form posts and whether waitlist signups and
  paywall accept vs decline are recorded as countable, queryable events.
  Gate metrics do not exist until this is confirmed.
- Site is English-only; Swedish copy needed before pushing traffic.
- No custom domain yet (klokt.se) — credibility for waitlist.

## This week's actions
1. Confirm/fix form backend: persist submissions + distinct accept/decline events (BLOCKING; Vibe Code)
2. Push first traffic to landing page (content channel first post links to it)
3. Enable Banking sandbox: connect own accounts, dump 50 transactions
4. Draft interview script; book 5 interviews (Work chat)
5. Begin top-25 brand research in Vendor data chat (Work chat)
6. Small Vibe Code tasks: Swedish copy (sv.json), custom domain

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
| 2026-12-17 | GitHub Pages hosting is fine for Phase 0; add custom domain + EU form backend, no rebuild | Hosting platform is not a gate factor | Active |

## Open questions
- Swedish willingness to pay (Phase 0 test answers)
- Ethics vs climate demand split (interviews)
