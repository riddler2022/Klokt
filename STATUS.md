# STATUS

_Last updated: 2026-12-26 (by Vibe, routing session 5)_

## Current phase
Phase 0 — Validate (months 0–3)

## Pricing (current)
Initial price 79 kr/month; first 3 months free (founding offer). All docs aligned.
Historical 59 kr/mo references in the decisions log are kept as history.

## Phase gate (from ROADMAP.md)
- [ ] ≥500 waitlist signups
- [ ] ≥5% fake-paywall acceptance at 79 kr/mo
- [ ] Ethics (not just climate) resonates in ≥20 interviews
- [ ] 25 Swedish brands hand-researched (pressure-tests data model)
- [ ] Aggregator sandbox working on own accounts (descriptor quality assessed)

## Current assessment (2026-12-17)
Landing page live at https://riddler2022.github.io/Klokt/ (GitHub Pages).
Funnel verified end to end: waitlist signups and fake-paywall accept/decline
stored separately in Supabase (EU); Swedish version visible; own-email test passed.
Bottleneck moved from build to acquisition: funnel exists, no traffic yet.

## Phase task breakdown
Full per-phase task lists with "done when" criteria generated 2026-12-25 (this session).
Current focus: Phase 0 Track A items 1, 3, 5 (page copy fix, first post, network push)
plus Track B items 8-9 (interview script, book 5).

## Blockers
- None technical. Need top-of-funnel: content channel + personal-network push.

## This week's actions
1. Work chat 4 (Ops & content): first post (en+sv) + 4-week cadence aimed at waitlist signups (NEXT)
2. Personal network push for waitlist signups (target: first 200)
3. Work chat 3 (Vendor data): start top-25 Swedish brand hand-research with provenance (parallel, weekly)
4. Code session 3 (Spike): Enable Banking sandbox, own accounts, 50 transactions, descriptor verdict (timeboxed)
5. Draft interview script; book 5 interviews (Work chat, this week)

## Chat routing plan (from setup doc)
- Chat 2 (Strategy & decisions): engage when ~100 signups (price sanity check) or DPIA scoping nears Phase 1. Not yet.
- Code session 1 (Main app): DO NOT open before Phase 0 gates pass (own rule).
- Cadence after this week: chats 3 and 4 weekly; Co-pilot weekly + when blocked.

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
| 2026-12-17 | Waitlist + paywall events stored separately in Supabase (EU) | Verified end-to-end with own email test | Done |
| 2026-12-19 | MODEL CHANGE: drop freemium; paid-only with 3 months free for early adopters, price set after Chat 2 research | Revenue needed earlier to run the app | Active |
| 2026-12-19 | Channels confirmed: Instagram primary, Reddit secondary (Svenskarna och internet 2026: Instagram #1 daily use; Reddit in long-term growth) | Data-backed channel choice | Active |
| 2026-12-18 | No freemium — Klokt is paid from day one: 59 kr/mo, first 3 months free as the founding offer. Paywall gate now measures whole-app acceptance at 59 kr/mo | Transparency: a paid app is the guarantee we never sell data. Supersedes the freemium hypothesis above; price stays 59 kr/mo for now, to be revisited after research | Active |
| 2026-12-18 | Welcome email automated via Supabase Edge Function + Brevo (EU), one-click unsubscribe flagging the waitlist row; bulk sends must filter unsubscribed = false | Users expect a signup confirmation; GDPR-clean opt-out without extra infrastructure | Active |
| 2026-12-18 | Founding price set to 79 kr/mo (was 59 kr/mo); first 3 months still free. Gate now measures whole-app acceptance at 79 kr/mo | Supersedes the 2026-12-18 no-freemium row's interim 59 kr/mo; price remains under review pending willingness-to-pay research | Active |
| 2026-12-26 | Final pricing locked: 79 kr/mo paid-only, first 3 months free. Early adopters grandfathered — founding price holds while their subscription stays active | Supersedes the 2026-12-18 stance of no lifetime lock; grandfathering makes the founding offer concrete for the fake-paywall test | Active |

## Open questions
- Swedish willingness to pay (Phase 0 test answers)
- Ethics vs climate demand split (interviews)
- Where does first traffic come from beyond personal network (content cadence answer)
