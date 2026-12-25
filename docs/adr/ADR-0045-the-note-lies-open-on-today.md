# ADR-0045 — The note lies open on Today

- **Status:** Accepted (Benson, 25 Dec 2026, 11:01 pm IST: "Build it", on the drawing "A livelier Today")
- **Date:** 2026-12-25
- **Deciders:** Benson (product owner); claude (architecture)
- **Amends:** ADR-0036 §2 (the week's folded row) and D-52 (recall led Today's card, with a link past it)
- **Related:** ADR-0042, ADR-0044, LEDGER R1-298, drawing https://claude.ai/artifact/6rRucCU83Bo6XJL6WzLoij (private
  until Benson sets its sharing)

## Context

The opening, sign-in and Me became notes on warm paper. Today, the screen a doctor sees every day, was still a stack of
cards that named a note without showing it.

## Decision

1. **Today's note lies open** on the paper with its first words, the note's own bold runs marked in highlighter as it
   arrives, and its neighbours fanned behind. The words come from the published note; nothing is written for Today.
2. **The ink card overlaps the page's foot** on a phone and an upright tablet, and stands beside the pages on a tablet
   on its side and the web.
3. **The note leads.** "Read today's note" (or "Carry on reading", with the minutes left and her place) is the main
   button; the cards due are the outlined one. With no free reading left the cards lead alone.
4. **The week is seven small pages.** A read day carries a tick; a tap lists that day's notes. This replaces the folded
   row "the rest of the week".
5. **Two movements join Today and the reader:** the page grows into the note, and a finished note shrinks into today's
   place in the week. Neither runs with reduced motion. A tap
   reaches Today as soon as the page flies; it waits over Today at most a second for the new day, and goes sooner when
   it learns the note has no place in the week (outside her plan, the day turned, the load failed).
6. **Only the FUO note has a drawing** (its fever chart, already drawn in the opening). Others show their next section's
   name. A drawing for more notes is content work and needs its own decision.

## Consequences

- `GET /v1/today` carries `page` and `thisWeek.done`, both optional, so installed apps and older servers still work.
- A failure reading the page never fails Today.
- Sizes come from the layout seam (`todayLayoutFor`).
