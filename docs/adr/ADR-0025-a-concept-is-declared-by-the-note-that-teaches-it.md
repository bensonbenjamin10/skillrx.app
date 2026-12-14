# ADR-0025 — A concept is declared by the note that teaches it

- **Status:** Accepted (server thread, 14 Dec 2026, under Benson's standing approval to build what was planned and merge it after a separate review, D-42; the boards it serves are D-50). Benson may overturn it: nothing is in live notes until the content thread adds declarations.
- **Date:** 2026-12-14
- **Deciders:** server thread, after a separate review of its plan (`design/reviews/concept-links/server-plan-review.md`)

## Context

Canon 07 promises concept links: key concepts in a note are linked, a tap opens a peek card (a one-line definition,
where it is taught, her record, Save as card, Open in note), and every note lists its backlinks. The links are "built by
the content pipeline from the curriculum map and checked in review; never generated live". The boards are approved
(D-50). Until now a span could carry `concept: <slug>`, but nothing defined a concept: no definition, no home, no
record.

A definition is clinical text shown to doctors. Canon 06 has a named doctor sign off every word a learner reads.

## Decision

1. **A concept is declared in its home note's document**, in an optional top-level list
   `concepts: [{ slug, name, definition, block }]`. The doctor who signs the note off signs its definitions with it, by
   the same hash. `block` is where it is taught ("Open in note" lands there), shown at every depth.
2. **A concept has one live home.** `content.concept_homes` is keyed by slug. Sign-off refuses a note that declares a
   concept another live note teaches; the key refuses it again inside the publish transaction, so two sign-offs at once
   cannot both win.
3. **What learners read follows the live versions only.** The concept rows (homes, links, the questions that name a
   concept) are written from the signed document inside the publish transaction, replaced at the next sign-off and
   deleted at withdrawal, as the search index is (ADR-0014). A concept whose home is withdrawn, or not yet live, reads
   as plain text everywhere; Save is refused for it.
4. **A doctor's record on a concept is read from her answers**, not from a model of mastery: a question names the
   concepts it tests (`Question.concepts`), and her standing counts the questions of live notes naming it by her latest
   counted answer.
5. **Links are sparse and sit in the reading.** A `concept` span is allowed only inside blocks, at most two in one part
   and a concept once per section as one doctor reads it.

## Consequences

- No new import flow, sign-off flow or file: a concept rides the note's versions, review and withdrawal.
- A concept moves home only by two sign-offs: the old home gives it up, then the new one declares it. The admin sees
  which live notes link a concept a draft gives up before signing it off.
- The note read stays the same for every doctor; what is hers (record, cards, her book, the meter) comes with her topic
  state.
- Older learner builds underline a `concept` span in teal. Spans go into live notes only once the build that draws
  links is the one doctors run; declarations and `Question.concepts` change nothing on screen.

## Alternatives considered

- **A reviewed concepts file per specialty**, imported on its own. Rejected: a second sign-off path for clinical text,
  and a definition could drift from the note that teaches it.
- **Concept rows written at import** and read through the live version. Rejected by the review: rows of a replaced
  draft go stale, and "one live home" cannot be held by a key.
- **A withdrawn home keeps showing its last definition with no Open in note** (board LinkStates). Not built: a note is
  withdrawn because something in it is wrong. Plain text is built; the board's sheet is with Benson as a reading.
