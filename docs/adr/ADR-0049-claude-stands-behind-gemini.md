# ADR-0049 — Claude stands behind Gemini

- **Status:** Accepted (Benson, 26 Dec 2026: 12:58 pm IST "complete it using claude key"; 1:00 pm "[it] should not be a [complete]
  switch, it should be an [adaptor] that uses both, [preferred] gemini")
- **Date:** 2026-12-26
- **Deciders:** Benson (product owner); claude (architecture)
- **Adds to:** ADR-0001 (the AI port, Gemini today), ADR-0038 (the updates engine)
- **Related:** LEDGER R1-321, `docs/domains/ai.md`

## Context

On 26 Dec Google refused every Gemini call for want of quota from about 10:30 am, and the daily updates stopped with it. One vendor's
account should not stop the work.

## Decision

1. **Gemini first, always.** `AiWithBackup` asks Gemini (the careful model, then the usual one) and only when that gives no reply to
   use asks Claude, with the call's time again. What Gemini withheld for safety stays withheld.
2. **Only the daily updates' own calls** (`updates.*`) have the backup. They hold published papers, and the
   reviewing doctor's own words when a draft is sent back or reworded; nothing a learner typed. Our privacy page tells doctors that
   Google receives their questions and names nobody else, so Ask Rx, recall and reminders stay with Gemini until that page says
   otherwise, which is Benson's to decide.
   (Decided 26 Dec 2026, 1:09 pm: "Yes, and update the privacy page". The page and terms version 2026-12-26 name Anthropic first; the
   code follows in R1-322, only once they are live.)
3. **Claude Opus 5.6** (`ANTHROPIC_MODEL`), through Anthropic's SDK in `adapters/anthropic`, at medium effort. `ANTHROPIC_API_KEY` switches
   it on; unset, everything is as before.
4. **No embeddings.** Claude has none, and vectors of two vendors cannot be compared: search keeps to Gemini.

## Consequences

- An update may be written by either model; `AI_CALL` names it, and `AI_BACKUP_ASKED` says why the backup was asked.
- Claude costs $4/$20 per million tokens (Neon $3/$15), and unlike Gemini's drawings on Flash it draws at that price too.
- A refused key or an empty account counts as the model's trouble, not the paper's (`AI_REJECTED` is now silent), so a catch-up's
  papers keep their tries. If Claude itself is out, Gemini's own answer stands. A morning's paper still spends one of its three tries.
- A reply that reads as JSON but not as our schema fails after the vendors are done, so the other is not asked for it.
- `check_ai` asks Gemini only: a wrong Claude key shows as `ANTHROPIC_FAILED` in the logs when the backup is first needed.
- Claude Opus 5.6 keeps what it is sent for 30 days; here that is published text.
