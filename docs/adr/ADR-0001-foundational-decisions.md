# ADR-0001 — Foundational decisions

- **Status:** Accepted (Benson, 10 Dec 2026). §2's pilot specialties amended by ADR-0031 (Radiation Oncology) and ADR-0045 (Anaesthesiology, Paediatrics, Orthopaedics)
- **Date:** 2026-12-10
- **Deciders:** Benson (product owner); Claude (product head seat, architecture)
- **Source:** SkillRx Decision Log D-01 to D-18, D-23, D-24 (Drive, 01 Plan & Decisions)

## Context

SkillRx rebuilds Project Y, a doctors' app that failed: it grew seventeen features in about eight days without one
journey a doctor could finish, kept its schema outside the repo, tied itself to Supabase, and wrote rules that CI never
enforced (Drive: *2026-12-10 Why Project Y failed*). Our Medico v2 and Alpha builds show what holds at scale: a
modular monolith with enforced boundaries, every vendor behind a port, schema as code, and a spine before breadth.

## Decision

1. **Fresh repo, new build** (D-01). Project Y is a reference for what not to repeat; no code is lifted from it.
2. **Product** (D-02 to D-09): SkillRx serves four freely switchable segments (MBBS student, PG aspirant, Resident,
   Clinical practice). The doctor sets a goal, target exam and date; SkillRx builds a path and acts as a learning buddy.
   Learning is notes-driven on a licensed textbook curriculum (Harrison's for Medicine; pilot Medicine, Surgery, OBGYN
   plus NEET SS, USMLE, AMC, PLAB paths). Onboarding has a taster and walkthrough modelled on Alpha (Alpha's ADR-0034 and ADR-0037, another repository).
   Everything is open and metered per plan, like Medico (ADR-0008); subscriptions through RevenueCat.
3. **Surfaces** (D-06, D-16): one Expo / React Native codebase with RN-Web for iOS and Android phones and tablets and
   the web (`apps/learner`); Next.js for the console (`apps/console`). Tablet and web are first-class on every screen.
4. **API** (D-15): NestJS on Fastify, one Nest module per bounded context, in `services/core`, deployed on Railway.
5. **Database:** Neon Postgres via Drizzle; migrations generated and checked in; only `services/core` touches it.
6. **Single consumer product** (D-17): no multi-tenancy. Behaviour that varies (meters, limits, plans, onboarding
   options, exam calendars) is configuration, not code.
7. **Sign-in** (D-18): our own auth. Twilio Verify sends a code on WhatsApp (SMS fallback); the API issues a short JWT
   access token and a rotating refresh token. Phone-first sign-up is the core path. Neon Auth was rejected for now
   because its phone plugin is sign-in only (no phone-first sign-up, docs of 30 Oct 2026); an auth port keeps it
   possible later.
8. **Ports and adapters** (D-10): every external provider is reached through a port we own, with the SDK only in its
   adapter, chosen at the composition root by config:

   | Port | First adapter |
   | --- | --- |
   | `VerificationPort` (send and check codes) | Twilio Verify (WhatsApp, SMS) |
   | `AiPort` (draft, review, explain) | Gemini |
   | `StorePort` (subscriptions, entitlements, webhooks) | RevenueCat |
   | `ObjectStoragePort` (images, assets) | Cloudflare R2 |
   | `LiveRoomPort` (live and recorded sessions) | Cloudflare RealtimeKit |
   | `PushPort` | Expo push |
   | `MessagePort` (WhatsApp templates, email) | Twilio / email provider TBD |

   `check:vendors` fails CI if a vendor SDK, name or URL appears outside `services/core/src/adapters/<vendor>`.
9. **Content** (D-13, D-23, D-24): Benson's legal team licenses the reference textbooks and images. Gemini builds
   notes, cards and questions from them; images, tables and diagrams follow the Medico PG notes system (real images
   first, Decode-style redraws, every picture checked, a draft pass and a stronger-model review of every note, a doctor's
   sign-off before publish). Mock exams follow Medico's mock engine and autonomous question review.
10. **Design gate** (D-11): every screen designed in Figma for phone, tablet and web and approved by Benson before code.
11. **Operating model** (D-12): a product head seat in Drive writes specs and audits; a dev agent in a Claude Code cloud
    environment builds, gets an independent review, fixes and merges, and reports at checkpoints.

## Consequences

- CI gates exist from the first code commit: size budgets, layering, cross-context imports, vendors, contract drift,
  migrations checksum, tests against real Postgres, and production builds.
- The first release is the spine (`docs/canon/03_SPINE.md`); breadth waits.
- Store rules apply: digital subscriptions in the native apps go through App Store and Google Play via RevenueCat. Web
  checkout is a later decision.

## Alternatives considered

- **Continue project-y:** rejected (D-01).
- **Flutter:** rejected for one Expo codebase across phone, tablet and web that matches Medico and Alpha (D-16).
- **Fastify without Nest:** rejected; Nest modules enforce context boundaries through the container (D-15).
- **Multi-tenant from day one:** rejected; SkillRx is one consumer product (D-17).
- **Neon Auth (Managed Better Auth):** deferred; no phone-first sign-up today (D-18).
