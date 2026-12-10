# Build Ledger

The single source of truth for what is being built, by whom, and its status. `todo → claimed → in-progress →
in-review → done` (also `blocked`, `dropped`). Every row names the spine step it serves. An item is `done` only when
CLAUDE.md §5 is met, including review by a different agent.

## Release 0 — Platform

| ID | Item | Spine step | Depends | Status | Owner | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| R0-001 | Monorepo (pnpm + Turborepo), TypeScript base, lint, test runner | scaffolding for all | — | done | claude | pnpm 10 + Turborepo; TS 5.9 strict base; ESLint 9 flat config; vitest. `pnpm verify` green in a cloud session. |
| R0-002 | CI gates: size budgets, layering, cross-context, vendors, contract drift, migration checksum | scaffolding for all | R0-001 | done | claude | `tools/src/rules.ts` (layering, cross-context, vendors, size and component budgets, controller routes, device shape, migrations journal + append-only checksums), 42 fixture tests; `.github/workflows/ci.yml` adds migration drift (`drizzle-kit check` + generate + diff), real-Postgres integration, `next build`, `expo export`. Contract drift: the client is built from `@skillrx/contracts` routes, so drift fails typecheck. |
| R0-003 | `services/core` NestJS on Fastify skeleton, health, trace ids, typed errors | scaffolding for 2–14 | R0-001 | done | claude | `GET /v1/health` (ops: controller → service → `DatabaseProbe` port → Drizzle repository); trace id on every request and response; typed `ApiError` filter; JSON logs with code + trace id. 8 unit tests (configured app with a fake probe, every contract route served, proxy trust) + 2 integration (real DB up; unreachable DB → degraded in < 3 s). Review: 2 rounds by a separate agent, all HIGH/MEDIUM fixed (round 1: DB-client and schema guard, fail-fast integration, window reads, layering holes, migration checksums, contract coverage, proxy trust; round 2: remaining window reads, append-only checksums, tests in layers). |
| R0-004 | `packages/db` Drizzle + Neon branch for CI integration tests | scaffolding for 2–14 | R0-001 | done | claude | Drizzle schema per context, `identity.doctors`, generated `0000_init`; `runMigrations` idempotent; integration on local Postgres 16 (CI: postgres:16 service). Neon project `skillrx` (Singapore) with `production` and `staging` branches; staging migrated by the Railway pre-deploy step, tables confirmed with a direct query. Merged in PR 1. |
| R0-005 | Identity: phone sign-up and sign-in via `VerificationPort` (Twilio Verify WhatsApp), JWT + rotating refresh | 2 | R0-003, R0-004 | done | claude | API: `POST /v1/auth/start` (WhatsApp, SMS fallback when WhatsApp cannot reach the number; server send limits per phone and IP), `/v1/auth/verify` (creates or signs in the doctor, records terms version), `/v1/auth/refresh` (rotating, reuse revokes the family after a 20 s race window), `/v1/auth/sign-out`, `GET /v1/me` behind `AuthGuard`. Twilio Verify adapter (fetch, no SDK) and a dev sender (refused in production by env validation). Resend after WhatsApp goes by SMS; sends reserved under advisory locks; rotation and revocation under a family lock; `TERMS_OUTDATED` + `GET /v1/terms`. 12-step narrative integration test on real Postgres, including parallel sends and concurrent refresh. Review round 1: 3 HIGH, 6 MEDIUM fixed (M5 to R0-010). Round 2: 2 MEDIUM fixed (terms URL; a retry after a lost refresh response gets the same successor), 4 LOW fixed (CODE_DELAYED, explicit channel honoured and used WhatsApp codes don't trigger SMS, lock timeout, namespaced lock keys). The sign-up screens are R0-009. |
| R0-006 | `apps/learner` Expo + RN-Web shell, `Screen` primitive and layout seam (phone, tablet, web) | 1 | R0-001, design gate | done | claude | Shell: Expo SDK 58 + expo-router + RN-Web; `@skillrx/ui` layout seam (`layoutFor`, `useLayout`, `Screen`, `Button`) with tests; fonts from tokens; Welcome (step 1) per the approved board; `expo export` web + iOS + Android green; rendered at 390, 1194 and 1440. Actions disabled until R0-005. |
| R0-007 | `apps/console` Next.js shell with console sign-in | scaffolding for content | R0-003 | done | claude | Shell: Next 16 app router, API status with retry via `@skillrx/api-client`; `next build` green. Console sign-in waits for identity (R0-005). |
| R0-008 | Railway staging for core, console, learner web | exit walk | R0-003 | in-progress | claude | Railway project `skillrx`, env `staging`, Singapore. `core` deploys from main: typecheck build, migrations as pre-deploy, health check `/v1/health` green on the first deploy. Console and learner web services still to add. |
| R0-009 | Learner sign-up screens: phone, code, terms; session kept and refreshed on the device. Must: "Send by SMS" from `alternatives`; `TERMS_OUTDATED` fetches and shows `/v1/terms`; single-flight refresh, and `CONFLICT` retries instead of signing out; decide httpOnly cookie vs storage for web | 2 | R0-005, R0-006 | in-progress | claude | `SessionManager` in `@skillrx/api-client` (single-flight refresh, CONFLICT reloads, UNAUTHENTICATED signs out, network keeps the session), 5 tests. Number-entry boards (phone, tablet, web) drawn 11 Dec and sent for approval; screens wait on it. |
| R0-010 | Identity hardening: phone normalisation (libphonenumber), per-IP limit on verify and a per-source share of a phone's limits (lockout by strangers), `code_sends` retention; review the IPv4 per-IP limit against launch traffic | 2 | R0-005 | todo | | From R0-005 reviews (round 1 M5, L1, L6; round 2 L6). |

## Release 1 — The spine (Medicine pilot)

Designs approved by Benson on 10 Dec 2026, 23:19 IST: Claude Design canvas "SkillRx — Spine: onboarding to first
read" (https://claude.ai/artifact/MYw3tur5m28DDdN2Fzz6Kq; board names below). Spine items first, in this order.
Breadth items (below the line) start only when the spine is walkable end to end.

| ID | Item | Spine step | Boards | Depends | Status | Owner | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R1-01 | Onboarding: name, segment, goal, target exam and date, daily time; profile saved; Welcome actions live | 1, 3–7 | Main, Stage, Goal, OnboardWeb | R0-005 | todo | | |
| R1-02 | Curriculum and content model: book → chapter → topic map, exams and dates; typed note blocks, questions with the 5-tab explanation, cards; versions, provenance, reviewer sign-off; console import | scaffolding for 8, 10, 11 | — | R0-004 | todo | | |
| R1-03 | First content: the taster topic and the first Medicine topics, built per the notes SOP (D-23) and reviewed | 8, 11 | — | R1-02 | todo | | |
| R1-04 | Reader: typed blocks, in-note questions with Sure/Guess, explanation sheet (phone) and panel (tablet, web), traps, India blocks, margin marks, page refs, trust line, position synced | 8, 11 | Warmup, Taster, Explain, ReaderTablet, ReaderNight, ReaderWeb | R1-02 | todo | | |
| R1-05 | Taster (free, unmetered) → first win → reminder time; push permission only after it | 8–9 | Taster, FirstWin | R1-04 | todo | | |
| R1-06 | Path and Today: plan from goal, date and daily time; one ordered session (recall → topic → questions) with Rx's reason | 10 | Today, TodayTablet, TodayWeb | R1-01, R1-02 | todo | | |
| R1-07 | Cards and daily recall: auto cards from blocks and misses, spaced recall | 10, 11 | Today, ReaderTablet | R1-04 | todo | | |
| R1-08 | Meter and limit: server `consume`, last-5-minutes state, stop only at a block boundary, free due-cards option, plans sheet | 12 | Meter5, Limit, PlansWeb | R1-04 | todo | | |
| R1-09 | Subscribe: RevenueCat store purchase; the entitlement opens access without a restart; web checkout per D-20 | 13 | Limit, Subscribed, PlansWeb | R1-08, D-20 | todo | | |
| R1-10 | Switch segment or goal; the path re-plans, history kept | 14 | Switch | R1-06 | todo | | |
| R1-11 | States on every screen: loading, empty, error + retry, offline, UPI pending, payment failed, notifications off | all | States | per screen | todo | | |
| R1-12 | Exit walk: a real person walks 1–14 on staging on a phone, a tablet and the web | exit | all | R0-008, R1-01..11 | todo | | |
| — | *Breadth, after the spine holds* | | | | | | |
| R1-20 | Concept links: concept graph from the pipeline, peek card, backlinks, weak-concept underline | 11 | Peek | R1-04 | todo | | |
| R1-21 | Ask about this: grounded answers with block and page citations, through `AiPort` | 11 | AskRx | R1-04 | todo | | |
| R1-22 | Saved with up to 4 learner labels, smart filters, practise saved questions | 11 | Bookmark, Saved | R1-04 | todo | | |
| R1-23 | Search: quick keyword pass + hybrid meaning pass, scopes, short cited Rx answer, preview on tablet and web | 11 | SearchPhone, SearchWeb | R1-03 | todo | | |
| R1-24 | Pen: ink anchored to blocks, tools, lasso to Rx / card / text, my marks | 11 | PenTablet, PenPhone | R1-04 | todo | | |
| R1-25 | Listen mode with spoken checks | 11 | Listen | R1-04 | todo | | |
