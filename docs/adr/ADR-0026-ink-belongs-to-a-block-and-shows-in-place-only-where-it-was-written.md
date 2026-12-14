# ADR-0026 — Ink belongs to a block and shows in place only where it was written

- **Status:** Accepted (server thread, 14 Dec 2026, under Benson's standing approval to build what was planned and merge it after a separate review, D-42; the boards it serves are D-50: PenTablet, PenPhone, PenStates, PenMarks). Benson may overturn it before the pen app ships.
- **Date:** 2026-12-14
- **Deciders:** server thread, after two separate reviews of its plan (`design/reviews/pen/server-plan-review.md`, `server-plan-v2-recheck.md`) and the main build's answers

## Context

The pen (R1-24) lets a doctor write on a note on her tablet or phone. A note is not a page: it reflows with the column
width, the text size and the platform's line metrics, and a note is republished when its words are corrected. Ink
drawn over words on one device would sit over other words on another, or after a correction, and a doctor who reads
her own note wrong is worse off than one who has no ink. ADR-0009 makes every learner action agent-callable; ink is
the doctor's alone.

## Decision

1. **Marks on words are highlights, not ink.** A highlighter stroke, or a pen underline or circle that the app matches
   to whole words, is kept as a highlight with a style and a colour (R1-24a) and moves with its words everywhere.
2. **Free ink belongs to one block** (the block under its first point, else the nearest), with its points measured
   from the block's top left: in tenths of a px for every block but pictures, in shares of the picture's frame for a
   picture (`box`), so ink on a picture scales with it.
3. **`px` ink shows in place only at the frame it was written in**: the same column width, text scale, platform and
   reader layout version. Elsewhere (another device size, the web) it is a card beside its section ("Written on your
   tablet · Open as written").
4. **A block's ink print** (`b1:`, content's projection of only what the reader draws, allow-listed and pinned) is kept
   with each stroke. When the live block's print differs, the stroke is shown dimmed beside the block with "Keep here"
   and "Delete", never over the changed words; the server never serves an older version's text. A change to the
   projection is a new scheme (`b2:`) read beside `b1:`.
5. **Every gesture is a change with the app's id and a step**; what shows never depends on the order changes arrive
   in (offline queues, two devices), and Undo and Redo send the same change again with the next step.
6. **Rx never writes ink**: `reader.ink` is dispatched with origin doctor only (`rxMay: false`, when the pen app's
   action lands). Rx's marks are the anchored ring, underline and arrow of ADR-0009, kept as highlights.

## Consequences

- Ink written on a phone shows as a card on the tablet; that is the honest answer, and the design boards show it.
- Old ink survives corrections without lying about where it was; the doctor decides per stroke.
- The server stores points as bytes (about two bytes a point) and keeps every change's record while the account lives
  (an Undo can arrive late); erased strokes lose their bytes after 30 days.

## Alternatives considered

- **Ink in page coordinates** (as a PDF): breaks at every reflow, which every size and text setting causes.
- **Re-anchoring ink to words after a correction**: guesses; a wrong guess is a mark over the wrong words.
- **Ink as an image per block**: no Undo per stroke, no erase, heavy, and it cannot move to a card.
