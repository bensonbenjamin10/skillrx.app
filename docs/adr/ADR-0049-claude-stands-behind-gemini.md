# ADR-0049 — Claude stands behind Gemini

- **Status:** Accepted (Benson, 26 Dec 2026: 12:58 pm IST "complete it using claude key"; 1:00 pm "[it] should not be a [complete]
  switch, it should be an [adaptor] that uses both, [preferred] gemini")
- **Date:** 2026-12-26
- **Deciders:** Benson (product owner); claude (architecture)
- **Adds to:** ADR-0001 (the AI port, Gemini today), ADR-0038 (the updates engine)
- **Related:** LEDGER R1-321, R1-322, `docs/domains/ai.md`

## Context

On 26 Dec Google refused every Gemini call for want of quota from about 10:30 am, and the daily updates stopped with it. One vendor's
account should not stop the work.

## Decision

1. **Gemini first, always.** `AiWithBackup` asks Gemini (the careful model, then the usual one) and only when that gives no reply to
   use asks Claude. What Gemini withheld for safety stays withheld. A daily update's call gives Claude the call's whole time again; a
   call a doctor may be waiting for gives it what is left, and under two seconds it is not asked.
2. **Every written call has the backup**: the updates (R1-321), then Ask Rx and its demo, recall, the plan's words and reminders (R1-322; Benson,
   26 Dec 2026, 1:09 pm: "Yes, and update the privacy page"). Doctors were told first: the privacy page and the terms of 2026-12-26 name
   Anthropic and what it receives, and were live before any question could reach it. A new version of the terms, because by their own rule a change
   of substance is one: a doctor accepts it at the next sign-in.
3. **Claude Opus 5.6** (`ANTHROPIC_MODEL`), through Anthropic's SDK in `adapters/anthropic`, at medium effort. `ANTHROPIC_API_KEY` switches
   it on; unset, everything is as before.
4. **No embeddings.** Claude has none, and vectors of two vendors cannot be compared: search keeps to Gemini.

## Consequences

- An update may be written by either model; `AI_CALL` names it, and `AI_BACKUP_ASKED` says why the backup was asked.
- Claude costs $4/$20 per million tokens (Neon $3/$15), and unlike Gemini's drawings on Flash it draws at that price too.
- A refused key or an empty account counts as the model's trouble, not the paper's (`AI_REJECTED` is now silent), so a catch-up's
  papers keep their tries. If Claude itself is out, Gemini's own answer stands. A morning's paper still spends one of its three tries.
- A reply that reads as JSON but not as our schema fails after the vendors are done, so the other is not asked for it.
- `check_ai` names the model that answered: a Claude name there means Gemini is out. A wrong Claude key shows as `ANTHROPIC_FAILED` in the logs
  when the backup is first needed.
- A slow Gemini leaves a waiting doctor's call no time for a second try; one that refuses at once, as on 26 Dec, does.
- Anthropic keeps what it is sent for up to 30 days, longer for its usage policy or the law; the privacy page says so.
- The website demo's ceiling counts questions (ADR-0021), and one answered by Claude costs more than one by Gemini Flash.
- Thinking counts towards a call's output limit, and some are small (the demo's 1,024, recall's 512): to be watched with a real key.
- Only a sign-in asks a doctor to accept new terms, so one already signed in is not shown them. Benson has been told.
