# SkillRx

SkillRx (skillrx.app) is a learning companion for residents and practising doctors (MBBS students and PG aspirants later, ADR-0050). Notes-driven learning
on a licensed textbook curriculum, on phone, tablet and web.

Start with [`CLAUDE.md`](CLAUDE.md). Product context: the SkillRx Google Drive folder (00 START HERE).
How work is built: [`docs/agents/dev-loop.md`](docs/agents/dev-loop.md). Commands and traps:
[`docs/agents/environment.md`](docs/agents/environment.md).
Use the [billing and release runbook](docs/runbooks/billing-release.md) for staging, store billing, and release.

```
apps/learner        Expo + RN-Web (phone, tablet, web)
apps/console        Next.js console
services/core       NestJS on Fastify, the only API and DB client
packages/db         Drizzle schema + generated migrations
packages/contracts  zod contracts for every /v1 route
packages/api-client typed client built from the contracts
packages/ui         Screen, the layout seam, primitives
packages/tokens     design tokens from the approved designs
tools               CI rule checks
```
