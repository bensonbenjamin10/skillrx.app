# Drafting a topic note (the brief)

The brief for whoever drafts a topic, a model through the AI port or an editor by hand (canon 04 step 2). It is
versioned with the contract: a change to `packages/contracts` content schemas and the change to this brief land in
one PR (ADR-0008 §11). The format itself is `docs/domains/content.md` ("The import format"); media is
`content-media.md`. Product rules come from canon 07 and the Medico PG notes SOP (Drive, 20 Oct 2026), whose owner's
rules are restated here so this file is enough.

## What a note is

A doctor never reads book pages. They read a note we build from the book: high-yield, in our own words, made to be
retained, with Medico's questions inside the reading. One JSON document per topic version, `schemaVersion: 2`.

## Owner's rules (Benson)

- Give the correct fact plainly. Never mention a lecturer, a transcript or "the textbook says"; the trust line names
  the book and guidelines.
- No note grows for its own sake. Cut what does not earn its place; never cut what the exam or the ward needs.
- Real images first; redraw wrong diagrams as Decode-style schematics; remove decorative pictures (`content-media.md`).
- No cutting intelligence or picture coverage for cost.
- Clinical units: mg/dL with other units in brackets; where Indian practice differs, say so in an India block and name
  its source (NTEP, ICMR, national guidelines); where a guideline changed, say old vs new.

## Steps

1. **Read the source pages** for the topic (the chapter's pages in `book.json`; licensed books only, D-13) and the
   guidelines named in `source.guidelines`.
2. **Sections.** Level-1 headings, each with `minutes`, no numbers in the text (the reader numbers them), shown to every
   segment. A section teaches one thing.
3. **Blocks in each section,** in reading order: `text` for a concept, `table` where rows compare, `algorithm` for a
   decision, `pearl`, `trap` ("where people go wrong"), `india`, `mnemonic`, `case`, `summary` at the end.
4. **Media plan** for every section (`content-media.md`): would a picture, a labelled picture or a video range teach
   this better than prose? Write the block, or a `media-slot` with a brief. Say "none" in your notes when prose is
   best, in the topic's media plan file `<slug>.media.md` (`content-media.md` §1); the reviewer checks it.
4a. **Active lesson** (ADR-0012), rarely: only where *doing* it teaches better than reading it (criteria you apply, a
   decision you make, a sequence you must get right). Reading stays the core. Write an `active-lesson` block at the end
   of the section it serves, never first in a note and never inside one argument: a `reason` (why a lesson and not
   text; read by the review), an `intro` line, an optional `case`, a few steps of the four kinds (`sort`, `pick`,
   `order`, `reveal`; each with a `prompt`, a `why`, optionally a `hint` and an `adds` line that unfolds the case;
   every wrong pick and misplaced finding says why), and a `fallback` that teaches the same point in words. It never
   adds a quiz on top of the section's questions and cards.
4b. **Amounts follow the tuning,** `content/tuning.json`: lessons per topic, steps and minutes per lesson, questions
   and cards per section. `pnpm content:validate` lists a topic outside it as advice; weigh it, and say in your notes
   why when you keep it. The numbers are tuned as we make content, never fixed in code.
5. **Questions:** in the note (the number per section follows the tuning), each one or two blocks after the block that teaches it (never directly under it),
   with all five explanation tabs: why each wrong pick felt right, why right, 1–5 memory cues, a line on every option,
   references. "Still confused?" decks (2–8 cards) for the hardest concepts. Up to 3 warm-up questions, each asked
   again in the note after the last block it teaches (rule L9).
6. **Cards:** pearls and mnemonics become cards; add cards for what learners miss. A card from one row or label names
   it in `sourcePart`.
7. **Depths:** `segments` on blocks that only some depths need (never on a level-1 heading); `topic.segments` with
   minutes per depth.
8. **Ids:** every block and every part (table rows, list items, summary points, case steps, labels, chapters,
   algorithm nodes) gets a stable id; new ones get meaningful ids (`b-duke`, `r-major-blood-cultures`). **Revising a
   topic keeps every id it has**, including positional part ids like `r1` (the five pilots have them; do not rename
   them). A removed block id must be accepted at sign-off. A changed question answer needs a new question id.
9. **Links:** `concept` to a curriculum concept sparingly; `go` to a place in this note ("see the Duke table");
   `play` to a chapter or range of a video block in this note. One link per span.
9a. **Other names** (`topic.aliases`, optional): what a doctor would type to find this note that its title and the
   printed chapter name do not already hold: the abbreviation everyone uses ("AKI", "DKA", "FUO"), an eponym, an old
   name still in use. A handful at most; never a keyword list, never the title again. The reviewing doctor signs them
   off with the note (`docs/domains/content.md`, rule 10).
   How to add concepts (R1-270): if the note is the best place that teaches a term other notes use, declare it in
   `concepts` (one home across all books; radiation oncology slugs start `ro-`; the definition says what the thing is
   first, then the fact to remember, all from the named block, in 200 characters). Link the first plain mention of
   another note's concept, at most 2 in a paragraph and about 8 a note, only where the card fits the sentence.
   Slugs already taken: `grep -rhoE '"slug": "[a-z0-9-]+"' content --include=*.json | sort -u`.
10. **Validate:** `pnpm content:validate` must pass. It lists open media slots; they are allowed in a draft and
    refused at sign-off.

## Then: review, cross-check, sign-off (the Medico notes SOP, Part A)

1. **Review every note**, never a sample, by a stronger model than the drafter (canon 04 step 3), with the media plan.
   It fixes critical and major errors and clear minor ones, and sends a note back once with the reason only for a real
   error. Work in groups of about five notes so the reviewer holds a chapter's context.
2. **Look at every picture** on the topic's contact sheet (`content-media.md` §2, `pnpm content:sheet`).
3. **Consistency pass** over the chapter once its topics are reviewed: one fact is said one way (a dose, a cut-off, a
   criterion), no topic contradicts another, nothing is taught twice where a `concept` link would do, terms and units
   match.
4. **Question-bank cross-check:** for each topic, read Medico's question bank on the topic (the Medico admin connector,
   `find_questions`, read-only) and compare every fact the bank tests with the note. List each disagreement with both
   sides and a source for the signing doctor. Never copy a key into a note to settle it: bank keys can be wrong too
   (the Medico figure job found 101 key and explanation problems). Never write to Medico from this work.
5. **Import the draft** through the admin connector (`validate_topic`, then `import_topic_draft`). The doctor reviews and
   signs off the words and media together by the content hash (step 5) and publishes it himself.
6. **Readback** after he publishes: `get_topic_live` shows the version and hash he reviewed. A mismatch is reported,
   never fixed in place.
