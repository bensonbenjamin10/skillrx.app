# ADR-0015 — A connector tool may run the admin's own doctor action without a preview

- **Status:** Accepted for `try_ask_rx` (Benson, 13 Dec 2026, 10:02 IST, on a decision card: "Allow it" to "Allow the admin
  tool to ask Rx test questions without a confirm step each time?"; Decision Log D-48). Another tool of this kind is asked of
  him again.
- **Date:** 2026-12-13
- **Deciders:** Benson (product), claude (server stream)

## Context

ADR-0004 gives the admin connector two kinds of tool: reads, and writes that are previewed and then confirmed (§7),
with write tools neither listed nor callable while `ADMIN_MCP_WRITES_ENABLED` is off (§1). Those rules protect what
learners see and what other admins rely on: books, drafts, live notes, credentials.

Ask Rx (R1-21) needs to be tried with the real model on a deployment before any doctor uses it: is the answer good, how
often does the number check refuse it, how long does it take. The only honest trial is the doctor's own route, asked as
the admin's own doctor account. That is not a read (it keeps the ask in the admin's own history, uses one of their own
30 answers for the day and makes a paid model call), and it is not a write in ADR-0004's sense either (nothing a
learner or another admin sees changes, and there is nothing to preview that the admin did not just type).

## Decision

1. A connector tool may run **one of the connected admin's own doctor actions** for real, without a preview, when all
   of these hold: it calls the doctor's own /v1 route as that admin (ADR-0004 §2), so every limit of the route applies
   to them as to any doctor; it changes only that admin's own doctor data; nothing any other person sees changes.
2. Such a tool is marked `spends` in code. It is **never listed as read-only or repeatable** (`readOnlyHint` and
   `idempotentHint` are false), its description says plainly what each call uses up, and the consent page lists it
   among what the app can do.
3. Like a write, it is **neither listed nor callable while writes are off**.
4. The call log (ADR-0004 §8) records each call under the tool's own name.
5. The first and only such tool is `try_ask_rx`. A new one needs Benson's yes and a line in `docs/domains/ops.md` naming
   what it spends.
   Anything that changes content, another doctor's data, money or entitlements stays a previewed write.

## Consequences

- An admin (or the AI app they connected) can run a set of trial questions in one go; each costs one of that admin's
  own answers for the day, at most 30, and about ten a minute (the route's limits).
- The trial asks stay in the admin's own ask history on that deployment.
- The toolbox has one more flag to honour in the listing and in the writes-off filter; tests cover both.

## Alternatives considered

- **A previewed write (confirm each question).** Follows ADR-0004 to the letter, but a preview of "ask this question"
  shows nothing the admin did not type, and a set of trial questions becomes a confirm per question.
- **An admin-only trial route that does not count.** A second way to ask Rx that skips the budget and the history is
  not the route doctors use, so it would not test what ships, and it would need its own guard against overuse.
- **A plain read tool.** What the first draft did; it told the host the call was read-only and repeatable, and it stayed
  available with writes off. Both are untrue to ADR-0004 and to the consent page.
