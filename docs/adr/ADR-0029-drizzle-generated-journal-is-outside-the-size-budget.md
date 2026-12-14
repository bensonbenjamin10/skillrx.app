# ADR-0029 — Drizzle's generated migration journal is outside the size budget

- **Status:** Proposed (R1-25 P4, 14 Dec 2026). Accepted only when Benson accepts it in words; a merge under D-42 does not accept it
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

The size rule (`fileSize`) leaves out exactly one file, `packages/db/drizzle/meta/_journal.json` (`DRIZZLE_JOURNAL` in
`tools/src/rules.ts`), as it already leaves out content packs. Every other per-file rule still reads the journal, and
the snapshot filter in `checkAll` now matches only `packages/db/drizzle/meta/NNNN_snapshot.json`. The migration rule (`migrationsJournal`) still reads the journal and the
snapshots, so a hand-written or unlisted migration still fails. Tests in `tools/test/rules.test.ts` show the journal is
exempt from the size rule, and that a source file of the same length, another JSON in the same folder and a journal at
another path are not (PR 192 review L6 narrowed it to this).

## Consequences

- Generated migrations pass `pnpm rules` again; nothing hand-written gains room (one exact path, one rule).
- The allowlist stays empty: this is a rule change, not an exception.

## Alternatives considered

- **Squash the migrations** to shorten the journal: rewrites history every database has already applied; never.
- **An allowlist entry for the journal:** the allowlist is shrink-only (`rules.ts`), and the cause is permanent.
- **Raise the budget for JSON:** widens it for files a person writes (content packs, fixtures).
