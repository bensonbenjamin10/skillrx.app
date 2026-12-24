# 07 — Learning model: notes built from books, quizzes built into reading

Decided by Benson on 10 Dec 2026. Textbooks are the **source**, not the reading. A doctor never reads book pages;
they learn from **notes we build out of the books**, the same way Medico builds notes out of classes: high-yield,
well placed, made to be retained. Medico's question experience is built into the reading itself.

## The nine parts

1. **Typed blocks.** Every topic is a note made of typed blocks: concept, table, algorithm, image, pearl, trap,
   case, mnemonic. Each block links to its source page in the book. Everything below runs on blocks.
2. **Questions inside the note.** Every two or three blocks, a one-tap question with Medico's tabbed explanation
   (why your pick felt right, why right, memory cues, all options, references; peer % per option). A wrong pick
   links back to the exact block that teaches it.
3. **Traps in the note.** Distractor analysis ("why X felt right") is written into the note as *Where people go
   wrong* blocks.
4. **Warm-up, gently.** An optional "Warm up · 3 questions · 1 min" strip at the top of a topic. It never blocks,
   hides, folds or reorders anything. Results appear only as quiet margin marks (teal tick: you knew this; amber
   dot: you missed this). A missed warm-up question returns as the in-note question after the block that teaches
   it. The time estimate becomes personal. After the first visit, daily recall (7) replaces the warm-up.
5. **"Still confused?"** After two misses on one concept, Rx offers Medico's 8-card lesson, then returns the reader
   to the same place.
6. **Case mode.** The note walked as a patient: decide the next test or treatment at each step; a wrong choice
   shows why under it.
7. **Cards without effort.** Pearls, mnemonics and missed blocks become cards automatically; each day starts with
   a 2-minute recall of yesterday's blocks.
8. **One note, four depths.** The segment changes the lens: MBBS core; PG high-yield and past-paper patterns;
   Resident algorithms and guidelines; Practice a one-page bedside summary.
9. **Mastery per block.** The path, Today and the mock plan run on block mastery, not chapter completion.

## Release 1

Parts 1, 2, 3, 4 and 7 are in the spine. Parts 5, 6, 8 and 9 come once the spine is walkable, and each names
the spine step it hangs off.

## Agreed after the independent design review (10 Dec 2026)

Rules every screen and service follows:

- **Questions test retention, not recognition.** An in-note question sits one or two blocks after the block that
  teaches it, never directly under it.
- **Sure / Guess before the reveal.** Every tapped answer records confidence. Confidently wrong answers go to cards
  first and weigh most in block mastery. Sure / Guess is asked on a tap, not by voice: a check answered aloud in
  Listen (after Rx repeats the option back and the doctor confirms it) is stored as **not asked** (`unasked`), counts
  like a tap, and when wrong is a plain miss, never a confident one (ADR-0028, R1-25 P5).
- **One study day.** The day turns at 4 am in the doctor's own zone, the same hour for the plan, Today, the streak,
  the free daily meter, recall and reminders, so a sitting around dawn or past midnight is never split over two days
  (Benson, 13 Dec 2026, D-56; `DAY_START_HOUR` in `packages/contracts`).
- **A question is answered in place** (ADR-0035 §7): the verdict and why the answer is right show under the options. The
  rest of the explanation opens from there, in the margin beside the question where the window has one, else as a bottom sheet. Tabs: why your pick felt right, why right, memory cue, all options, references. Every question's
  explanation has **Report an error**, and Contents has it for the place she is reading (R1-270).
- **Peer % is by cohort** ("residents in your year"), shown only above a privacy threshold (30 first
  answers; with too few in her year, all doctors; R1-270), never a leaderboard.
- **Trust signals on every note:** source book and chapter, guideline sources (e.g. ICMR, NTEP), named clinical
  reviewer, last-reviewed date.
- **The meter stays out of the way.** It is neutral (never amber: amber means traps and misses), appears in the
  reader only in the last 5 minutes, and a limit always ends at a block boundary, never mid-sentence.
- **Labels follow the segment.** Exam styles and question labels come from the doctor's segment and goal.
- **Today is one ordered session:** recall, then the topic, then questions, with one Start button and an exam
  countdown. While recall is due, a quiet link under Start lets the doctor skip to the note; the cards stay due and
  wait on Today. Planned minutes always equal the daily time chosen in onboarding, unless the doctor set that day
  themselves (a shorter or longer day, or a day off: "Your weeks", ADR-0018).

