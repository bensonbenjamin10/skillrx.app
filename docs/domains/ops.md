# ops

Owns: operational endpoints, console auth (later), audit log, jobs, reports.

## Endpoints

| Route | Contract | Behaviour |
| --- | --- | --- |
| `GET /v1/health` | `routes.ops.health` → `HealthResponse` | `ok` + `database: up` when `select 1` answers within 2 s; otherwise `degraded` + `down` (HTTP 200: the process is alive and says what is wrong). `version` is the first 7 characters of `RAILWAY_GIT_COMMIT_SHA`, or `dev`. |

## Ports

`DatabaseProbe` (`repository/database-probe.ts`), implemented by `DrizzleDatabaseProbe`.

## Invariants

- Every response carries `x-trace-id`; a caller's id is kept only if it matches `[A-Za-z0-9-]{8,64}`.
- Every failure is an `ApiError` with a typed `code` and the same trace id, and is logged as one JSON line with both.
- Admin audit: until ops has its platform audit log, each context records its own admin writes in its own schema and
  serves them on its own admin route (`content.audit`, `GET /v1/admin/content/audit`). Ops will gather them through
  those services, never by reading their tables.
