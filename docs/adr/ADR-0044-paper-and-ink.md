# ADR-0044 — Paper and ink: teal is for what she taps

- **Status:** Accepted (Benson, 25 Dec 2026, 10:09 pm IST: "A. Paper and ink", chosen beside "Night ink" and
  "Highlighter" on the real screens at phone, tablet and web)
- **Date:** 2026-12-25
- **Deciders:** Benson (product owner); claude (architecture)
- **Amends:** ADR-0042 (the scene's colours and the native splash's; nothing else in it changes)
- **Related:** canon 05 rule 9, LEDGER R1-297

## Context

The opening and Me were built over a teal sky, with a teal plan card, a teal week and a teal badge. Benson, on seeing
them: "too much green, or teal". Beside Me, Today's ink card looked like another app.

## Decision

1. **Teal says "tap here" or "this is chosen":** buttons, links, the open tab, a chosen answer, a field in use. The Rx
   mark stays teal (canon 05 rule 9), and so do the small drawings on the scene's pages.
2. **The notes lie on warm paper** in the opening, sign-in, the code, the lists, Change my goal, the first win and the
   head of Me. It still lightens, from paper to lamplight, as her plan takes shape. Words over it are ink.
3. **What stands out is ink:** the plan card and the week on Me, tonight's note, the step bars, the ticks on Today.
4. **Highlighter yellow is the small light on ink:** the finish on the road, the name of Today's session and the step
   she is on. Amber still means late, and only that.
5. The status bar is dark over the paper, as everywhere but the reader at night.

## Consequences

- The native splash is paper too, from the next store build. Until then an installed build shows teal for a moment.
- Colours come from `packages/tokens` (`openNotes`, `color.sessionMark`); its test holds the words on paper to AA.

## Alternatives considered

- **Night ink** (a navy sky) and **Highlighter** (a yellow one), shown beside this.
- **An ink Rx mark**, as the chosen picture drew it: canon 05 keeps one mark everywhere, on the app icon and the website.
