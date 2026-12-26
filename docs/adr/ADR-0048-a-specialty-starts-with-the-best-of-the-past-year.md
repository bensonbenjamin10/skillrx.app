# ADR-0048 — A specialty starts with the best of the past year

- **Status:** Accepted (Benson, 26 Dec 2026, 11:48 am IST: "the new articles on recent advances need [at least] 10-15 per
  subject [that's] relevant and [impactful] to create the premium and complete feel"; 11:50 am, on the cost: "its ok, up to 10 is fine")
- **Date:** 2026-12-26
- **Deciders:** Benson (product owner); claude (architecture)
- **Adds to:** ADR-0038 (the engine), which reads three weeks back and writes at most two updates a morning
- **Related:** LEDGER R1-320, `docs/domains/updates.md`

## Context

A morning's news alone leaves a specialty with one to three updates, and a new specialty with none. The page looks empty
though the year held trials and guidelines that changed what doctors do.

## Decision

1. **`UPDATES_CATCH_UP` says how many updates a specialty should have** (`paediatrics:10`). While it has fewer, live or
   waiting, the engine picks what is missing from the past year. Once a day until it has them. Empty: no catch-up.
2. **Citations stand in for impact.** Of each two months, the 40 most cited of PubMed's 200 first are offered, by NIH's
   iCite, with WHO's and ICMR's guidelines and the FDA's approvals. The careful model picks, best first, spread over the
   specialty, and never one another specialty took.
3. **Picks are kept, then written.** A find is `planned` until it is a draft, so a deploy loses only the ones being written.
   When PubMed or the model is down it waits and tries again, so weaker papers never take the places. Three specialties are written for at once, on a clock of its own: the morning's run never waits for it.
4. **The same writing, the same checks, the same sign-off.** Nothing reaches a doctor without Benson.
5. **Old news does not hold up new.** Drafts from a catch-up do not count towards the six that stop the morning's run.

## Consequences

- About $1 to $2.50 an update, once. A new specialty costs $10 to $25 to start.
- Seven full specialties need about 59 sign-offs.
- The list a doctor sees holds 90 days from the sign-off (ADR-0038 §2): in late March 2027 these leave it, unless that changes.

## Alternatives considered

- **Reading further back every morning.** Mixes old with new each day, and still two a day.
- **A script run by hand.** Needs the live database and the model's key outside the server.
- **The model's own memory of the year.** It does not know the newest papers, and would guess.
