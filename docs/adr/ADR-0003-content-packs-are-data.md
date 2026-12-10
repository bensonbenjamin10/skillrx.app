# ADR-0003 — Content packs are data, checked by the import contract, not by code budgets

- **Status:** Accepted (claude, product seat, 2026-12-11; Benson asked for notes written from Harrison's)
- **Date:** 2026-12-11
- **Deciders:** claude

## Context
The first notes (R1-03) live in `content/<specialty>/*.json`, one import document per topic. A good 12-minute note with
questions, five-tab explanations and cards runs to 500–900 lines of JSON. The ≤400-line rule (CLAUDE.md §3 rule 4)
exists to force code decomposition; splitting one topic document across files would break the one-document import
format and its content hash.

## Decision
1. JSON under `content/` is exempt from the file-size rule. It is data.
2. In its place, every pack must pass `pnpm content:validate` (tools/src/validate-content.ts), which parses each topic
   with the same `TopicDocument` contract the server enforces at import, and the book file with the admin bodies.
   `pnpm verify` runs it.
3. Code under `content/` (if any) is still bound by every rule; validators live in `tools/`.
4. The repo copy is the authoring source. What learners see is only what was imported and signed off through the
   admin routes (R1-02); the repo never publishes by itself.

## Consequences
A schema change that breaks a committed pack fails `verify`, so packs and contract move together.

## Alternatives considered
Split topics into per-block files (breaks the one-document hash); raise the global limit (weakens the code rule).
