# 01 — Architecture

## Shape

```
apps/learner      Expo + RN-Web: iOS, Android (phone and tablet), web
apps/console      Next.js: content review, curriculum, plans, support
apps/website      Next.js, server-rendered: the public site at skillrx.app; public API routes only (ADR-0020)
services/core     NestJS on Fastify: the only API and the only DB client
packages/db       Drizzle schema and generated migrations (single owner)
packages/contracts  zod schemas for every /v1 route; the client-server seam
packages/api-client typed client and hooks generated from contracts
packages/ui       RN primitives (Screen, layout seam, reader blocks)
packages/tokens   design tokens (from the approved designs)
tools/            architecture lint, size budgets, vendor check, contract check
```

## Layering inside `services/core`

`modules/<context>/{http,service,repository,domain}` plus `adapters/<vendor>`.
Controller → service → repository interface → domain. SQL only in `*.repository.ts`. Every route declares a contract
schema. Database rows never reach the wire.

## Bounded contexts

| Context | Owns |
| --- | --- |
| identity | doctors, phones, sessions, devices, the doctor's name |
| curriculum | stages, specialties and their textbooks, exams, syllabi, weightings, calendars |
| content | the book → chapter → topic map and each topic's note: blocks, figures, tables, cards, questions; versions, provenance, reviewer sign-off |
| path | stage (segment), goal, target exam and date, daily time and the reminder time chosen with it, the plan, Today, re-planning |
| learning | reading sessions and positions, highlights, question attempts, progress, cards and daily recall (sessions, ratings, the schedule) |
| engagement | buddy, streaks, reminder sending and nudges, (later) discussions |
| updates | daily updates for a specialty: articles and versions, claims and sign-off, saves, questions, the engine that drafts them (ADR-0038) |
| live | live and recorded sessions (after the spine) |
| billing | plans, meters, limits, usage, store subscriptions, entitlements |
| ai | the AI port's use cases: drafting, review, explanation |
| messaging | WhatsApp, push (the doctor's push devices and tokens), email |
| ops | console auth, audit log, jobs, reports |

## Ports

See ADR-0001 §8. Ports exist at real provider boundaries. Web checkout (`PaymentsPort`, Razorpay) and store
subscriptions (`StoreEntitlementsPort`, RevenueCat's webhook) are billing's: ADR-0005.

A second, smaller kind lives in `services/core/src/platform/`: a port one context owns and another implements, bound
in `app.module.ts`, for the few places where the context that knows *when* must not import the context that knows
*what* (the reader's gate, a doctor's time zone, forgetting a push token at sign-out). Account deletion is one of
them: `platform/erasure.ts` is implemented once by every context that keeps rows by doctor id, and bound as the list
`DOCTOR_ERASERS` (`docs/domains/identity.md`, "Account deletion"); `platform/account-plan.ts` lets identity's
delete screen say which plan is running without importing billing.

## Metering

One atomic server call: `consume(doctorId, meterKey, amount, refId) → { allowed, used, limit, remaining }`. Release 1
has one meter, free reading time (Benson, 11 Dec 2026: 15 minutes a day): `POST /v1/meter/consume` is that call, with
the reader's beat as `amount` and its id as `refId`, so a retried beat counts once (R1-08, `docs/domains/billing.md`).
The meter's numbers and the plans are configuration (billing's config, Medico ADR-0008), and each day's allowance is a
credit row, so a rule that changes allowance is configuration, not a rewrite. The limit ends at a block boundary and
is enforced where progress is recorded (learning asks billing through a port).
