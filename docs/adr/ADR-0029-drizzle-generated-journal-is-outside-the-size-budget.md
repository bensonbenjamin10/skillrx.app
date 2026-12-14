# ADR-0029 — Drizzle's generated migration journal is outside the size budget

- **Status:** Proposed (R1-25 P4, 14 Dec 2026); accepted when Benson merges the PR that adds it
- **Date:** 2026-12-14
- **Deciders:** Benson

## Context

CLAUDE.md §3 rule 4 and `tools/src/rules.ts` `fileSize` hold every file to 400 lines. `checkAll` already leaves
drizzle's generated snapshots (`packages/db/drizzle/meta/NNNN_snapshot.json`) out of it, because they are written by
`drizzle-kit generate`, never by hand, and the migration rule reads them. The journal beside them
(`packages/db/drizzle/meta/_journal.json`) is the same kind of file, but it was not left out. It grows by seven lines with
every migration, and migration 0056 (R1-25 P4) takes it to 405 lines, so from now on **every** generated migration
fails `pnpm rules`, which is the only way schema may change (rule 6).

## Decision

The size budget applies to source, not to anything under `packages/db/drizzle/meta/`. The journal joins the snapshots:
`checkAll` leaves every JSON file there out of the per-file rules. The migration rule (`migrationsJournal`) still reads
the journal and the snapshots, so a hand-written or unlisted migration still fails. A test in `tools/test/rules.test.ts`
shows the journal is exempt and a source file of the same length is not.

## Consequences

- Generated migrations pass `pnpm rules` again; nothing hand-written gains room (the folder holds only drizzle's output).
- The allowlist stays empty: this is a rule change, not an exception.

## Alternatives considered

- **Squash the migrations** to shorten the journal: rewrites history every database has already applied; never.
- **An allowlist entry for the journal:** the allowlist is shrink-only (`rules.ts`), and the cause is permanent.
- **Raise the budget for JSON:** widens it for files a person writes (content packs, fixtures).
