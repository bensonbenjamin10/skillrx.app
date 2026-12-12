# ADR-0012 — An active lesson is our own steps inside the note, drawn by our app

- **Status:** Accepted (Benson, 12 Dec 2026, 21:12 IST, D-40). Supersedes ADR-0008 §6, and every part of ADR-0008
  that described lessons as Alpha packages: the active-lesson row of the §1 table, the lesson parts of §3, §4, §5 and
  §12, and the `ActiveLessonBlock` in its draft schemas.
- **Date:** 2026-12-12
- **Deciders:** Benson (product owner); claude (architecture)
- **Related:** ADR-0003 (content packs are data), ADR-0008 (typed blocks with media), ADR-0009 (every learner action is
  agent-callable), canon 04 (content pipeline), canon 05 (design gate)

## Context

ADR-0008 §6 read "active lessons from Alpha" as *import Alpha's signed lesson packages*. R1-32 part A (PR 43) built
that: a copy of Alpha's package and bridge schemas, Ed25519 signature checks, an import from an allowed https host, a run
token and a sandboxed file route, dormant behind three `ACTIVE_LESSON_*` settings. No doctor ever saw it, and no
infective endocarditis lesson exists in Alpha.

Benson (12 Dec 2026): Alpha was only an example of what an active lesson is. SkillRx needs **its own lesson system,
simpler, better and more scalable than Alpha's**, built inside SkillRx, with nothing brought in from Alpha's repo or
format.

An imported web package also works against the rest of our canon: it runs in a WebView we cannot see into, so Rx cannot
point at a step (ADR-0009), recall cannot turn a step into a card, it does not run offline, and every lesson depends on a
second product's engine, signing keys and release train.

## Decision

### 1. A lesson is a block of typed steps, written in the note

The `active-lesson` block (schema version 2) holds the whole lesson as data, like every other block:

- `title`, `minutes`, `reason` (one line: why this is a lesson and not text; read by the review, never shown), an
  optional `case` (a short opening scenario, rich text) and an `intro` line shown under the title on the card at rest.
- `steps`: a few steps (the count is a tuning setting, §1a), each with a stable id (an addressable part, ADR-0008 §2), a `prompt`, an optional `hint`, and a
  `why` that explains the answer. Step kinds, kept few on purpose:
  - `sort` — put 2–8 findings into 2–4 named boxes (e.g. major vs minor Duke criteria).
  - `pick` — choose one answer from 2–5 options, exactly one right, each wrong option with its own `why`.
  (In `sort`, every finding carries its own `why`, said when it lands in the wrong box.)
  - `order` — put 3–7 items in the right order (e.g. steps of management).
  - `reveal` — think, then tap to reveal the answer, and say whether you had it.
- A step may `add` a line to the case as the lesson goes on, so a case can unfold (new result, new finding).
- `fallback`: the same teaching in words. "Read as text" shows it at any time, and it is all a device sees if it cannot
  draw a step kind it does not know yet.

There is no package, signature, sandbox, run link or media-library entry: the lesson is published, versioned, hashed and
withdrawn with its note, through the sign-off we already have.

### 1a. Reading stays the core; how much is a tuning setting, not a rule

Benson (12 Dec 2026): never lose the core reading experience to a series of questions and lessons, and too much is as
bad as too little. The amounts are therefore **tunable authoring settings**, not fixed here: one checked-in file the
validator and the drafting brief read (lessons per topic, steps per lesson, minutes per lesson, and the questions and
cards per section), set and adjusted when we sit down to make content. The code never hardcodes them. The only fixed
rules are the ones that protect reading at any setting:

- A lesson is always optional: the note reads whole without it, and "Read as text" gives the same point in words.
- It sits at the end of the section it serves, never inside one argument, never first in a note.
- Each lesson states why it is a lesson and not text (`reason`), and the review rejects one that only repeats the text.

The validator enforces the placement: a lesson cannot directly follow a heading, and only its questions may sit between
it and the next section, the summary or the end.

### 2. Our app draws the steps, natively

`apps/learner` draws each step kind with our own primitives on phone, tablet and web, inside the approved running-lesson
card (ReaderBar, one header with step progress, a plain ✕ that stops). Because the lesson is in the note document, it
runs offline exactly as the note reads offline. Each step kind's screens are designed and approved before code (canon
05): sort, pick, order, reveal, the unfolding case, hint, wrong answer, right answer, and done.

### 3. Results are learning records, kept by the server

The server records each doctor's lesson run in `learning`: the step reached (so Resume works on any device) and, per
step, how it went: first try, after the hint, or shown. These are learning records for the doctor and for recall, never
marks or mastery. The answers travel with the note and the app reports how each step went, so an outcome is the
doctor's own account, not a verified score; nothing grades or ranks on it. A run counts as reading its note on the free meter, with no extra charge (D-39). Offline results queue
and sync like other reading progress.

### 4. Rx and recall can use every step

Every step is addressable, so ADR-0009's actions cover lessons: start, go to a step, point at a box, an option or an
item, show the hint, show the answer, and stop. Rx explains with the step's own `why` and the note around it. Any `pick`,
`sort` or `order` step can become a recall card.

### 5. The builder is our content pipeline

Lessons are made the way notes are made: the notes pipeline drafts them alongside the note (`docs/agents/content-drafting.md`
gains a lessons section), the validator checks them (unique ids, every box used, exactly one right option, orders of the
right length, a `why` on every step, a fallback that teaches the same point), the clinical review reads them, and the
admin connector imports and checks them with the note. A visual lesson editor comes with the admin console
(admin.skillrx.app), after the learner side, as already ordered (D-30).

### 6. The Alpha import is removed

PR 43's Alpha code is deleted: `packages/contracts/src/active/` and its fixture, `media-lesson.ts`, the lesson import and
run routes, the sandboxed `/v1/active/r/*` route, the lesson service, fetch, keys and token files, the connector's
`import_active_lesson`, the `ACTIVE_LESSON_*` settings, and the active-lesson branch of the media library. A new
migration drops the `media_lesson_ck` check (no lesson rows exist). The three settings are removed from staging.

The block's shape changes in place without a new schema version. That is an exception to ADR-0008's versioning, taken
once: no learner build that knows the old shape has shipped (no native release exists, and the web app redeploys with
main), and no note with a lesson has been published. From here on, a change to a lesson's shape that an older reader
cannot parse needs a version bump; a new step kind does not, because a reader that does not know it keeps the lesson
with no steps and offers "Read as text".

## Consequences

- One system: a lesson is reviewed, published and withdrawn with its note, and nothing outside SkillRx can change it.
- Lessons run offline, Rx can teach through them, and their steps feed recall.
- The step kinds are deliberately limited. A new kind is a contracts change, a set of approved boards and a reader view;
  until a reader knows it, that device shows the fallback text. That trade is accepted: four kinds cover the teaching
  moments we have planned (criteria, choices, sequences, recall-by-reveal).
- The work of PR 43 is discarded, except what is generic: the media library, `RemoteFiles` fetch hygiene and the
  `ObjectStoragePort` stay.

## Alternatives considered

- **Keep the Alpha import switched off for later partner lessons.** Rejected by Benson: two lesson systems, and code that
  nobody uses rots.
- **Our own HTML/JS lesson engine in a WebView.** Rejected: the same blind box for Rx and recall, store-review risk, and
  every lesson becomes code to review instead of data to check.
- **A visual editor first.** Deferred: the pipeline already drafts and checks notes, and the admin console comes after
  the learner side (D-30).