## Agreed ideas to build toward (foundations now, features later)

| Idea | Status | Foundation to lay now |
| --- | --- | --- |
| **Recall on WhatsApp**: three tappable recall questions each morning, answers sync to the app | Agreed | Recall is a server-side session any channel can deliver; messaging port supports interactive WhatsApp messages; answers carry a channel field |
| **"India vs the textbook" blocks**: where Indian practice differs (TB, NTEP regimens, drug cost, ICMR) | Agreed | A block type in the content schema and pipeline from day one |
| **Explain it back**: one-line summary, typed or spoken, graded by Rx | Agreed | Free-text answer type in the learning context; grading through the AI port |
| **Earn minutes by recalling** | **Not agreed as proposed; needs iteration with Benson** | Only the shape: the meter is configured as data with a credit ledger, so any future rule that adjusts allowance is a config change, not a rewrite. Do not build or design the feature. |

## Concept links and AI features (agreed direction, 10 Dec 2026)

- **Concept links.** Key concepts in a note are linked through a concept graph built by the content pipeline from
  the curriculum map and checked in review; never generated live. Tap → peek card (one-line definition, the
  learner's mastery, "appears in N notes", save as card, open its note); opening a note keeps a return point.
  Every note lists its backlinks. Concepts the learner is weak on get a stronger underline. Links are sparse:
  a paragraph links only what is worth a detour.
- **Ask about this.** On any selection: explain simpler, compare with…, give me a case, why exams ask this.
  Answers are grounded only in SkillRx notes and the licensed books, cite block and page, and say so when they
  cannot answer. Through the AI port; every answer can be reported.
- **Explanations that remember you.** The explanation adds a line from the learner's own history (repeat
  confusions, confident misses) and links to a comparison.
- **Listen mode.** A note read aloud with spoken quick checks; answers count the same as taps (recorded with source
  `voice`, confidence not asked). Listening stops and resumes at a sentence ("Resume listening from <section>"), and
  listening to the end of a note counts as reading it for Finish topic.
- **Written "Rx", spoken "Rex".** The companion is written "Rx" everywhere in the product. Wherever audio says its
  name (Listen, talking with Rx, a video), it is spoken "Rex", never spelled out as two letters (Benson, 13 Dec 2026).
- **Later, foundations now:** night-before sheet (one page from the learner's misses before a mock or exam);
  case with Rx (Rx plays the patient, the learner takes the history and is graded); "on call today" 10-minute
  Today that keeps the streak.

## Pen, saved blocks and search (agreed direction, 10 Dec 2026)

- **Pen.** On a tablet a stylus writes and a finger scrolls; on a phone a pen mode lets one finger draw and two
  scroll. Tools: pen (3 colours), highlighter, eraser, lasso, undo. Ink is anchored to a **block** (block id,
  content version, coordinates relative to the block), never to a page position, so it survives text size,
  theme and device changes. When an editor revises a block, its ink stays and is flagged "written on an earlier
  version". Web shows ink read-only and allows highlights and typed lines. Ink is private and synced.
- **Lasso → action.** A lassoed handwriting can be asked of Rx, made into a card, turned into typed text or
  deleted. Handwriting is recognised so it is searchable; nothing goes to Rx unless the learner asks.
- **My marks.** Each note lists the learner's marks (questions to self, circles, highlights). When a question to
  self is answered later in the note, Rx points to that block.
- **Saved, with labels (as Medico LRN-052/054).** Any block or question can be saved with one of up to four
  learner-named colour labels and an optional line. Saved lists by label, with smart filters (blocks, questions,
  my ink, got wrong) and "Practise the saved questions". Rx can turn a label into a night-before sheet.
- **Search (as Medico SRCH-001/002, CAT-034).** One search screen; scopes All · Notes · Concepts · Questions ·
  Saved and my marks. A quick keyword pass while typing, then a hybrid keyword + meaning pass after a pause or on
  submit, never per keystroke. Results open at the exact block. A short Rx answer sits on top, built only from
  the retrieved blocks, with citations to block and page; it says so when the notes do not answer. On tablet and
  web, results sit beside a preview. Retrieval is scoped to what the learner may access before ranking.
