# Build Ledger

The single source of truth for what is being built, by whom, and its status. `todo → claimed → in-progress →
in-review → done` (also `blocked`, `dropped`). Every row names the spine step it serves. An item is `done` only when
CLAUDE.md §5 is met, including review by a different agent.

## Release 0 — Platform

| ID | Item | Spine step | Depends | Status | Owner | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| R0-001 | Monorepo (pnpm + Turborepo), TypeScript base, lint, test runner | scaffolding for all | — | todo | | |
| R0-002 | CI gates: size budgets, layering, cross-context, vendors, contract drift, migration checksum | scaffolding for all | R0-001 | todo | | |
| R0-003 | `services/core` NestJS on Fastify skeleton, health, trace ids, typed errors | scaffolding for 2–14 | R0-001 | todo | | |
| R0-004 | `packages/db` Drizzle + Neon branch for CI integration tests | scaffolding for 2–14 | R0-001 | todo | | |
| R0-005 | Identity: phone sign-up and sign-in via `VerificationPort` (Twilio Verify WhatsApp), JWT + rotating refresh | 2 | R0-003, R0-004 | todo | | |
| R0-006 | `apps/learner` Expo + RN-Web shell, `Screen` primitive and layout seam (phone, tablet, web) | 1 | R0-001, Figma | todo | | |
| R0-007 | `apps/console` Next.js shell with console sign-in | scaffolding for content | R0-003 | todo | | |
| R0-008 | Railway staging for core, console, learner web | exit walk | R0-003 | todo | | |

## Release 1 — The spine (Medicine pilot)

Rows are added after the Figma frames for steps 1–14 are approved.
