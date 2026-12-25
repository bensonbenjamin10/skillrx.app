# learning

Owns the `learning` Postgres schema: where each doctor is in each topic's note, and every answer they give to its
questions, in the warm-up or in the note. Spine steps 8 and 11 (the taster and reading a topic). From R1-07 it also
owns cards and daily recall (server side), and later block mastery (canon 07 part 9).

## Tables

| Table | Columns | Notes |
| --- | --- | --- |
| `learning.positions` | `doctor_id`, `topic_slug` (pk together), `block_id`, `topic_version`, `at`, `furthest_block_id`, `furthest_at`, `updated_at` | One row per doctor and topic. `at` is when a device saw that block on its reading line, in server time. `furthest_block_id` is the furthest block reached and `furthest_at` its clock (below); both null on rows saved before 0012, where the saved block stands in. |
| `learning.completions` | `doctor_id`, `topic_slug` (pk together), `topic_version`, `reading_seconds` (0–14400), `completed_at` | A finished topic. The first finish wins (`on conflict do nothing`): a retry or a second device keeps the first row. |
| `learning.cards` | `id`, `doctor_id`, `topic_slug`, `topic_version`, `source_kind` (`block` · `card` · `question` · `concept`: one per doctor and concept, by the partial unique key `cards_concept_uq`, migration 0049), `source_id`, `priority` (0–3), `front`, `back` (jsonb rich text, pinned as made), `block_type` (a note's card: the type of its source block when made, for a written card whatever block it was written from, so a card shown from its stored faces keeps its kind; null on a question card and on cards made before R1-104), `picked` (A–E), `sure`, `correct_option` (A–E), `option_keys`, `picked_text` (a question card's pinned key and pick text), `step` (0–4), `due_on` (date), `reviews`, `last_rating`, `suspended_at` (the owner set it aside), `retired_at` (a corrected key made the pick right), `created_at`, `updated_at` | A recall card (R1-07; pinning, suspend and retire: migration 0015). Unique per (doctor, topic, source kind, source id). |
| `learning.recall_sessions` | `id`, `doctor_id`, `local_date`, `queue` (jsonb card ids), `created_at` | One per (doctor, reading day). |
| `learning.recall_answers` | `id` (made by the client), `doctor_id`, `session_id`, `card_id`, `rating` (`forgot` · `hard` · `gotIt`), `channel` (`app` · `whatsapp`), `due_on`, `again`, `rated_on` (the doctor's reading day it was given on), `answered_at` | Every rating, with the schedule it produced. |
| `learning.card_reports` | `id`, `doctor_id`, `card_id`, `topic_slug`, `topic_version` (the topic's LIVE version when reported; the card's own creation version is on the card), `shown` (`live`: the live note's faces; `pinned`: the faces pinned when the card was made), `source_kind`, `source_id` (from the card), `reason` (≤ 500, optional), `created_at` | A doctor's report of a card (R1-07 revision 2). Unique per (doctor, card, live version): after a republish the card can be reported again; migrations 0022, 0023. The record a reviewer works from (canon 04 step 7; `GET /v1/admin/card-reports`); it changes nothing about the card. |
| `learning.note_reports` | `id` (made by the app), `doctor_id`, `topic_slug`, `topic_version` (the version she read), `kind` (`question` · `block`), `target_id`, `what` (`answer` · `fact` · `picture` · `outdated` · `other`), `words` (1–500, optional), `created_at` | "Report an error" in a note (R1-271, migration 0064). A question once per doctor and version; a block as often as the day's limit allows. Undo deletes the row. |
| `learning.lesson_runs` | `doctor_id`, `topic_slug`, `block_id` (pk together), `topic_version`, `step_ids` (jsonb: the lesson's step ids in order when saved), `step_id`, `outcomes` (jsonb: step id → `first-try` · `after-hint` · `shown`), `finished_at`, `at`, `updated_at` | A doctor's run through one active lesson (ADR-0012 §3, migration 0029): the step reached, so Resume works on any device, and how each finished step went. A learning record, never a mark: the outcomes are the doctor's own account. Last write wins by `at` (server time), as for positions; "Run again" overwrites the row. The topic state leaves out a run whose lesson is gone or whose steps a later version changed or reordered, so the lesson starts again. `finished_at` is the server's time. |
| `learning.attempts` | `id` (made by the app), `doctor_id`, `topic_slug`, `topic_version`, `question_id`, `phase` (`warmup` · `note`), `chosen` (A–E), `confidence` (`sure` · `guess` · `unasked`), `source` (`tap` · `voice`, default `tap`; R1-25 P5, migration 0057), `correct`, `correct_option` (A–E; null only on answers recorded before 0007), `counted`, `answered_at`, `created_at` | Every answer is kept. At most one `counted` row per (doctor, topic, question, phase), across versions: a partial unique index. `attempts_source_ck`: a tap is `sure` or `guess`, a spoken answer is `unasked`. |
| `learning.listen_places` | `doctor_id`, `topic_slug` (pk together), `topic_version`, `section_id`, `sentence_id`, `voice` (`standard` · `teacher`), `at`, `finished_at`, `updated_at` | Where a doctor stopped listening to a note (R1-25 P5, migration 0057): a section and a sentence of the live note's Listen script. Last write wins by `at` (server time), as for positions, except `finished_at` (the server's time), set only when the end was accepted and then kept by later saves in the same version (Listening, below); `topic_version` is the live version the ids were checked against. |
| `learning.watch_later` | `doctor_id`, `topic_slug`, `block_id` (pk together), `add_id` (made by the app, unique), `kind` (`video` · `lesson`), `media_ref` (a video's library id, a lesson's block id), `title`, `duration_sec`, `topic_version`, `source` (`listen` · `tap`), `state` (`waiting` · `watched` · `removed` · `undone`), `prior_state`, `prior_at`, `added_at`, `state_at` | A doctor's Watch later (R1-25 P6, migration 0058): the videos and active lessons of a note she means to come back to, one row per block. `kind`, `media_ref`, `title` and `duration_sec` are the live note's at the last add, kept so an item a republish dropped still reads as itself. `add_id` is the add that last put it in her list; `prior_state` / `prior_at` are what that add replaced, so its Undo puts it back. At most 200 `waiting` a doctor (`WATCH_LATER_LIMIT`). Watch later, below. |
| `learning.watch_later_spent` | `add_id` (pk), `doctor_id`, `topic_slug`, `block_id`, `at`, `undone_at` | Watch later add ids that no longer sit on the item's row (R1-25 P6, PR 197 review M1/L3; migration 0058): an add that was undone (`undone_at`; also an Undo that came before its add), one that changed nothing, and one a later add replaced. A send again of such an add never writes. Undone ids are kept; the others go after 30 days (swept under the doctor's Watch later lock). Watch later, below. |
| `learning.rx_asks` | `id` (made by the app), `doctor_id`, `day` (the doctor's reading day), `question` (1–300), `topic_slug`, `topic_title`, `topic_version`, `anchor_block`, `anchor_part`, `anchor_cell`, `anchor_from`, `anchor_to`, `parent_id`, `state` (`pending` · `answer` · `notInNote` · `failed`), `failure`, `reading` (jsonb), `reply` (jsonb: the answer or not-in-note reply as sent), `check_question_id`, `check_block`, `reported_at`, `report_reason` (≤ 500), `created_at`, `answered_at` | One row per ask to Rx (R1-21). Reserved `pending` under the doctor's lock before the model is called. Topic and anchor are null when asked from Search. A doctor's rows older than 90 days are deleted when they next ask. |
| `learning.rx_openers` | `topic_slug`, `topic_version`, `block_id`, `part` ('' for the block), `segment` ('' for none) (pk together), `suggestions` (jsonb: two questions), `created_at` | The questions Rx offers for a selected line, made once per block or part of a live version for a segment (the doctor's own, '' for none) and shared by every doctor of that segment. A note's older versions' rows are deleted when a newer version's are saved. |
| `learning.rx_demo_counts` | `day` (India date), `kind` (`visitor` · `address` · `all`), `key` (pk together), `count` (0 or more) | The website's Ask Rx demo (ADR-0021): model calls made in a day for one visitor, for one network address and in all. `key` is a keyed hash whose key is the day's own (`''` for `all`), never an id or an address. A day's rows are deleted once that day is over (hourly, by `AskDemoScheduler`). Holds no doctor: account deletion does not touch it. Migration `0042`. |
| `learning.saved_labels` | `id` (made by the app), `doctor_id`, `name` (1–24), `colour` (`purple` · `amber` · `blue` · `teal`), `created_at`, `deleted_at` | A doctor's own labels (R1-22): at most 4 in use. `deleted_at` set: deleted, kept so the delete can be undone; only the label deleted last is kept that way. Names need not differ. |
| `learning.saved_items` | `id` (made by the app), `doctor_id`, `kind` (`section` · `question`), `topic_slug`, `anchor_id`, `from_block`, `topic_title`, `title` (1–300), `line` (1–80), `label_id` → `saved_labels.id` on delete set null, `topic_version`, `created_at`, `updated_at`, `removed_at` | What a doctor saved (R1-22). Unique per (doctor, kind, topic, anchor): at most 300 a doctor. `anchor_id`: a section's level-1 heading block id (`''` for the note's opening) or a question's id. `title` and `topic_title` are the words at the last save, shown when the live note no longer has the anchor. No note text is kept. A deleted label stays on its items (they read as unlabelled) until it is removed for good. `removed_at` set: removed by the doctor and kept only so the remove can be undone (one such row a doctor at most, for a day); never listed, counted, changed or searched. |
| `learning.highlight_batches` | `id` (made by the app: one per call), `doctor_id`, `topic_slug`, `body_hash`, `outcome` (jsonb: per mark, the highlight's id and `already`, or the reason it was dropped), `created_at`, `undone_at` | One call that kept highlights (R1-51). The record makes the call safe to send twice and its Undo final. A row with `undone_at` and no body is an Undo that arrived before its call. The record of a call that was not undone goes after 30 days, at the doctor's next write; an undone one is kept. |
| `learning.highlights` | `id`, `doctor_id`, `batch_id`, `n`, `topic_slug`, `topic_version`, `block`, `part`, `cell`, `range_start`, `range_end`, `print` (`v1:<hex>`; null without a range), `origin` (`doctor` · `rx`), `ask_id` (set exactly when `rx`), `label` (1–200, only with `rx`), `created_at`; unique per doctor, note and place; unique `(batch_id, n)` | A doctor's highlight in a note (R1-51): a place, never words. `print` is content's fingerprint of the words under a range when it was made. |

`doctor_id` is identity's id and `topic_slug` is content's slug for good; neither is a foreign key (contexts never join
each other's tables). Migrations `0006`, `0007` (counting across versions, `correct_option`), `0010` (completions), `0012` (furthest reached), `0014` (cards, recall sessions and answers) `0022`, `0023` (card reports), `0032` (Rx asks and openers), `0034` (saved items and labels), `0036` (`saved_items.removed_at`) and `0039` (highlights and the calls that kept them) and `0057` (`attempts.source`, `listen_places`) and `0058` (`watch_later`, `watch_later_spent`), generated.

## Endpoints

All need a signed-in doctor (`AuthGuard`). A topic that is not live (never published, withdrawn, unknown, malformed
slug) is `NOT_FOUND` on every route, as in the reader.

| Route | Does |
| --- | --- |
| `GET /v1/learning/topics/:slug/state` | `{ slug, version, position, attempts, marks, misses, completedAt, furthestBlockId, warmupReturns, lessons, concepts?, listening, others?, reported? }`: `others` and `reported` (R1-271) are how others answered the questions she has answered, and the questions she has reported in this version; `listening` (R1-25 P5) is "Resume listening from <section>": `{ sectionId, sectionTitle, sentenceId, voice, at }` or null (Listening, below); `concepts` (R1-20b, left out when the note read lists none) is her standing on each concept of the note read, in its order: `{ slug, missed, right, carded, homeInYourBook, opensNow }` (Concept cards, below); `lessons` is the doctor's runs through this note's active lessons (`{ blockId, stepId, outcomes, finishedAt }`; a run whose lesson or steps the live version changed is left out, so it starts again); `warmupReturns` is rule L9 (below); `furthestBlockId` is the furthest block reached in the live version (null if none); the live version number; where the doctor is (null if never saved, or if the block is not in the live version); their counted answers, from any version, to the questions still in the live version; the margin marks; wrong answers per question id (all phases, counted and practice, every version). |
| `PUT /v1/learning/topics/:slug/position` `{blockId, at, sentAt}` | Saves where the doctor is. `sentAt` is the device's clock as it sends. Returns `{ position, furthestBlockId }`: the position as stored afterwards (a newer device's when this save was older) and the furthest block reached after it. A block not in the live version is `VALIDATION_FAILED` at `blockId`. |
| `PUT /v1/learning/topics/:slug/lessons/:blockId` `{stepId, outcomes, finished, at, sentAt}` | Saves a run through an active lesson, whole (200): `{ run }` as stored (a newer device's when this save was older). The block must be an active lesson of the live version and every step id its own (`VALIDATION_FAILED` at `blockId`, `stepId` or `outcomes.<id>`); a finished run has an outcome for every step. A run counts as reading its note (D-39): it is metered as a reading place at the lesson's block, with no extra charge, and refused past the meter's stop (402 `METER_LIMIT`). |
| `POST /v1/learning/topics/:slug/attempts` `{attemptId, questionId, phase, chosen, confidence, source?, answeredAt?}` | Records and grades an answer (200). Returns `{ attempt, correctOption, marks, misses, others? }` (`others`: R1-271, below): the attempt as recorded (with `correct`, `counted` and `source`), the right option it was graded against, the marks after it, and the misses on this question. `source: 'voice'` is a check answered aloud in Listen, with `confidence: 'unasked'` (Listening, below). |
| `PUT /v1/learning/topics/:slug/listen-place` `{sectionId, sentenceId, voice, at, sentAt, finished?}` | Saves where listening is (R1-25 P5; Listening, below). Returns `{ place, furthestBlockId }`: `place` `{ version, sectionId, sentenceId, voice, at, finishedAt }` as stored afterwards (a newer device's when this save was older) and the furthest block reached after it. `NOT_FOUND` when the note is not live or its Listen script is not built yet; a section, or a sentence of that section, not in the live script at the doctor's depth is `VALIDATION_FAILED` at `sentenceId`; past the meter's stop, 402 `METER_LIMIT` and nothing written. |
| `GET /v1/learning/topics/:slug/watch-later` | Her Watch later for the note (R1-25 P6; Watch later, below): `{ topic, version, items, waiting, limit: 200 }`, `items` `{ blockId, kind, title, durationSec, source, state, gone, version, addedAt, watchedAt }` waiting and watched, in the live note's order (gone ones last, oldest first). |
| `PUT /v1/learning/topics/:slug/watch-later/:blockId` `{id, source}` | Adds a video or active lesson of the live note (`id`: the app's id of this add). `{ item, added }`. A send again of the same `id` is the same call; an add that was undone (also by an Undo that came first), changed nothing or was replaced never writes again (`added: false`, the item as it is now). `VALIDATION_FAILED` at `blockId` when the block is not a video or lesson of the live version; 409 `CONFLICT` for another doctor's or block's id; 409 `WATCH_LATER_LIMIT` at 200 waiting. |
| `POST /v1/learning/topics/:slug/watch-later/:blockId/undo` `{id}` | Undo of that add: `{ undone }`, always 200, never refused by the write guard. |
| `POST /v1/learning/topics/:slug/watch-later/:blockId/watched` | Marks it watched: `{ item }`; 404 when it is not in her list. |
| `DELETE /v1/learning/topics/:slug/watch-later/:blockId` | Takes it out of her list: `{ removed: true }`, also when it was not there. |
| `GET /v1/learning/topics/:slug/summary` | Read only: `{ completedAt, summary }` (`completedAt` null until finished). What First win shows after a reload; it never finishes anything. |
| `POST /v1/learning/topics/:slug/complete` `{readingSeconds?}` | Finishes the topic (200): `{ completedAt, firstFinish, summary }`. `readingSeconds` (how long the note was open in this sitting) only makes the planner's estimates personal; the app sends it only for a sitting that began at the note's start (within its first tenth, not opened at a recall card), so the last sitting of a note read in pieces never passes for the whole note (path.md, planner rule 5). **Proof of reading:** a first finish needs the doctor's stored position on one of the blocks that end the note (content's `endBlockIds`: the last two blocks overall, and the last two at each depth), **or a listen place finished in the live version** (R1-25 P5: listening to the end counts as reading it); otherwise `409 TOPIC_NOT_READ` and nothing is recorded. The reader saves its last block, awaits it, then finishes. `firstFinish` is true only when this call recorded the finish and it is the doctor's first finished topic (the app shows First win then; a repeat is false); `summary` is `{ sections, blocksRead, checks, checksAnswered, checksRight }` from the live version (`sections`: its top-level headings, the same list the reader shows as "In this note", never a count of blocks; `blocksRead` is deprecated, kept for builds before the section count and holding the same number; the doctor's counted in-note answers to its checks), read from the server, never sent by the app. A repeat returns the first finish. |

What the doctor has kept, for their page (R1-281, ADR-0042):

| Route | Does |
| --- | --- |
| `GET /v1/learning/kept` | `{ saved, marks: { total, notes }, wrong: { total, notes } }`, each note `{ slug, title, count }`, the most first. Live notes only, so every row opens. `saved` is as the Saved list counts it. `marks`: highlights, typed notes and paragraphs with ink (one a paragraph, and one for ink in its margin), less what an eraser hid or took away. `wrong`: questions a note asks in a question block whose latest counted answer, warm-up or in the note, is wrong by the note's answer today (the margin's rule); a question the note dropped, or whose answer was corrected since, is not counted, and a practice retry does not clear one. Read only, no meter, a fixed number of queries. Tests: `domain/kept.test.ts`, `test/kept.integration.test.ts`. |

Saved and labels (R1-22; rules in "Saved and labels" below). Every route answers 200 with a body.

| Route | Does |
| --- | --- |
| `GET /v1/saved` | `{ items, labels, hidden, limits: { labels: 4, items: 300 } }`: the doctor's saved items in notes that are live, newest first by first save, and their labels in use, oldest first. `hidden`: how many more are kept in notes that are not live just now (they do not count in the limit). The app filters by label and kind, and counts. |
| `PUT /v1/saved/items/:id` `{kind, topic, block \| questionId, labelId, line}` | Saves a section (`block`: any block in it) or a question; saving it again replaces its label and line. Returns `{ item }`. |
| `PATCH /v1/saved/items/:id` `{labelId?, line?}` | Changes the label or the line (a blank line is none). Returns `{ item }`. |
| `DELETE /v1/saved/items/:id` | Removes it: `{ removed: true }`, also when it was already gone. |
| `POST /v1/saved/items/:id/restore` | Undoes the remove just made: `{ item }`, as it was. |
| `POST /v1/saved/labels` `{id, name, colour}` | A new label: `{ label }`. |
| `PATCH /v1/saved/labels/:id` `{name?, colour?}` | Renames or recolours: `{ label }`. |
| `DELETE /v1/saved/labels/:id` | Deletes the label; what was in it stays saved: `{ removed: true }`. |
| `POST /v1/saved/labels/:id/restore` | Undoes the delete just made: `{ label }`. |
| `GET /v1/learning/topics/:slug/highlights` | `{ topic, version, highlights: [{ id, anchor, origin, askId, label, version, fits, at }], limit: 300 }`: the doctor's highlights in the note, in the order made, each judged against the live version. |
| `PUT /v1/learning/highlights/batches/:batchId` `{topic, version, origin, marks: [{n, anchor, label?}]}` | Keeps 1 to 20 marks in one call (`batchId` is the app's uuid): `{ kept: [{ n, highlight, already }], dropped: [{ n, reason }] }`, always 200 for a well-formed call on a live note. 409 `CONFLICT`: the id was used for another call or by another doctor. |
| `DELETE /v1/learning/highlights/batches/:batchId` | Undo of that call: `{ removed: n }`. |
| `DELETE /v1/learning/highlights/:id` | Removes one: `{ removed: 0 \| 1 }`. |
| `POST /v1/public/ask-demo` `{question, visitor, ip?}` | The website's Ask Rx demo (no sign-in; the site's key): see "The website's demo". |

`GET …/state` also carries `completedAt` (null until finished).

`ProgressService` (exported) gives path the doctor's finished topics (with reading seconds, for the planner's pace)
and `activeDates(doctorId, tz, from, to)`: the reading days (they turn at 4 am in `tz`) with any answer, position save or finish.
`StudyActivityService` (exported, R1-211) gives engagement `lastActive(ids)`: each doctor's latest moment of study, for
its nudges ("away" days, "studied within 6 hours"). Study is a position save, a finish, a listen-place save, an active
lesson's step, an answer, or a recall card rated, so a recall-only day is never "away". Every table is read by
`doctor_id` first (`recall_answers_doctor_at_idx`, migration 0061).

`ShelfService` (exported, R1-36) gives path the doctor's standing in every note they have touched, in five queries
(`domain/shelf.ts`, pure): finished or not, how far the saved place (reading's or, when later, listening's: R1-25 P7) is through the live version (the reader's own rule, `shareAhead` over the blocks the doctor's
depth shows, ADR-0035 §6; null on the first block or with no place), its place among the note's sections, when the place was saved, and how many of the note's checks they answered and got right
first time, by the same rule as the summary (`stillApplies`: an answer counts only while its question is in the live
note with the same right option). The Library is built from it; nothing here knows what a Library is.

## Invariants

- **Account deletion.** `LearningEraser` (`platform/erasure.ts`) deletes everything learning holds by doctor id: places,
  lesson runs, answers, finished topics, cards, recall sessions with their answers, checks, angles and notes, the cards
  they reported, what they asked Rx (with Rx's answers and their reports of an answer), what they saved with its
  labels, their highlights with the calls that kept them, where they stopped listening (`listen_places`) and their Watch later (`watch_later`, `watch_later_spent`), the errors they reported in a note (`note_reports`), under learning's seven per-doctor locks (reports,
  asks, saved, highlights, ink, notes, Watch later) so that a write arriving meanwhile waits. Learning
  keeps nothing about a doctor who is gone; `rx_openers` holds no doctor (`identity.md`, "Account
  deletion").

- **The server grades.** The topic payload carries answers so the reader works offline (`content.md`), but the body of
  an attempt has no verdict (an unknown field is `VALIDATION_FAILED`): the server grades the pick against the **live,
  signed-off version's** answer key, read through content's exported `AnswerKeyService` (never content's tables).
  An unknown question is `NOT_FOUND`; a warm-up answer to a question not in the topic's warm-up, or an option the
  question does not have, is `VALIDATION_FAILED`. Attempts are recorded against the live version number; a kept
  question keeps its answer across versions (content's anchor rule), so a doctor reading a version that was just
  superseded is graded the same. Each attempt keeps the option it was graded against (`correct_option`).
- **The first answer counts; the rest are practice.** The first answer per (doctor, topic, question, phase) is
  `counted`, whatever the version; later ones are kept with `counted = false` for "Still confused?" (never for mastery), and
  move no mark. A republish therefore keeps the marks, the warm-up done and the quick checks answered. A counted
  answer applies while its question is in the live version with the answer it was graded against (content refuses a
  changed answer under a kept id; a question removed and later re-added with another answer stops applying, and the
  doctor's new answers to it are practice). Two answers sent at once end with exactly one counted.
- **One answer, one row.** `attemptId` is a uuid the app makes when the doctor answers, so a retry after a lost
  response, or an answer synced later from offline, is recorded once and gets the same result back: its own stored
  verdict and `correct_option`, even after its question has left the note. An id that comes back with a different
  answer, topic or doctor is `CONFLICT` (logged `LEARNING_ATTEMPT_ID_REUSED`), never adopted.
- **Times are on the server's clock.** A position save carries `sentAt`, the device's clock as it sends; the server
  moves `at` by that device's skew (`now − sentAt`) and never past `now`, so a tablet 20 minutes slow that saved later
  in real time still wins, and a clock that runs ahead cannot pin a position for good. `answeredAt` is the device's
  clock, brought back to `now` when ahead.
- **Position: last write wins by `at`.** One statement inserts or overwrites only when the save's `at` is newer than the
  stored one, so a slow request from an old device never moves the doctor back, and two devices cannot interleave.
- **Margin marks** (canon 07 part 4): for each counted answer that applies to the live version, the blocks the question `teaches` get
  `knew` (teal tick) when it was right, `missed` (amber dot) when wrong; when several answers touch one block, the latest
  decides (a warm-up miss put right by the in-note question becomes a tick). Marks never hide, fold or reorder anything.
- **The furthest block reached** (R1-08 review, `domain/reach.ts`). Kept per doctor and topic beside the position;
  it never moves back when the doctor scrolls up. For a doctor with a plan, or in the taster, it follows each save.
  For a metered doctor it moves forward **at most one block per 10 s of wall time since it last moved, banking at most
  a minute** (so at most six blocks in one save); the clock carries fractions forward like the meter's cursor, so
  rapid saves gain nothing. A save further on is still recorded as the place (resume works), but does not count as
  reached. Two saves racing from the same reach: the one whose clock moved further wins. `ReadingPlaceService`
  (exported, bound to the `READING_PLACES` port) tells the meter the reach, so a beat's stop is capped by it.
- **The meter's limit holds here** (R1-08, `docs/domains/billing.md`). Before a position save or a new answer is
  recorded, learning asks the `READING_GATE` port (`platform/reading.ts`, bound to billing's `ReadingAccessService` in
  `app.module.ts`, so learning never imports billing). In a metered topic the gate also charges the reading time since
  the meter's cursor, so a client that never sends beats still reaches the limit. At the limit, a save or an answer
  past the later of the block where free time ran out and the furthest block reached is refused with
  **402 `METER_LIMIT`** and nothing is written. An answer sits at the block that shows the quick check (content's
  `checkBlockIds`); a warm-up answer at the note's first block; another question at the first block it teaches. The
  taster and doctors with a plan are never refused. A replay of an answer already recorded is not asked again.
- **Practice is bounded and never weighs** (R1-04 review L10, `domain/practice.ts`). A practice answer (the question
  already has its counted answer in this phase) is refused with **429 `RATE_LIMITED`** when the doctor gave 30 or
  more practice answers in the last 10 minutes (server time, every topic; logged `LEARNING_PRACTICE_RATE_LIMITED`).
  The counted first answer is never limited. Practice feeds only "Still confused?" (misses); margin marks, the first
  win's numbers and Today read counted answers only, and block mastery (canon 07 part 9, later) must weigh counted
  answers only.
- **A missed warm-up question comes back after the block that teaches it** (canon 07 part 4, rule L9 from the R1-04
  review; `domain/warmup.ts`). The state lists, in warm-up order, each warm-up question whose counted warm-up answer
  was wrong and that has no counted answer in the note yet: `{ questionId, returnAfterBlockId, inNoteBlockId }`, where
  `returnAfterBlockId` is the last of the blocks it `teaches` in the live version's reading order and `inNoteBlockId`
  the first block after it that asks it again: a question block, or the case block holding a step for it. One
  definition (`packages/contracts/src/warmup.ts`, read here through content's answer key `warmupPlaces`) is also part of
  the import contract (`documentIssues`), so the server's import and `pnpm content:validate` refuse a document where a
  warm-up question has no such re-ask, and the return always has a place (null only for a version imported before).
  The reader does not use the list yet (no screen change in R1-07).
- **How others answered, and Report an error** (R1-271): below.
- **Not here yet:** block mastery.

## How others answered, and Report an error (R1-271)

Boards https://claude.ai/artifact/9AXHRjR52QhqJm1mMeXjjv, approved by Benson 24 Dec 2026.

| Route | Does |
| --- | --- |
| `POST /v1/learning/reports` `{id, slug, version, target: {kind, id}, what, words?}` | Records a report: `{ id, created }`. `id` is the app's: sent again it is the same report, with the later line and words. A question already reported in that version (on another device) is that report too, with the later line and words (`created: false`, the first `id`). A part no longer in the live note is `NOT_FOUND`; more than 20 in 24 hours is `RATE_LIMITED`. Free: the meter is never asked. |
| `DELETE /v1/learning/reports/:id` | Undo: `{ id }`, also when it was already gone. Only her own. |
| `GET /v1/admin/note-reports` | Admin: grouped by topic, version and target, the newest first: how many reports and doctors, the lines picked, the words. Never a doctor's id. Connector tool `list_note_reports`. |

- **Whose answers.** One per doctor and question: her earliest counted answer, in the warm-up or the note, so an answer
  given after the right one was shown never counts. A resident sees the residents of her year once 30 of them have
  answered (`OTHERS_MIN`), anyone else, or a year with fewer, sees every doctor once 30 have; below that nothing is
  shown, and nothing says so. `attempts.residency_year` is the year she was in when she answered; answers from before
  migration 0064 have none and count only among all doctors.
- **What is sent.** Whole percents that add up to 100 and the number of doctors to the nearest ten, never a count per
  option. Only for a question she has answered in the note (`others` in the state, or with the answer), so it never
  gives the answer away. If the count cannot be read it is left out: the verdict never fails for it.
  Only answers graded against the option that is right now count (as `stillApplies`).
- **On the screen.** The options (`OptionList`: the explanation's Options tab, the margin's fold) say whose answers they
  are, then each option's share, a bar, and why it is right or not. "Report an error" is the last link of a question's
  explanation (`report/ReportLink`), and the last row of Contents for the place she is reading. From the explanation's
  sheet it is written in that sheet and closing it leads back to the same tab; elsewhere it has a sheet of its own.
  What she picks and types is kept on the device until it is sent (`report/draftStore`, deleted on sign-out). A
  question then says "Reported." with Undo while the note stays open; a report from Contents, a toast with Undo. One that fails after she closed it says so, with Try again (`say`, `notSent`).
- **Known limits.** Wrong options that change places under a kept question id are not caught: give such a question a new
  id, as for a changed answer. Undo deletes the row, so a first send still on its way when its retry was undone can bring the report
  back. The shares are counted on each read (R1-271 review: 13 ms a question at 5,000 doctors); keep tallies before that hurts.

## Listening: spoken answers, resume and the finish (R1-25 P5; ADR-0028; server plan §5, §6, v2 L6)

Flow (doctor): listens to a note → a check comes up and she answers aloud; the app repeats the option back ("B,
colonoscopy?") and only the confirmed option is sent → recorded and graded like a tap → stops mid-section → on any
device the note's top says "Resume listening from <section>" → resumes there → listens to the end → Finish topic.

- **Spoken answers.** `POST …/attempts` with `source: 'voice'` and `confidence: 'unasked'` (the contract refuses voice
  with Sure or Guess, a tap with `unasked`, and voice outside phase `note`: 400). The server never hears audio: the
  device's recogniser picks the option. Same grading, same first-answer-counts rule, same meter charge and 402, same
  marks and misses; the attempt keeps `source`. A spoken answer must be to a **check the note's Listen script asks
  aloud** (an in-note question or a case step's, content's `ListenOutlineService`, at **any** depth, on purpose: her
  depth may change mid-note, so a check of another depth's variant is accepted): otherwise `VALIDATION_FAILED` at
  `questionId` (a question not in the note at all stays `NOT_FOUND`). While the live version's script is not built (the
  seconds after a republish, or a failed build) any in-note question the grader accepts is taken, so a real spoken answer
  synced late is never refused for good (PR 195 review L1). A spoken answer is gated by **listening's** stop rule
  (`mode: 'listen'` with `sectionIds`), as a listen-place save is (review L2). A replayed `attemptId` with
  another `source` is `CONFLICT`. Cards: wrong aloud is a plain miss, right aloud makes no card (above). The app's
  explanation must not say "You were sure / guessing" for an `unasked` answer (app part; the recall face already says
  nothing, `sure` false).
- **Listen places.** `PUT …/listen-place`, sent on pause, stop, every section end, app background and about every 30 s.
  The ids are checked against the live note's script at the doctor's depth (`ListenOutlineService.outline`, the same
  variant as her manifest); a removed sentence later falls back to its section's first. The save goes through
  `READING_GATE` at the sentence's block with `mode: 'listen'` and the note's `sectionIds` (billing's listen stop rule:
  `billing.md`, Listening), charged like a position save, 402 past the stop. While the live version's script is not
  built, or the built script is another version's than the answer key just read (a republish in between), the save is
  `NOT_FOUND` "not ready" and nothing is written: the app sends it again (review L4).
- **Reach while listening.** A listen-place save moves the furthest block reached by the reading reach clock
  (`domain/reach.ts`: at most one block per 10 s for a metered doctor, a minute banked), so the meter's stop is capped
  by how far she listened, as `billing.md` (Reach while listening) expects. Reach lives on `learning.positions`; a
  doctor who has only listened gets a reading place opened at the note's **first** block (so listening never moves
  where the reader opens, nor is a reading place at the end by itself), dated the **epoch** (PR 195 review L5, fixed in
  P7), so any real reading save wins over it, even one made offline on another device before the listen save and
  synced after it. So for a note she has only listened to, the note state's `position.at` is
  `1970-01-01T00:00:00.000Z` (PR 199 review L5). It is sent as is, not as `position: null`: the reader opens at
  `position.blockId` (with reach), and no client reads `position.at`. A client must not show it as a date. The Library's shelf reads listen places (below), so a note only listened to is not sorted last.
- **Resume.** The note state's `listening`: the stored place, with its section's title; null when there is none, or
  it is finished on the last sentence or in an older version (she listened that note to its end). A finished place
  moved back by a replay in the same version resumes there. A sentence a republish removed falls back to its
  section's first; a section a republish removed (R1-25 P7) to that sentence in the section it now sits in, else to
  the note's start (its first section with something said). The script is read only when a place exists.
- **Today's line** (R1-25 P7, v2 L7): `ListeningTodayService.forToday(doctorId, todaySlug, now, finished?)`, exported
  for path's Today (path.md, Resume listening on Today): today's topic's place first, else the latest of the last 7
  days (`domain/listen-place.ts` `todayListenOrder`, pure), skipping a note finished (Finish topic) after the place was
  saved; unfinished places before places finished by listening (PR 199 review L1); at most `TODAY_LISTEN_TRIES` (3)
  scripts read (through content's `ListenOutlineService.reader`, which reads the doctor's depth once), and the first
  that still resumes (`resumeOf`, the same rule as the note state) is the line, with the note's title (content's
  outline now carries it). A note not live has no outline and is passed over. A note whose script throws (wrong shape,
  failed read) is logged `LEARNING_TODAY_LISTEN_FAILED` with its slug and passed over (PR 199 review M2).
- **The shelf** (`ShelfService`, R1-36) reads listen places too (P7, review L5): each note is dated by the later of
  its reading place and its listen place, and measured by the further of the two that the live version still has
  (`domain/shelf.ts` `latestPlaces` and `furthestFacts`; PR 199 review M1: content's `noteFacts` is asked once per
  place, still one query). A listen place stands at its section's heading block (a Listen section id is that block's
  id; the opening is the note's first block and adds nothing), so a note listened far through reads as far through,
  never further than her section; a replay of the opening or an earlier section never takes back how far she read;
  a listen place on a heading a republish removed falls back to the reading place; `placedAt` is when she last read
  or listened.
- **The end (v2 L6).** `finished: true` is kept as `finished_at` only when the sentence is the last thing the doctor
  hears in her variant (a sentence or one of our lines) **and** the server's reach after the save is at or past its
  block; otherwise the place is saved without it (logged `LEARNING_LISTEN_END_NOT_ACCEPTED`). **Once kept, the end
  stays for that version** (PR 195 review M1): a later save without it (the player's stop or background save after the
  last sentence, a section replayed) keeps `finished_at`; only a save in another version drops it (a republish asks
  for the end again). The place itself is still last-write-wins. **Finish topic** (`ListenPlaceService.ended`) accepts
  as proof of reading a listen place finished in the live version, **or** a stored place on the last sentence of the
  live script whose block the reach clock lets reach **at the Finish tap** (review M2: a metered doctor listening at 2×
  through short blocks gets to the last sentence before reach may; Finish comes seconds later and the clock has caught
  up). That check is gated and charged like a listen-place save at the last block (a 402 there is "not yet",
  `TOPIC_NOT_READ`), moves reach and keeps the end. The app need not resend. For an unmetered doctor (a plan, the
  taster) reach follows the save, so one save at the last sentence with `finished: true` is the end: the same strength
  as reading's proof (one `PUT …/position` at an end block), no stronger (review L7).
- **Active days.** A listen-place save is a day of study (`activeDates`, Today's streak), like a reading save.
- **Minutes listened** (E9's end-of-note line) is the device's own count (v2 L8): it decides nothing.
- **Cost (review L8, recorded).** Each listen-place save, spoken answer and note state with a place reads the whole
  stored script (`liveScript`) and the doctor's study. Fine at pilot scale. P7 bounds Today's share instead of
  caching: one query for her places, and at most three script reads a Today, none for a doctor who never listened. A
  per-version outline cache in content is still the fix if listening grows (not built).

## Watch later (R1-25 P6; server plan §7, v2 L5; ADR-0008 §7 as amended by ADR-0028)

Flow (doctor): listens to a note → Listen reaches an active lesson (it needs the screen), or a video whose sound cannot
be played alone, or one she lets pass, or any video or lesson with the screen off → the app says "Added to Watch
later." with Undo in the caption line and sends `PUT …/watch-later/:blockId` `{ id, source: 'listen' }` → Undo sends
`POST …/undo` `{ id }` → at the end of the note the end card reads `GET …/watch-later` and lists what waits → she
watches one and marks it (`POST …/watched`), or removes it (`DELETE`) → My marks shows its "Watch later" heading only
while `waiting` is above 0. She can also add one by hand (`source: 'tap'`). Watch later meters nothing and reads no
note text (content's `WatchMediaReadService`: which blocks are videos and lessons, their library ids, titles and
lengths); no depth check, as for Saved.

- **One item per block.** A row per doctor, note and block, with the add that last put it in her list (`add_id`, the
  app's uuid). Only a video or active lesson **of the live version** can be added (else `VALIDATION_FAILED` at
  `blockId`; a note that is not live is 404).
- **Adds are idempotent.** A send again of the same `id` answers the item as it is now, without asking the note or
  charging the guard (`added: true` while the add stands; `false` once it is undone). A new add of the same video or
  lesson already waiting changes nothing (`added: false`; its Undo undoes nothing). A new add of an item watched,
  removed or undone puts it back waiting and remembers what it replaced (`prior_state`).
- **A spent add never writes (PR 197 review M1, L3).** Add ids that no longer sit on the item's row are kept in
  `watch_later_spent`: an add that was undone, an Undo that came before its add, an add that changed nothing, and an add
  a later add replaced. Whatever the block's row holds by then (nothing, waiting, watched, removed or undone), a late
  or retried send of such an add answers `added: false` with the item at that block as it is now (`undone`, from the
  live facts, when she has none there) and writes nothing. So an Undo is final in every order: before its add, after
  it, and after a newer add has replaced it on the row. Undone ids are kept for good; the others for 30 days.
- **Undo** names the add's `id`: the item goes back to what that add replaced (out of the list as `undone`, or watched
  again at its old time). `undone: false` when there is nothing to undo: another doctor's or block's add, an add that
  changed nothing or was replaced, an Undo again, or she has marked, removed or undone it since (her later act wins).
  An Undo of an id not known yet is the Undo that came first: `undone: true`, kept, and the add then changes nothing.
  Undo is never refused by the 60-a-minute guard (review L1): the caption's Undo is never the call that is refused.
- **Watched and removed.** `watched` only from `waiting` (again: the same answer; anything else 404). Remove takes a
  waiting or watched item out (`removed`); it is never listed again until a new add. Neither asks the note, so a gone
  item can be marked or removed.
- **A republish that drops the block** (or puts another video at it: `media_ref` differs, or another block type) keeps
  the item, read as `gone: true` with the title and length kept at its last add; it still waits until she removes it
  (so it counts in `waiting`), and cannot be added again while the live note lacks it. If a later version puts the same
  video back at that block, it is hers again, not gone. Nothing is written at publish: `gone` is read against the live
  note.
- **A republish that puts another video or block type at the block (review M2).** An add of the new one replaces a
  waiting item of the old one (it is not `already` waiting: the live facts replace the kept ones, and the limit counts
  it once). An add over a watched item of the old video remembers it as `removed`, not watched, so its Undo never
  carries "watched" across to a video she has not seen.
- **Limits.** At most 200 waiting a doctor over every note (`WATCH_LATER_MAX`, 409 `WATCH_LATER_LIMIT`); an add of an
  item already waiting is never refused. Writes run under the doctor's lock `WATCH_LATER_LOCK` (2404), which the account
  eraser takes after `NOTES_LOCK`. 60 adds, marks and removals a minute a doctor (`RATE_LIMITED`); a replay, a spent
  add and an Undo are not counted. Items on a note that is withdrawn (not live) still count toward the 200, but
  `GET …/watch-later` for that note is 404, so the app can neither see nor remove them until the note is live again or
  the Library's list across notes is built (review L4; accepted as a guard).
- **Access (review L7).** An add reaches any live, signed-off note by slug, with no depth or segment check (as Saved);
  only titles and lengths cross. A Watch later add is a bookmark that reads no note text, so it neither counts against
  nor is refused at the meter's limit: P4/P7 must not add a gate here. Playing the video later goes through the gated
  media route.
- **Not built here:** a list across notes (the Library), and the app's caption, end card and My marks rows (app part).
  The video cue follows ADR-0028's amendment of 14 Dec 2026 (the approved board wins): the app waits 5 seconds; "skip"
  or no answer passes the video and adds it ("Added to Watch later." with Undo); with the screen off it adds without
  asking. To the server each is an add with `source: 'listen'`.

**The app (R1-163, Listen app part 3).** Listen adds each video and lesson the reading line goes past, forward
(`reader/listen/media.ts` `passedMedia`: the line leaving the block, a +15 s skip over it, or the note's end; never a
move back or the first line), once its line has been said when the voice holds at a check just after it, or when she
stops with its line said to the end (`watchFlow.ts` `dueAtStop`; a lesson before a check is added at the check, UX U2).
Only cues in the sections the voice plays count (a jump over an unrecorded section adds nothing in it, review L2). Each
is acted on once a visit (an Undo is never added back by passing again), with a fresh add id. Only an answer with
`added: true` shows "Added to Watch later." (ADR-0028's caption) with Undo in the player's Rx line (an add that changed
nothing says nothing, H1); the caption's time runs only while it shows and the voice plays, so it waits behind a check's
verdict and stays while paused (U2, L4). Rx says the recorded `watchLater` phrase at the next sentence's start and the
voice goes back to that start, so no sentence is cut (M3, U3). A failed add (no connection, time-out, 5xx) is sent again
with the same id at the next line, at a stop and at the end (M1); `WATCH_LATER_LIMIT` puts "Your Watch later is full."
in the line instead; a failed Undo says "Couldn't undo. Try again." with Undo again (M4). A video whose sound stands
alone (`playable`) is added the same way for now: its "Play its sound (1 min) | Skip" needs a player for the video's own
sound (Stream or Vimeo) that the app does not have, and silence adds it under ADR-0028. The end card ("That's the note")
reads `GET …/watch-later` once every add and Undo on its way is through (L1), and lists what waits and is still in the
note as loaded (L3; title · length: "1:08", "6 min"); a tap scrolls to its place. My marks shows the same list as its own "Watch later" card
under the marks, read each time it opens, only when something waits (R1-164, board PenStates). Each row there has
"Remove" (R1-165, design pass W1 ruling, My marks' own pattern): the item leaves the card at once with "Removed from
Watch later." and Undo; `DELETE …/watch-later/:blockId` is sent only when the toast goes, My marks closes, another
removal comes or she leaves the note, so Undo never calls the server; a failed removal puts the item back with "Not
removed." ("It’s still in Watch later." / "You’re offline."). A video or lesson played to its end in the note (a part's
end card, a whole video of our own reaching its end, a lesson's last step) is marked `POST …/watched` once a visit and
leaves the card; no button. A whole YouTube video is not heard ending (its embed is listened to only for a part), so it
stays waiting until removed. The end card keeps no Remove. A list across notes and any Watch later on Today or Saved
wait for boards. Today's "Resume
listening" (`path.md`) opens the note with `?listen=1` at the stored listen block (`resume.ts` `listenOpenAt`, as a
recall card's `?at=`; UX U1), and Listen starts there at once (one tap; a refused autoplay waits for play). With no
stored place it opens at the top and starts there; the start is used up either way (M2). The place's `at` is never
shown as a date (a listen-made place can carry the epoch).

**The limit's words (design pass of PRs 194/198, ruling 1, L1).** Rx's limit line and the meter pill name the block,
not the section: "paragraph" for prose, the block's own word otherwise ("list", "table", "case", "box"), "section" only
when the block is its section's last, or while listening under the server's `section` rule (`meter/stopWord.ts`). The
pill reads the approved R1-08 wording with that word, "5 min of free reading left · you'll finish this paragraph", from
the block on the reading line, or the one the voice says while listening. "enough to finish this section" came from the
copy pass of PR 32 and is gone.

## Cards and recall (R1-07, canon 07 part 7)

Boards Recall, RecallDone and RecallWeb (approved by Benson, 11 Dec 2026); the screens are in the learner app
(Clients, below). Today's recall step is behind `RECALL_IN_TODAY`, on by default now that the screens exist and kept so
recall can be taken off Today (`path.md`).

| Route | Does |
| --- | --- |
| `GET /v1/recall/today` | Today's recall: `{ sessionId, date, cards, total, answered, rated, minutes }`; `rated` is the session's ratings so far, oldest first (`{ answerId, cardId, rating }`), so a screen opened mid-session counts the whole session. The first call of a reading day opens the day's session (when anything is due) and every later call, from any channel, returns the same one. `cards` are the turns still to rate, in order, each `{ id, topicSlug, topicTitle, origin, source: {kind, id}, blockType, front, back, youPicked, gotItInDays }` (`gotItInDays`: when the card comes back if rated got it now, from its rung: 3, 7, 16 or 35). Nothing due: `sessionId` null and nothing is stored. |
| `POST /v1/recall/answers` `{sessionId, cardId, rating, answerId, channel?}` | Rates a card waiting in the session (200): `{ answer, dueOn, again, remaining, recorded }`. The app's route records channel `app`: `whatsapp` from a client is 400 (the WhatsApp adapter will call the service with its own channel). A held-back card is 409 `CARD_HELD_BACK`. |
| `GET /v1/cards/count` | `{ total, dueToday }`: `total` every card but retired ones (held-back ones included: none is lost); `dueToday` the askable cards of live topics due by today. |
| `POST /v1/cards/:id/suspend` · `POST /v1/cards/:id/unsuspend` | The owner sets a card aside or takes it back (200): `{ id, suspended, dueOn }`. Another doctor's card, or a malformed id, is 404. Idempotent. A suspended card is never picked, shown, counted, planned or rated; unsuspended, it is asked again from its due day. Set aside mid-session, it also leaves that session's numbers: `GET /v1/recall/today` leaves its ratings out of `rated` and `answered` (and so `total`); taken back, its turn and ratings return. |
| `POST /v1/cards/:id/report` `{reason?}` | The owner reports a card ("Report this card", 200): `{ id, cardId, reportedAt, created }`. One report per doctor, card and live version: a repeat returns the first (`created: false`, never limited) until the topic is republished, then the card can be reported again. At most `CARD_REPORTS_PER_DAY` (20) new reports per doctor in 24 hours, then 429 `RATE_LIMITED` (logged `RECALL_CARD_REPORT_RATE_LIMITED`), checked and written under one per-doctor advisory lock so reports sent at once never pass it together; a new report is logged `RECALL_CARD_REPORTED` with `topicSlug`, `topicVersion`, `sourceKind`, `sourceId` and `shown`. `reason` is trimmed, 1–500 characters; any other field is 400. Another doctor's card, or a malformed id, is 404. The row records the topic's live version, whether the doctor saw the live note's faces or the pinned ones, and the source, so it names the block after a republish. |
| `GET /v1/admin/card-reports?limit=` | Admin only (`AdminGuard`; a doctor is 403, no token 401): `{ groups }`, reports grouped by topic, live version and source, the newest group first, at most `limit` (1–200, default 50; else 400). Each group: `topicSlug`, `topicVersion`, `sourceKind`, `sourceId`, `reports`, `doctors` (distinct), `shown` (which faces were seen), `reasons` (distinct, newest first, at most 20), `latestAt`. Never a doctor's id or phone. The ops connector's read tool `list_card_reports` calls it. |

### Concept cards and her standing on a concept (R1-20b; content's Concepts, ADR-0025)

| Route | Does |
| --- | --- |
| `POST /v1/cards/concepts/:slug` | Save as card (200): `{ cardId, created }`. One card per doctor and concept, whichever note is its home: saving again answers the same card (`created: false`) and moves it to the concept's current home, version and faces (a set-aside card stays set aside). Priority "note", first due on her next reading day. A concept with no live home is 404 `NOT_FOUND`. Never asks the meter. Logged `LEARNING_CONCEPT_CARD_MADE` when made. |
| `DELETE /v1/cards/:id` | Undo a Save (204, no body): deletes her concept card only while it was never rated, reported or checked and no recall session lists it, under the card's row lock (the rating path's lock; a session opened, a report or a check at the same instant does not take that lock, and can be left naming a card that is gone, which every reader already passes over). Otherwise 409 `CONFLICT` (the app offers Set aside), as for a card the server made. Another doctor's card, none, or a malformed id: 404. Logged `LEARNING_CONCEPT_CARD_UNDONE`. |

A concept card's `topic_slug` is its home note, `source_id` its slug; front its name, back its definition, no block
type. Recall shows it from the home's declaration while that note is live and declares it, else from the faces saved
with it, and holds it back while its home is not live (the existing rule). On the wire it is a card of its home note,
`source: { kind: 'card', id: <slug> }`, plus `concept: <slug>`: an older build never meets a new kind and reads it as a
card it cannot place (review H1). Rx in recall teaches from the declared block. A report keeps `source_kind` `concept`.

`concepts` in the topic state (`ConceptStateService`) reads the note's concepts with live homes and the live questions
naming them through content's `ConceptReadService`. `missed` and `right`: of those questions in any note, her latest
counted answer (the note phase over the warm-up), counting only answers graded against the right option the live note
signed (`concept_questions.correct`, migration 0049).
`carded`: she has a concept card for it kept with its current home (after the home moves, her card stays with the
old note and is held back, so the peek offers Save again, which moves it). `homeInYourBook`: its home's book is of the specialty she learns on
(`DOCTOR_STUDY`); when false the term reads as plain text in other notes, with no peek and no Save as card, until the
note is in her book again (D-77; the app's `linkLookFor`, which also reads a missing standing as false). `opensNow`: the reading gate would let her record a place at the home's block now (`READING_GATE`
`opens`: the taster, a plan, free time left, or no further than where free time ran out or she had reached), asked
without charging the meter. It runs on every note open, so it reads a fixed handful of queries whatever the number of
concepts or notes (content's rows, her answers in those notes in one read with the key each was graded against, her
concept cards, her subject, the meter once); only a doctor at today's limit also reads each home note's blocks and her
place there. A failed read logs `LEARNING_CONCEPTS_READ_FAILED` and the state is served without them.

`RecallService` (exported) gives path's Today `forToday(doctorId)`: `{ cards, minutes, answered }` or null (nothing
due and nothing rated today), read only, counting askable cards of live topics only; `answered` lets Today show
recall done, and, as `GET /v1/recall/today`, leaves out the ratings of a card the doctor set aside.

**One day.** Today's date (path), the plan's days, the week strip, recall's day and the meter's day are all the
doctor's **reading day**, turning at 4 am in their zone (`readingDate`), so a doctor reading past midnight still
finishes "today's" topics and recall, and the plan, the free minutes and the recall turn over together. (Until R1-44
the plan's day turned at midnight; a doctor who read past it was shown behind.)

**Cards are made by the server** (`domain/cards.ts`, `service/cards.service.ts`), one per (doctor, topic, source), never
twice (a retry, a replay or a second finish changes nothing):

- **From a counted answer, at once.** It pins the answer key it was made against (`correct_option`, `option_keys`)
  and the picked option's text (`picked_text`), next to its faces. A counted warm-up or in-note answer that was wrong, or right on a guess, makes a
  card for its question. Priority (0 first): `sureWrong` (wrong and Sure), `missed` (wrong on a guess, or wrong aloud:
  a spoken answer is `unasked`, never a confident miss), `guessed` (right on a guess); right and Sure makes none, right
  aloud makes none, and practice answers make none. A spoken answer's card keeps `sure = false`, so its face says
  nothing about confidence. A stronger reason later (a confident miss in
  the note after a guessed miss in the warm-up) raises the same card's priority, takes the new pick, keeps the earlier
  due day and puts it back on the first rung. Made on every replay of the answer too, so a crash between the two writes
  repairs itself.
- **From a finished topic.** Every finish call makes the note's written cards (the document's `cards`, `source_kind`
  `card`), then a card for each `pearl`, `mnemonic` and `trap` block that no written card already covers by
  `sourceBlockId` (`source_kind` `block`). Other block types never become cards on their own. Only from what her
  reader shows at her depth (R1-53, the one depth rule, `depthIn` and `visibleAt`, asked of content with her segment
  from the `DOCTOR_STUDY` port): a block the note keeps for other doctors, and a written card made from such a block,
  make her no card; a doctor whose segment the note does not serve read every block, so every card is theirs. A card
  made from her wrong answer is not asked this: she saw the question. Known limits: cards made before this rule, and
  cards made at a depth she has since left, stay (shown with the faces stored when they were made, see below); a block
  that comes to be shown at her depth in a later version makes its card only when she finishes the note again.
- **Shown as her reader shows the note** (R1-103, `CardNotesService`: one reader for a request, her depth read once
  and each note once). Recall, a card's report and Rx in recall read the note behind a card at her depth, as the cards
  were made from it. So a pearl's or trap's front names the nearest heading her reader shows above it, never one kept
  for another depth; and a card whose source her depth hides (made before R1-53, or at a depth she has left, or
  hidden by a later version) is still asked, with the faces stored when it was made, as a card whose source left the
  note is: Rx offers it no new angle and no page, and a report records `pinned`. Such a card keeps its kind (R1-104):
  the source block's type is stored on the card when it is made (`learning.cards.block_type`) and sent as its
  `blockType`, so a trap stays a trap, with its tone, when its block has left her note (the design thread's reading,
  14 Dec 2026). A card made before R1-104 has none stored: shown from its stored faces it carries `blockType: null`
  and the app names it "From your note" (an accepted limit, with no fill: it shows only for a card made before
  R1-104 whose block is later taken out of the note or kept for another depth, and such a card still asks what it
  asked). A card from her own answer is always shown
  live, since questions are not hidden by depth; what Rx reads beside it is the first block the question teaches that
  her reader shows (`sourcePassage`), and none when it teaches only blocks kept for other depths.
- **Faces** (rich text): pearl "Pearl · *section*" → the pearl; mnemonic "*letters* · what does it stand for?" → the
  expansion; trap "Where people go wrong · *title, else section*" → the trap; a written card its own front and back;
  a question its stem → "*key*. *right option* · *why it is right*", with `youPicked` (the option, its text, Sure or not).
  *Section* is the nearest heading above the block, else the topic's title.
- **Due first on the next reading day** (recall is of yesterday's blocks). A reading day starts at **4 am in the
  doctor's zone**, the meter's day (`billing.md`), so recall and the free minutes turn over together. The zone comes
  from path's `DoctorZoneService` through the `DOCTOR_ZONES` port (`platform/zones.ts`, bound in `app.module.ts`):
  learning never imports path, which plans from learning.

**The schedule** (`domain/recall.ts`, Leitner-style). Rungs: 1, 3, 7, 16, 35 days; a new card is on the first.
`forgot` → first rung, due today, and appended again to the end of today's session (the first and second `forgot` in a
session each re-queue it, a third does not; a late rating of an earlier day's session, such as a WhatsApp reply the
next morning, is just due today); `hard` →
same rung, due tomorrow; `gotIt` → next rung (3, 7, 16, 35, then stays at 35), due that many days on.

**The session.** One per doctor and reading day (unique), opened by the first `GET /v1/recall/today` that finds cards
due: up to `RECALL_CARDS_PER_DAY` (default 8, about 3 minutes at 20 s a card) due on or before today, ordered by
priority (confident misses, misses, right guesses, then the note's cards), then the longest overdue, then the oldest.
Only askable cards (not suspended, not retired) of live topics are read, filtered in SQL by the doctor's live topics
(content's `liveSlugs`), so held-back cards never crowd out live ones. **A share is kept for the note's cards**
(`domain/recall.ts` `composeSession`): when any are due, a third of the day's number, at least 2 (3 of 8), so a doctor
who misses a lot still revisits their pearls, mnemonics and traps; room one side leaves unused goes to the other.
Cards made today join tomorrow's, so the day's session never changes under the doctor, except for forgotten cards
coming back at its end.

**Invariants.**
- **Ownership:** a session or card of another doctor is `NOT_FOUND`, the same as none.
- **One rating, one row:** `answerId` is the client's uuid; a replay returns the first record (`dueOn`, `again`) and
  changes nothing; the same id with another session, card or rating is `CONFLICT` (logged `RECALL_ANSWER_ID_REUSED`).
  A card that is not waiting in the session (already rated, and not queued again) is `CONFLICT`. Each rating runs in
  one transaction under the session's and the card's row locks (`select … for update`), so two ratings at once cannot
  both take one turn, and a late rating in another session cannot reschedule the card at the same moment.
- **Late ratings are no-ops when today already has the card.** A rating of an earlier day's session for a card already
  rated on today's reading day (`recall_answers.rated_on`), or waiting in today's session, records nothing: 200 with
  `recorded: false`, `again: false` and the card's `dueOn` as it stands (logged `RECALL_LATE_RATING_IGNORED`).
  Otherwise a late rating is recorded as usual (`recorded: true`).
- **Only askable cards of live topics count** (review M1): picked, shown, `total`, `minutes`, `remaining`, Today's step
  and `dueToday`. `answered` counts the ratings given in the session and `total` is `answered` plus the cards still to
  rate. Rating a card held back (topic not live, suspended, retired) is 409 `CARD_HELD_BACK`.
- **Any channel:** a rating carries `channel` (`app` · `whatsapp`); the session is the server's, so the WhatsApp
  recall (canon 07, agreed idea) delivers the same cards through the messaging port later without a new model.
- **Recall is free.** Nothing in recall asks the meter or the reading gate; it is never metered or limited.
- **Republished and withdrawn topics.** A card keeps its source's id (content keeps block, card and question ids across
  versions), so a republish keeps every card; while the source is in the live version the card shows the live text (a
  correction reaches the card), else the faces pinned when it was made. A withdrawn topic's cards are held back (not
  picked, shown, counted or rated) until a new version is live, because a topic is withdrawn when something in it is
  wrong; they are never deleted.
- **A changed answer key** (`domain/cards.ts` `cardView`; content refuses a changed key under a kept id, but a question
  can leave the note and return under its id with another key). A question card shows the live question only while
  the live right option and option keys match the ones pinned on the card. When the live key is now the doctor's pick
  (they were right after all), the card is **retired** (`retired_at`, logged `RECALL_CARD_RETIRED`), as `stillApplies`
  drops an answer whose key changed: never asked again, not counted; a stronger new reason from a later answer clears
  it. Any other change shows the pinned faces, with the pick's pinned text.

**Not built (later items):** the WhatsApp recall message (messaging port's interactive messages); cards in block
mastery; editing a card (cards are made by the server; the owner sets one aside from recall's ⋯ menu, which is how a
card is cancelled, and can undo it there; there is no list of set-aside cards to take one back later: it needs a list
route and a board); a list of all cards; a console page for card reports (the admin route and the connector's
`list_card_reports` read them today); the Rx in recall screens (R1-26 part 2).

## Rx in recall (R1-26, board "Recall, revision 2")

Rx only suggests: the rating the doctor taps is the one recorded (`POST /v1/recall/answers`), untouched by Rx. Free like
recall. Every model failure is "no Rx" (null), never an error page. Model calls go through the ai context's `AiService`.

| Table | Notes |
| --- | --- |
| `learning.recall_checks` | `id` (made by the app, so a retry answers the same), `doctor_id`, `card_id`, `session_id`, `answer` (1–300 chars), `angle`, `verdict` (`right` · `close` · `notYet`, null when Rx could not check), `suggested`, `line`, `why_slips`, `failure` (the AI code), `created_at`. |
| `learning.card_angles` | pk (`card_id`, `topic_version`): the first new angle made for a card on a live version, kept and reused. `stem`, `page`, `model`. |
| `learning.recall_session_notes` | pk (`session_id`, `slips`): the done screen's sentence, kept per session and set of slipped cards (`slips` is the sha-256 of their sorted ids). |

Migration `0024`, generated.

| Route | Does |
| --- | --- |
| `POST /v1/cards/:id/check` `{checkId, sessionId, answer, angle?}` | Rx checks a typed answer against the card's answer and its source block only: `{checkId, check: {verdict, line, suggested, whySlips, page} \| null}`. `whySlips` only when the doctor has earlier misses on the card (the pick that made it, close or not-yet checks they did not then rate Got it; at most 3) and the verdict is not right. A card showing its pinned faces (its key changed or its source left the note) is judged by its own key only, with no source and no page. A retry with the same `checkId` must carry the same answer. 5.5 s for the model (raised from 3.5 s after the device test of 12 Dec: a cold first check timed out). 404 not their card or session; 409 `CARD_HELD_BACK`, or `CONFLICT` (card not in the session, check id reused); 429 after 200 checks in 24 h. |
| `POST /v1/cards/:id/angle` `{sessionId}` | A new question from the same block for a card that came back after Forgot in this session, or a confident miss (priority 0) shown before: `{angle: {stem, page} \| null}`. Made once per card and live version; the answer is the card's own; a stem that names the answer is not kept; none for a pinned card. A failed ask is not repeated for a minute. |
| `GET /v1/recall/sessions/:id/rx` | The done screen: `{line, reread}`. Slips are the session's cards the doctor rated Forgot or Hard (their tap, never Rx's verdict), leaving out cards set aside or retired; `reread` is their live source blocks with page (at most 3, ours); `line` is Rx's one sentence (3 s), kept per session and set of slips; a failed ask is not repeated for a minute. |

Logged: `RECALL_CHECKED` (verdict, angle, whether why-slips was given; never the answer), `RECALL_ANGLE_MADE`,
`RECALL_ANGLE_UNUSABLE`, `RECALL_CHECK_RATE_LIMITED`, `RECALL_CHECK_ID_REUSED`; each model call is `AI_CALL` with latency and tokens.


### On the doctor's screen (part 2)
Typing is optional: an empty field leaves Show answer as before; text turns the pair into Show answer + Check my answer
(Enter checks on desktop web). The app waits at most 7.5 s, then shows the answer with "Rx couldn't check this one" and
Check again. Show answer during a check drops the late result. Once checked the card reads: stem (smaller), You wrote,
Rx's line with the page (opens the note), the answer, why it slips, Report this check (a card report with the check as
reason). Rx's suggested rating is the filled button; ratings ignore taps for 400 ms after the answer opens. A new angle is
fetched while the card waits one place back and is used only if it arrived before the card came up. The done screen adds
Rx's slips line and blocks to re-read under the tiles.

## Search (R1-23, ADR-0014)

| Route | Behaviour |
| --- | --- |
| `POST /v1/search/quick` `{q}` (2–100 chars) | While the doctor types: topic titles and note headings containing the words, ranked whole title → starts with → every word starts a word → contains, at most 6 of each, with match ranges. Keywords only, no model. |
| `POST /v1/search` `{q, scope, cursor?}` (2–300 chars) | The deep pass. `scope`: `all` (3 per section, at most 2 from one topic; `next: "0"` when there is more) or one of `notes`, `questions`, `saved` (10 a page; `next` is the opaque cursor, at most 100 deep), `concepts` (`unavailable` until R1-20). `all` carries `notes`, `questions` and `concepts`, never `saved` (its rows would repeat the other two). Each section has its own `state` (`ok`, `no_match`, `unavailable`). Note hits: topic, chapter, anchor `{block, part}`, block type, section, excerpt (≤ 180 chars around the first match, with ranges), page (`SM1 p.11`), `matchedBy`, and `blockTitle` `{text, matches}`: a trap's own title ("Still's is a diagnosis of exclusion"), which the app shows as the row's title under the kicker "Trap · section · note" (design pass on the Search screen, 14 Dec 2026); null for a block with no title of its own, whose row keeps its section's name (optional in the contract, so an app reading an older server, and a hit built by hand, need not name it). With a title the excerpt is cut from the trap's body and does not repeat it (compared with white space flattened; empty when the passage holds nothing but the title; a later passage of a long trap is shown as it is, under the title). Content reads the title from the note's live version for the rows shown only (`SearchReads.blockTitles`, one read of at most a page of blocks, 500 ms, waiting at most 150 ms for a slot; if it fails the rows come without titles, never without results). Question hits: the stem only and the block that asks it, and `standing` (`right`, `wrong`, `notTried`): her latest counted answer to it, by Saved's own rule (`standings`; practice does not move it), read once for the questions found (`Attempts.countedIn`); it is the row's "got it wrong" (design pass on the Search screen, 14 Dec 2026) and never says which option was right. If that read fails the rows say `notTried` (`SEARCH_STANDING_FAILED`, with the error's name), never an error. Two counted answers with one time: the one stored later decides, as on the margin (`countedIn` reads oldest first, by time answered then time stored). Known limits, shared with Saved: the read has no time limit of its own (one indexed query over at most 10 notes); and it does not ask whether the answer still applies to the question as it is today (a question taken out and brought back under the same id with another right answer keeps her old result here, while the note's margin shows no mark). Saved hits (below): either of the two, with `kind` `note` or `question`. `book`: the book searched. `degraded: true` when the meaning leg did not run. |

- **Scope before ranking.** The live notes of the books of the doctor's learning specialty (the planner's rule:
  their own, or the pilot subject's), at their depth (a passage for another depth never appears from a note that serves the doctor's segment; a note
  that does not serve it is searched whole, as its reader shows it: `content.md`, "Depth, one rule"). Read through the
  `DOCTOR_STUDY` port (path's `DoctorStudyService`, bound in `app.module.ts`). The index is content's, read through
  its exported `SearchReadService`; learning never reads content's tables.
- **Keyword first.** Strong keyword hits (every word exactly, ranked above every stem; MI is MI, never Mitral) →
  meaning hits within cosine distance 0.38 (`MEANING_FLOOR`; tuned on the staging eval of 13 Dec 2026, where real
  phrases sat at 0.21 to 0.33 and phrases no note covers at 0.41 to 0.48) → weak keyword hits (every word, the last as
  a prefix, exactly or by stem). A note block with only some of the words counts on its own only when the meaning leg
  could not judge it: the leg did not run (no model, or it failed), or the passage has no vector of the current model
  yet. When it was judged, such a block must also be within the floor (ADR-0016). Question stems keep their
  some-words matches. One hit per block, shown by its best row (every word before some). The doctor's text is never
  read as tsquery operators. Known limits: "curb 65" and "covid 19" typed without the hyphen match the stored
  "CURB-65" and "COVID-19" only by meaning (Postgres stores `-65` as a signed number; to be fixed where the index
  text is built), and words spread over two pieces of one long paragraph (cut at 1,200 characters) count as some of
  the words.
  Each leg runs under its own statement timeout (1.5 s keywords, 2.5 s meaning), at most 4 legs in flight per replica
  (a leg waiting over 1.5 s for a slot gives up); one failing leg narrows the answer, never fails it.
- **One query embedding per search** through ai's `EmbeddingService` (2 s, cached 60 s, so paging does not embed
  again), started with the keyword legs so they never wait for it.
- **Meters nothing.** Opening a hit goes through the reader and its meter. Cost guard: 120 quick and 60 deep searches a
  minute per doctor, per replica (`RATE_LIMITED`).
- **Words never in a URL** (both are POST), and never logged.
- **Inside what the doctor saved** (`scope: 'saved'`, R1-22; the Saved chip on the SearchResults boards). The same
  search, narrowed to the passages of the doctor's saved sections and the stems of their saved questions, in **one**
  list, best first: a hit is `{ kind: 'note', …note hit }` or `{ kind: 'question', …question hit }` and opens as its
  kind does. One hit per block, so one saved section can give several. `learning` reads the doctor's own items (the
  `Saved` port) and hands content the pairs (topic, section id) and (topic, question id); content narrows each leg by
  them (`search_passages.section_id`, see content's "Search index"). Rules:
  - Nothing saved: `no_match` at once, with no model call. A kind with nothing saved runs no leg.
  - The doctor's own line and label names are not searched: the app holds the whole list (at most 300) and filters it
    on the device.
  - **The doctor's textbook only**, as every search (ADR-0014 §5): an item saved in another specialty's book stays in
    the Saved list and is not searched. `book` says which book was searched. To be settled by the product seat before
    a second specialty's book goes live.
  - Depth applies, by the one rule (`content.md`, "Depth, one rule"): a block of a saved section that is not for the doctor's depth is not found, as the reader does not
    show it. A `changed` item (its heading gone, or made a sub-heading) matches nothing; a withdrawn note's items
    match nothing; both come back when the note has them again.
  - A question a saved section asks is found only if the doctor saved that question itself (a product question, sent
    to the product seat). A saved question that a case asks in a later step is never a result: its stem is not in the
    index, because it gives the reveal away.
  - `unavailable` whenever "nothing found" would be a guess: a kind the doctor has saves of could not be searched and
    the other found nothing. When the other found something, the list is sent with `partial: true` on the `saved`
    section (it may be short); `degraded` keeps its one meaning, keywords only.
  - A doctor whose saves are all in another specialty's book is answered `no_match` after a real search (one
    embedding, up to four legs): the short-cut looks only at whether anything is saved. Left until the product seat
    settles the point above.
  - No total is sent, for any scope (the board's "Results · 4" has no number to draw from yet).
  - After the deploy that added sections to the index, old passages wait for their section until the indexer has
    filled them (50 notes a minute), and a saved search misses them until then; `sectionless` in the index status
    shows what is left.

## Ask Rx (R1-21, ADR-0014 §6; boards "Ask Rx, richer")

A doctor selects a line of the note they are reading, or asks from Search, and Rx answers only from passages this
server retrieved. Contract: `packages/contracts/src/rx-ask.ts`. The screens: see Clients, "Ask Rx in the reader" (R1-40).

| Route | Behaviour |
| --- | --- |
| `POST /v1/rx/openers` `{topic, anchor}` | The sheet's opening rows: `suggestions` (two questions about the selected block or part, made by the model once per line of a live version at a depth, then read from `rx_openers`; empty while Rx is slow or down), `check` (a real question of this note whose `teaches` holds the block and that this doctor is shown: `{questionId, block}`, or null) and `left` (asks left today). Free: it never counts against the day. The app shows the sheet at once and fills the rows in. |
| `POST /v1/rx/ask` `{askId, question, topic?, anchor?, parentId?}` | Asks (200). Returns `{ask}` in state `reading` with what Rx is reading; the answer is written in the background. `askId` is the app's uuid: the same id and body again is a replay (no second model call, no second count), whatever state it is in; the same id with a different body, or another doctor's id, is `CONFLICT`. No `topic`: asked of every note of the doctor's textbook (from Search). `parentId`: a follow-up; Rx is told up to 4 earlier answered turns of that chain (a turn that failed or was stopped is passed over). `RX_DAILY_LIMIT` (429) when the day's 30 are used. |
| `GET /v1/rx/asks/:id` | The doctor's own ask: `state` `reading` (ask again in about a second, up to `RX_ANSWER_WAIT_MS`, 10 s), `answer`, `notInNote`, or `unavailable` (Rx slow or down, the search could not run, or the ask was stopped; not counted). **"Try again" is a new ask with a new `askId`.** |
| `POST /v1/rx/asks/:id/cancel` | Stop. A pending ask ends as `unavailable` (`RX_CANCELLED`) and does not count; the answer being written is discarded when it arrives. An ask already answered is returned unchanged. |
| `GET /v1/rx/today` | `{left, perDay}`: asks left today, for Search's composer before anything is asked. |
| `POST /v1/rx/asks/:id/report` `{reason?}` | Reports an answered ask, once (a second report keeps the first). |
| `GET /v1/admin/rx/reports?limit=` | Admin: reported answers, newest first, as question, note, line (block and part), answer text and reason. No doctor is named. Connector tool `list_rx_reports`. |

- **The anchor** (`RxAnchor`) is `{block, part?, cell?, range?}`: the block; the row, item, node, label or chapter;
  and for selected words the table cell and the character range in that part's stored text. The app never sends note
  text: the server cuts the words from its own note and tells the model the exact words selected. A part, cell or
  range the block does not have is `NOT_FOUND`.
- **What Rx reads** comes from content's `GroundingReadService`: the open note's live version at the doctor's depth
  in that note (their segment when the note serves it, else every block, as the reader shows them: R1-52)
  (the passage holding the selection first, then its neighbours, then the rest, up to 24k characters), plus up to 8
  blocks of their other notes found by the same search as Search (12 when asked from Search), with a looser
  meaning floor than Search shows results at (`GROUNDING_FLOOR` 0.45, ADR-0016: a passage that is only near costs
  nothing, since the answer must still cite it word for word). Of each block found, Rx is given every passage a leg found (a table's rows
  are passages of their own, and a comparison needs both rows), the row that earned the block its place first, at most 8 a block and 16,000 characters. A follow-up
  asked from Search whose words find nothing is read against what the question before it found. Never a question's options or a case's reveals. The model sees per-request keys (`p1…pN`), never block ids; the question, the selected
  words and earlier turns go as JSON.
- **The answer is typed parts** (`RxAnswer`): a bold `lead`, then `compare` (two columns, rows of a label and two
  cells), `point` lines, and `label` (a label of the note's own labelled picture) or `clip` (a chapter of the note's
  own video). `marks` are numbered 1…N in answer order (at most 6, a comparison's cells at most 4 of them): block,
  part (row, item, node), table cell and the character range of the words Rx quoted, counted in that part's stored
  text. A quote copied with the passage's dressing (a list dash, "Column:") is found without it. A quote that cannot
  be placed marks the row of a table, or the whole of any other block, without a range. Marks, labels and clips only
  ever point into the open note; a line from another note becomes a `sources` chip (one per cited section, no
  pages). `askNext`: up to two short follow-ups (the model is asked for 20 characters; 24 at most are kept). The
  ADR-0009 actions an answer drives are `reader.highlight` (marks), `image.showLabel`, `media.playRange`,
  `reader.open` (sources) and `check.run` (`check`).
- **Never a guess** (ai's `keepAsk`). Lines that cite no passage it was given are dropped; an answer needs at least
  one line whose quote is in its passage word for word. Every number a line (or the label at its mark, or a
  comparison cell) writes must be in the passage that line cites; the lead's in a passage the answer cites. A number
  the doctor typed proves nothing ("Is it 650 mg?" never comes back "Yes, 650 mg"). A comparison naming a passage it
  was not given is dropped whole. Otherwise the reply is the fixed "I can't answer that from your notes without
  guessing" (`notInNote`; logged `RX_ANSWER_UNGROUNDED`). When the model says the notes do not answer, the reply is
  what is missing (it may repeat only the doctor's own numbers, or it too becomes the fixed line) and, only when a
  passage is about the same disease, drug or topic the question names, the nearest thing the notes do say, with its
  source (otherwise `says` is empty and there is no source chip). Limits of the rule: number words in an answer ("three times daily") and
  drug names are not checked.
- **Thirty a day, for everyone** (`RX_ASKS_PER_DAY`; Benson, 13 Dec 2026), free and paid, by the doctor's reading day.
  Counted in the database under a per-doctor advisory lock (2201), so asks sent at once never pass it. Answers and
  not-in-note replies count (also "Nothing in your notes covers that yet" from Search, which calls no model); a
  failed or stopped ask (`unavailable`) does not, nor one left `pending` past 28 s (its process stopped: it is marked
  `RX_ABANDONED` on the next read). Because failed and stopped asks are free, every ask of the day, whatever became of
  it, is also counted: at 90 the day is used up too. The reading meter is never asked: Rx is free with the note
  (Benson, 13 Dec). Cost guard besides: 10 asks and 30 openers a minute per doctor, per replica (`RATE_LIMITED`).
- **Asked from Search and the search cannot run** (no leg answered, or the query could not be embedded and keywords
  found nothing): `unavailable` (`RX_SEARCH_UNAVAILABLE`), not counted, never "nothing in your notes".
- **A republished note.** An answer keeps the version it was made from (`version`). When the live version differs,
  `noteChanged` is true: the answer stays as text, every mark is withheld (release 1 does not try to keep the marks
  whose place survived), a label becomes its text, a clip is dropped and `check` is null. The app also compares
  `version` with the version it is showing and treats a difference the same way (the note was republished while the
  reader was open). **A withdrawn note:** what Rx said from it is no longer shown (`unavailable` with `noteChanged`).
- **Any note the doctor can open** may be asked about (the reader does not gate by specialty either); only the search
  for passages of other notes is scoped to their textbook and depth.
- **The model has 8 s** (`ASK_TIMEOUT_MS`, the boards' "Reading, up to 8 s"). Answers are written in process: a
  restart mid-answer leaves the ask pending, which the next read turns into `unavailable`.
- **Kept:** a doctor's asks older than 90 days are deleted when they next ask (a doctor who never asks again keeps
  theirs until a purge job exists).
- **Not built:** the step sketch part (it comes with the pen, R1-24), voice in and out, saving an answer as a card
  (R1-22), concept links (R1-20), streaming, the contextual follow-ups after a Check me ("Why not lymphoma?"), a
  `text` part (in the contract for later), a purge job, and reading a note's tail past 24k characters by search
  (today's notes are 11k to 17k). Copying is not offered in release 1 (Benson, 13 Dec). Staging run with
  the real model, 13 Dec 2026 (project files `skillrx/design/reviews/search-ask-staging-eval.md`): the first run timed
  out on 6 of 8 questions (the model was on its default thinking); the ask now runs at low effort.

## Saved and labels (R1-22; boards SavedLibrary*, SavedSavePhone, SavedLabelsPhone, SavedStates)

A doctor saves a **section** of a note or a **question**, gives it one of up to four labels of their own and an
optional line, and finds it in Library › Saved. Flow: in the reader, Save on a selection → the sheet (label, line) →
`PUT /v1/saved/items/:id` → Library › Saved reads `GET /v1/saved` → relabel or edit the line (`PATCH`) → remove
(`DELETE`) → undo the remove (`POST …/restore`); labels are made, renamed, recoloured, deleted and restored from the labels sheet.

- **A section** runs from a level-1 heading to the block before the next one; level-2 headings are inside it. Blocks
  above the first level-1 heading are the note's opening (anchor `''`, titled as the note). One definition,
  `sectionAt` in `packages/contracts/src/saved.ts`: the server saves with it, the app uses it for the sheet's line
  before Save. The title is the heading without its number.
- **No note text is served or kept.** The app draws the preview from the reader's own topic payload (as recall's
  source view does), so nothing here is reading and the meter is never asked. A save keeps a title (a stem is cut at
  300 on a word, with an ellipsis), the block the doctor selected in (`fromBlock`, where the app opens the note) and
  the version it was read in.
- **Standing** of a saved question: the doctor's latest counted answer to it in that note, warm-up or in the note
  (`right` · `wrong`), else `notTried` (`domain/saved.ts`). "Latest" is by when the answer was given, as the app
  reports it and never later than the server's clock: the rule the margin marks follow (`domain/grading.ts`), so an
  answer given offline and sent later keeps its place, and a device whose clock runs behind can put a later answer
  first in both. Practice answers are never counted, so practising a saved question right does not clear "Got it
  wrong" until practising saved questions is designed.
- **The live note decides what is shown.** For the list, content's `SavedReadService.savedFacts` answers in one query
  whether each live note still has the section or question and its words now: the live title while it does
  (`state: ok`), the saved title when it no longer does (`state: changed`). Items of a note that is not live are kept
  and left out of the list (the list's `hidden` says how many), and are back when it is live again. They do not count
  in the 300: the doctor cannot see or remove them, so a save that meets the limit is counted again without them (if
  such a note returns, the list can hold more than 300 until some are removed). A write still answers for such an
  item, as `changed`.
- **Limits are the server's:** 4 labels in use and 300 items a doctor (`LABEL_LIMIT`, `SAVED_LIMIT`, both 409), in
  `contracts/saved.ts` and sent with the list as `limits`. Every write that counts or checks a label runs in one
  transaction under the doctor's advisory lock (namespace 2301), so the limits hold for sends made at once. A guard
  per doctor and replica refuses more than 60 item writes or 120 label writes a minute (`RATE_LIMITED`).
- **A label name and a line are one line of plain text:** trimmed, no line break (the Unicode line and paragraph
  separators included), tab or other control character (400), 1 to 24 and up to 80 characters. An id is taken in either case and kept in lower case, so the id that comes
  back is the id that was sent.
- **Ids are the app's** (uuids), so a retry or a later sync is one row:

| Call | Case | Answer |
| --- | --- | --- |
| `PUT` item | the caller's, same section or question | label, line, block and saved words replaced; first-saved time kept |
| | the caller's, another section or question | `CONFLICT` |
| | another doctor's id | `CONFLICT` |
| | new id, the section or question already saved | that row replaced and returned with its own id |
| | new id, nothing saved | counted under the lock; at 300 `SAVED_LIMIT` |
| | the id of an item the caller removed, same section or question | a new save: new first-saved time, nothing of the removed one carried |
| | the id of an item the caller removed, another section or question | `CONFLICT` (the removed item keeps its id) |
| `PATCH` item | not the caller's, absent or removed | `NOT_FOUND` |
| restore item | removed, within a day | back as it was; at 300 `SAVED_LIMIT` |
| | not removed | returned as it is |
| | not the caller's, never saved, removed more than a day ago, or gone for good | `NOT_FOUND` |
| `DELETE` item or label | not there (or not the caller's) | `{ removed: true }`, nothing changes |
| `POST` label | the caller's, in use | returned unchanged, before the count |
| | the caller's, deleted · another doctor's id | `CONFLICT` |
| | a fifth | `LABEL_LIMIT` |
| `PATCH` label | not the caller's label in use | `NOT_FOUND` |
| restore | would be a fifth | `LABEL_LIMIT`; not the caller's or gone for good: `NOT_FOUND`; in use: returned as it is |
| any | `labelId` | the caller's own label in use, or null; else `VALIDATION_FAILED` |

- **Deleting a label** leaves what was in it saved: its items keep the label underneath and read as unlabelled, and
  come back under it when the delete is undone (`POST …/restore`), also when an item was changed or saved again with
  no label meanwhile (that is how it showed; only another label replaces the one underneath). Only the last delete can be undone: deleting a
  label removes the one deleted before it for good, and the foreign key then clears it from its items.
- **Removing an item can be undone** (boards SavedMoreStatesRemove: the toast "Removed from Saved." with Undo;
  approved by Benson on 13 Dec 2026, 12:39 IST, "Approve all" on the Saved-states card). `DELETE` keeps the row with `removed_at` set; from then on it is not listed,
  counted in the 300, changed (`PATCH` is `NOT_FOUND`) or searched. `POST …/items/:id/restore` brings it back as it
  was: its id, line, label, saved words and first-saved time, so it returns to its old place in the list. The note is
  not asked, so an item the note no longer has comes back too (`changed`), which a second `PUT` could not do. Only
  the item removed last can come back: a remove clears the one removed before it for good, so a doctor has one
  removed row at most. Saving the same section or question again is a new save (new first-saved time, top of the
  list) and ends the undo. A removed item whose label was deleted meanwhile comes back unlabelled, and under the
  label if that delete is undone. At 300 saved an undo is `SAVED_LIMIT` (the same count as a save, without items of
  notes that are not live; an undo of an item whose own note is not live is refused there too, although it would
  show nothing more: rare, and recorded). **An undo works for a day** (`REMOVED_KEPT_MS`): every write under the
  doctor's lock (a save, change, remove or undo of an item; a new, deleted or restored label) first deletes what was
  removed more than a day ago, so a late undo is `NOT_FOUND`. A doctor who never writes to Saved again keeps that one
  row until then: account deletion must clear it with the rest. An undo sent for an id that was since saved again
  for the same section or question answers that new save (200), without the old line or label. No board yet says
  what the app shows when an undo is refused (`NOT_FOUND`, `SAVED_LIMIT`).
- A save of a topic that is not live is `NOT_FOUND`; a block that is not in the live note is `VALIDATION_FAILED`; a
  question that is not in it is `NOT_FOUND` (the same answers as a position save and an answer). There is no depth
  check: a save holds no note text, and the app only offers what the doctor has on screen.
- Saved items stay when a doctor switches specialty.
- **For the app:** send one rename at a time per label (two sent at once land in either order) and never an empty
  name. A save answers with the item's own id, which is not the id sent when the section or question was saved
  before: keep the one that comes back. An id stays with the section or question it was first used for: to save
  something else, or after `CONFLICT` on one of the doctor's own ids (the note was republished and the block now sits
  in another section), send a new id, and offer to remove a `changed` row. `fromBlock` is as it was at the save and is
  not checked against the live note: open the note there only while `sectionAt(blocks, fromBlock)` is still the
  item's `anchor`, otherwise at the anchor. The boards for a `changed` row, saving a question, a long title, `hidden` items and Remove
  with Undo are approved (13 Dec 2026, 12:39 IST; rules in project files `skillrx/design/reviews/saved-more-states/spec.md`). Undo is
  `POST …/restore`, never a second `PUT`. A saved item carries the standing, not the option the doctor picked.
- A signed-in doctor can save in any live note, as they can open any live note (`GET /v1/topics/:slug`): a save
  answers with a heading or a stem and nothing else, and asks no meter (recorded for the product seat: a save is not
  tied to the doctor's specialty or depth).
- **Not built** (canon 07 names them; the approved Saved boards do not show them): saving any block, ink, "Practise
  the saved questions", Rx's night-before sheet and saving an Rx answer as a card. Search's `saved` scope: see Search, "Inside what the
  doctor saved".

## Highlights (R1-51; ADR-0009 section 3; handoff "Ask Rx, richer" section 3)

A doctor's own highlights in a note. The first caller is **"Keep them"** under an Ask Rx answer: Rx's marks are an
overlay that goes when Rx is done, unless the doctor keeps them, and then they are the doctor's highlights "through
the ordinary route, with `origin: rx` recorded" (ADR-0009). My marks lists and removes through the same routes; the
doctor's own highlighter will keep through them when it is built. Flow: Ask Rx answers with three marks → "Keep them" → one
`PUT /v1/learning/highlights/batches/:batchId` → the toast "3 marks kept." with Undo → Undo is
`DELETE …/batches/:batchId` → on every later open of the note, on any device, `GET /v1/learning/topics/:slug/highlights`
gives the places to draw → one is removed with `DELETE /v1/learning/highlights/:id`.
(`domain/highlights.ts`, pure; `service/highlights.service.ts`; `repository/highlights*.ts`;
`http/highlights.controller.ts`; contract `packages/contracts/src/highlights.ts`.)

- **A highlight is a place, never words.** The block, the part (row, item, node), the table cell and a range of
  UTF-16 units in that part's text, as `RxAnchor` has them. The app draws it over the note it already has. No note
  text is kept or returned, nothing here is reading, and the meter is never asked (as Saved).
- **Content judges a place** (`PlaceReadService`, exported by content): whether the live note has it (the rule a
  selection for Ask Rx passes, `selectedLine`), and for a range a **print** of the words there (`v1:` + sha-256, 32
  hex). Learning stores the print. There is **no depth check**: a place is the note's, as a save's is.
- **`fits`.** A highlight without a range (a whole block, row, cell, item, label, chapter or case step) fits for as
  long as the live note has that place: an edit inside a list does not lose a mark on the list. A highlight with a
  range fits while the same words are at the same place. One that does not fit is kept and listed with
  `fits: false`; the app draws nothing for it.
- **The version.** `version` in the call is the version on screen (for Rx's marks, the ask's). When it is not the
  live version every mark is dropped with `noteChanged` and nothing is written: a range counts characters of a text
  the server no longer serves. On the live version each mark is judged by itself; a place the note does not have is
  dropped with `place`, and the rest are kept.
- **Already there.** A place the doctor has highlighted, and that still fits, is not added again: the reply carries
  the highlight that is there, `already: true` (it keeps its own origin), and undoing this call leaves it. A second
  mark of one call on the same place is the first one's highlight. A highlight at that place that no longer fits is
  replaced by the new mark: it was not drawn, and left there nothing new could be made at that place.
- **Word marks drawn with the pen (R1-24a; Pen plan v2.1, H8).** A highlighter stroke, or a pen underline or circle
  that the app matches to whole words, is a highlight with a `style` ('highlight', 'underline', 'circle') and a
  `colour` ('yellow', 'ink', 'red', 'blue'), so it holds on to its words at any width or text size. Left out: a yellow
  highlight (every row before R1-24a; an older app draws every mark that way). A mark may carry the app's own `id`
  (a uuid), so a gesture queued offline (an eraser sweep, R1-24b) can name it before the reply; an id that already
  names another highlight (another place, or another doctor's) drops that mark with `idTaken`, and nothing is
  written under it. A doctor's mark that names another style or colour on a place she already has restyles that
  highlight (`already: true, restyled: true`); a mark that names none (an older app, today's highlighter) and every
  mark of Rx's leave its look, so "Keep them" never turns her red underline yellow. The first mark of a call on a
  place decides. The call's Undo removes nothing and puts the old look back (`restored` in its reply, so the app
  redraws), only where the row still has the look this call gave it; if a later call restyled it since, this call
  is taken out of that call's chain, so undoing the later one goes back to the look before both. A mark with no id or
  look hashes as before, so a call queued by an older app still matches its record. Ids: any case, answered in lower
  case, never the nil uuid; the reply's id is the one to use (a place she has answers with its highlight's id, not
  the id sent), and the app rewrites queued gestures that named the sent id; after `idTaken` it sends the mark again
  with a new mark id and a new batch id. A pen mark answered `noteChanged` stays free ink in the app. Still 60 calls a
  minute (20 marks a call): the weighted cost of the Pen plan (v2.1, N-M6) comes with ink's sync (R1-24b, part 5),
  and the pen app's offline flush waits for it.
- **Ink and typed notes, contract (R1-24b, R1-24c; Pen plan v2.1; served in parts 4 to 6).** `contracts/src/ink.ts`,
  `ink-codec.ts`, `section-notes.ts`. A stroke belongs to one block and is added by a change with the app's id; a
  change adds (with the frame it was written in: column width, text scale, platform, layout version, device), erases,
  hides word marks or keeps dimmed strokes where the block is now; Undo and Redo send the change again with the next
  `step` (highest wins), so queued and out-of-order changes settle the same way. Points travel as one strict
  base64url string per stroke (format byte, zigzag-delta varints, first point absolute, 1 to 2,000 points, bounds
  checked as read); the server re-encodes what it keeps. `px` ink (text, tables, algorithms) shows in place only at
  its frame, else as a card beside its section; `box` ink (pictures) scales. A stroke whose block changed since
  (print differs) reads `fits: false` and is shown dimmed beside it, never over the words. Every change names its
  note, an Undo too. Replies are read leniently (an older build skips a stroke it cannot draw). Limits per note per doctor:
  1,500 strokes and 300,000 points that show. Typed notes: plain text per section, 1 to 2,000 characters, 200 a note
  (`NOTES_LIMIT`). The routes join `routes` only when served (part 4: list, summary, change; part 5: sync, hide;
  typed notes as `routes.notes`, R1-24c).
- **Typed notes, served (R1-24c).** Table `learning.section_notes` (app id with the doctor in the key, note,
  section: the level-1 heading's block id or '' before the first, text, the version on screen and the heading's ink
  print there, `step`, the last send's body hash, `deleted_at`). `GET /v1/learning/topics/:slug/notes` lists hers that
  are not deleted, in the live note's order of sections ('' first, a section the live note no longer has last), then
  oldest first; `fits` is false where the live note has no such section or the heading's words changed ("from an
  earlier version"); 404 when the note is not live. `PUT /v1/learning/notes/:id` creates (any step on a new id),
  edits, deletes (`{step, deleted: true}`) or restores (the toast's Undo sends the text again with the next step). The
  step it holds, or a lower one, with the body it holds is answered from the row; with another body, or another note
  under the same id, `CONFLICT` (reload and show hers). A delete of a note she does not have is 404; a note never live
  404; a version never published or a section the version lacks 400 (`version`, `section`). A new note past 200 is
  `NOTES_LIMIT`; an edit never is, nor a restore within 10 minutes of its delete (the toast's Undo); a restore later
  than that counts as a new note. A second delete keeps the first delete's time. The notes clock
  (`SectionNotesScheduler`, hourly, `NOTES_PURGE_ENABLED`, on by default) deletes notes that have stood deleted 30
  days, words and all; an Undo after that makes the note again as a new one. Past 200 deleted notes on one note, the
  oldest deleted go at the next delete. Line breaks sent as CRLF are kept as LF; `step` is at most 2^31-1.
  Under the doctor's lock `NOTES_LOCK` (2403); the account eraser takes it after `INK_LOCK` and deletes the table. Rate:
  ink's weighted rate, a send costing as one ink change, a send already held never charged. `GET …/ink/summary`
  counts them. Logs: `LEARNING_NOTE_SAVED` (kind and length only, never the words), `LEARNING_NOTE_CONFLICT`,
  `LEARNING_NOTES_LIMIT`, `LEARNING_NOTES_RATE_LIMITED`, `LEARNING_NOTES_PURGED` (a count), `LEARNING_NOTES_PURGE_FAILED`. Content gives the sections and heading prints
  (`PlaceReadService.noteSections`); no note text crosses. Rx reading them when she asks is not built. Tests:
  `domain/section-notes.test.ts`, `test/section-notes.integration.test.ts` (narrative: write, edit, conflict, delete
  and Undo, refusals, a heading changed, the limit and a late restore, the 30-day clock, the deleted cap),
  `service/section-notes.scheduler.test.ts`. A send refused for its note or section is not charged to the rate.
- **Ink, served (R1-24b part 4; ADR-0026).** Tables `learning.ink_changes` (one per change: app id with the doctor in
  the key, note, version, body hash, frame, first-arrival outcome, `applied`, `step`), `ink_strokes` (one per stroke:
  block, section, block before, version and block print written on, tool, colour, size, space, `side` (a margin
  note's, R1-183; null on the column), points as bytes,
  point count, the change that added it), `ink_items` (erase, hide, keep, each naming the change), `ink_revs` (her
  counter per note: the list's ETag). Every write takes the doctor's INK lock (after HIGHLIGHT's where both are
  needed). A change's first arrival is judged once (`domain/ink.ts` `judgeChange`: noteChanged, already, place,
  space, invalid, limit; erase and hide of ids on another note `notFound`, and of ids not seen yet past 3,000 waiting on
  the note; keep only her strokes on this note), its
  outcome stored and answered again on every send; later sends only move `step` and `applied` (the highest step wins;
  an Undo that arrives first is a record with no body, and the change's own send then writes nothing). What shows is
  computed order-free (`shownInk`): a stroke whose change is applied and that no applied change erases; anchored to
  the highest version among where it was written and its applied keeps; `fits` when the live block's print equals the
  anchor's. The list reads her counter first, then the note's versions (no document) and answers 304 from those alone
  (If-None-Match by weak comparison, `*` too); otherwise her strokes without points, the erase and keep items naming
  them and their changes, and then the points of the strokes that show only. Hide items wait for part 5. Changes against a withdrawn note are still accepted for a published version she names; the list is 404
  while it is withdrawn. `GET …/ink` sends `ETag "<rev>.<liveVersion>.b1"` and `Cache-Control: private, no-cache`
  (304 on a match); `GET …/ink/summary` counts strokes and dimmed ones per block, and her typed notes on the note (`notes`). Rate:
  the contract's weights (100 a change, 10 an id, 1 a point added; 30,000 a minute, burst 300,000), a token bucket per
  doctor per process charged on a change's first send; 429 carries `retryAfterSeconds: 60`; an Undo or Redo of a held
  change is never limited. `POST /v1/learning/ink/sync` runs up to 100 queued changes in order, each as its own PUT
  in its own transaction; a change refused for its id (`CONFLICT`) or its note (`NOT_FOUND`) is an error in its place
  and the rest go on; the guard stops the call where it runs out (`resumeAt`, `retryAfterSeconds`), and when that is
  the first change the call is a 429. **Compaction** (part 5, `repository/ink-compaction.repository.ts`, under the INK lock at
  her next first-arriving change on the note, at most once a day per note, `ink_revs.swept_at`): strokes whose adding
  change has stood undone 30 days lose their points (a later Redo answers `gone`; with no new change on the note since,
  a later Redo can still bring them back); erase and hide ids still naming nothing of hers after 30 days are deleted.
  A change that would pass the 3,000 stored strokes (counting only the strokes it will keep) first clears the points
  of her erased strokes there, those erased longest ago first, never a stroke whose drawing stands undone (an Undo of
  that erase answers `gone`), and only what is left over drops with `limit`. Change records stay while the account lives.
  **Hiding word marks** (part 5b): a highlight named by a `hide` item of an applied change on its note is hidden. It
  is left out of the highlights list and of a keep sent again (as one removed since), it holds no room under the 300,
  and a mark on its place replaces it (as a highlight that no longer fits is replaced). Undo of the sweep brings it
  back as it was, even past the 300 (an Undo is never refused); the next keep then finds no room. Read inside the
  highlight lock from ink's own tables (`highlights.repository.ts`, `hiddenByInk`); a change that hides takes the
  highlight lock before the ink lock, so a keep is judged wholly before or after it. The app sends one note's ink and
  highlight writes in the order she made them, and a mark made again takes a fresh id (the hidden mark's id is
  `idTaken`). An Undo of the sweep answers `gone` for a mark no longer there (marked again, which replaced it, or
  removed); its hide item then names nothing, counts as pending and is forgotten after 30 days. Marks hidden by a
  sweep that has stood 30 days are deleted at the note's daily housekeeping (an Undo that late answers `gone`). Test:
  `test/ink-hide.integration.test.ts` (narrative: hide, Undo, Redo, a call sent again, marking again, a full note).
  Logs carry counts only (`LEARNING_INK_CHANGED`, `_CONFLICT`, `_RATE_LIMITED`). Only `InkService` reads ink (held by
  `service/ink.service.test.ts`). Tests: `domain/ink.test.ts`, `domain/token-bucket.test.ts`,
  `test/ink.integration.test.ts` (narrative, order-free erase, Undo first, republish and Keep here, withdrawn note,
  ten sends at once, a race for the last room, readers racing a writer, the guard and the pending bound, a queue in
  order with errors in place, the guard stopping a queue, room made on a full note, the 30-day cleanup).
- **Margin notes (R1-183; pen margin boards, D-86).** A stroke may carry `side` (`left` or `right`): ink written in
  the side margin beside the column. Its block is the paragraph beside where it starts (the one above, in a gap); the
  app picks it and the server takes it as any stroke's block. It is always `px` (a margin note beside a picture too: it
  is beside the picture, not on it); a `box` stroke with a side is refused by the contract (400 `VALIDATION_FAILED`),
  so picture ink is unchanged. Its x is measured from that column edge instead of the block's left, in the same tenths
  of a px growing to the right (a left note mostly negative, a right note mostly positive); y from the block's top.
  Bounds are its own, from the column's width w (never a wide block's `blockWidths` entry) and its side
  (`inkMarginBounds` in `contracts/src/ink-codec.ts`): the margin reaches m = min(2w, 4,000 px) past the edge, and a
  stroke may cross the column into the far margin, so a left note's x is in [−m, w + m] and a right note's in
  [−(w + m), m]. Why: the reader caps the column at 672 px, so a wide window (2,560 px: up to 1,800 px beside it) has margins wider than the column, past the plain `px` bound of −w; 2w covers a window five columns
  wide, and the 4,000 px cap (the frame's own width cap) keeps the bound a garbage check. It is
  placed by the block's top and the column edge only, so it is exempt from the frame match: it never shows as a
  "Written on your tablet" card for its frame, the web included (`inkFrameMatters` in `contracts/src/ink.ts`, the
  shared test; the server never decides the frame match, it lists each change's frame). `fits` still holds (a changed
  paragraph dims its margin notes; Keep here keeps the side). Stored in `ink_strokes.side` (nullable, migration 0059,
  check: left or right, and only on `px`); the list returns `side` on margin notes only, the summary counts `margin`
  per block (0 from an older server). Compaction clears points and never rewrites a stroke, so the side stays. A
  change with no `side` hashes as before. Test: `test/ink-margin.integration.test.ts`.
- **App: showing ink (R1-166, behind `EXPO_PUBLIC_PEN`).** The reader lists a note's ink once when it opens
  (`useNoteInk`; a failed load logs `READER_INK_LOAD_FAILED` and never blocks reading). The opening cover waits for
  the answer, at most 800 ms, so cards are in the first layout; a later answer (or a reload) holds the block she is
  reading in place on screen (`keepInView`). One plan for the whole note (`ink/plan.ts`, pure, tested) sorts her
  strokes with the shared engine (`apps/learner/src/reader/ink/engine`): `px` ink is measured from the block's ink
  origin, the `InkLayer` view registered in the ink context (`origins`, where the pen writes from in R1-167): the
  block's drawn view in `BlockView`, a table's scroll content (so ink moves with the columns), a picture's frame. It
  shows over the words only where the platform, the reader's layout version (`INK_LAYOUT`) and the text scale are the
  frame's and the width (the block's drawn width where `blockWidths` lists it, else the column's) is within 1 px of
  it; a block with an entry is decided once measured, with no card first. Since the R1-167 device check the pen lists
  every `px` block's drawn width, measured from its ink origin, so a stroke is judged on the very view it was drawn
  over (frames before it list only a table drawn as a grid). A tablet and the web read at one 672 measure however the
  window is held (ADR-0035 §5), so a turn keeps every line and her fresh ink in place; `INK_LAYOUT` is 4 since the
  measure, the margin and the frameless tables changed (R1-268), so test ink from before shows as its card.
  Below a 736 dp window (a tablet held upright at 744 fits; a split screen or a pop-up does not) the column itself narrows and such ink goes to its card, as it should. Elsewhere, and always on the web, a section's such ink is one card after the section's last block
  ("Your ink · Written on your tablet", "See it as written"; stacked on a phone). `box` ink scales over its picture. A
  stroke with `fits: false` on a block the note has is a dimmed card after that block with Delete (one change,
  `erase`) and Keep it (one change, `keep`); on a block the note no longer has, a dimmed card after `after` (else the
  end of its `section`, else the note's end) with Delete only. Each is a single PUT with a new change id and step 1 (no
  queue before R1-168); a reply that drops any id is not taken ("Couldn't save. Try again.",
  `READER_INK_SETTLE_DROPPED`), and the buttons stay off until the list is loaded again. Focus then goes to the next
  card in the section, else its heading. A list judged on another version than the one on screen shows every stroke
  in its section's card, without buttons.
- **App: writing with the pen (R1-167, iOS and Android, behind `EXPO_PUBLIC_PEN`; saving is R1-168).** Pen or finger
  is decided per pointer by a pure touch machine (`reader/ink/pen/touch.ts`, with `input.ts`), fed by the input
  adapter (`PenSurface.native.tsx`, which with the app root's `GestureRoot.native.tsx` is the only code that loads
  Gesture Handler, and only when the build flag is on: with it off neither is bundled). Gesture Handler reports one
  pointer type per gesture (on Android the first touch's), so a pen that lands beside a resting thumb or palm is known
  by its hover: a pointer that lands where the stylus hovered a moment ago (48 px, 500 ms) is the pen, and one that
  lands while the pen is down is a finger. A finger first never decides for the pen. A pen always writes: with the
  tools open from the moment it lands (a tap is a dot); with them closed it holds the page at once (the page never
  moves under it) and draws once it moves 2 px (in window px, so a page moving under it is not a stroke), and a tap
  that never moved is let go so the option or link under it is pressed; its first stroke opens the tools (board
  PenStates) and a screen reader hears "Pen tools open". A finger scrolls, zooms, presses and selects as before,
  unless the Aa menu's "Draw with a finger" is on (one finger draws once it moves 4 px, two scroll, links wait until
  Done; a pen landing on a waiting finger takes over). While something draws, the touch is held: the page does not
  move and other pointers do nothing until it lifts. With the tools closed a pen cannot select text (selection is a
  finger's). The pen's surface is the whole of the note's scroll content (`ReaderScreen`'s `surface`: the column, its
  gutters and the room below the note), so a stroke may start in a margin and goes to the nearest text
  block. A hovering pen shows a dot where it will land. The live line is painted by one see-through Skia canvas over
  the reader (`LiveInk.native.tsx`), made when a pen first comes near or the tools open and kept until Done; it stays a
  few frames after the lift until the block's layer has drawn the stroke. On lift the stroke is smoothed and simplified
  (0.5 px), belongs to the block under its first point (else the nearest text block, never a picture from outside its
  frame; the blocks are measured once and those near the stroke afresh, `measure.ts` `originsNear`), is measured from
  that block's ink origin (`px`, or `box` shares of a picture's frame), cut into pieces of at most 2,000 points,
  encoded inside the codec's bounds for the width the block is drawn at (`blockWidths[block] ?? width`, as the server
  checks them; part 1's decode reads them the same way), and written in a frame from `useInkHere()` (column width,
  text scale, platform, `INK_LAYOUT`) with the device from the layout seam and `blockWidths` with the block's drawn
  width for every `px` block (none for a picture). A stroke that cannot be placed logs `READER_PEN_NO_BLOCK`, `READER_PEN_NO_FRAME` or
  `READER_PEN_STROKE_FAILED`. The eraser takes whole strokes over the words, one sweep one change ("3 strokes erased."
  with Undo; the line goes once another change is made). The highlighter draws a see-through yellow stroke
  (`tool: 'highlighter'`), not a word mark (a deviation from board PenStates pending Benson's decision, LEDGER
  R1-167). Undo and Redo step the session's changes (`pen/steps.ts`: the same change again with the next `step`, Undo
  as `applied: false`). Every change is kept, in the contract's shape, in the note's `PenStore` (`pen/store.ts`), the
  one place R1-168 sends and queues from (below), drawn with her saved ink (a
  saved line a local change added is drawn once). The strokes are read where the ink is planned (`usePenLines`) and by
  the bar (`PenBar`), so a lift redraws the ink and the bar, not the reader. The tools (pen, highlighter, eraser, three
  colours, Undo, Redo, Done) stand in the reader's own bar on a tablet, in place of its buttons (R1-268; ADR-0035 §5;
  `ReaderTopBar`'s `pen`, `penButton`); on a phone they dock under the note, with how it works, stacked over Listen's
  player or Rx's bar (never in their place). The tablet's bar has a Pen button where the pen is on; where no pen has been
  seen it opens the tools for a finger. While they are out the bar does not hide. A pen's first stroke opens them once it
  has lifted, so nothing changes under her hand, and the note never moves for them.
  Done, Android's Back, or turning
  "Draw with a finger" off closes the tools. The web shows no bar and writes nothing.
- **App: saving the pen's ink (R1-168, behind `EXPO_PUBLIC_PEN`).** Every change of the note's `PenStore` is handed,
  at each new step, to the doctor's one ink queue (`reader/ink/save/`: `queue.ts` `newSends`), in the order made for
  every note, and sent at once: one change by `PUT …/ink/changes/:id` (an Undo as `{topic, step, applied: false}`, a
  Redo or a resend as the first body with only `step` changed), several by `POST …/ink/sync` (at most 100 and the body
  limit a call). A later step of a change still waiting takes its place (only the highest step matters; one on its way
  is followed, never replaced). Retries: no network, 408, 429 (never sooner than its `retryAfterSeconds`) and 5xx are
  sent again unchanged after 1, 2, 4… 30 s (the server holds each change by its id); offline tries are not counted.
  Order holds per note: a change that gets no answer five times in a row online stops its note ("Couldn’t save your
  last strokes." with Try again; its changes stay queued) and the other notes go on. Only a change's own refusal lets
  it go: its PUT's 4xx from the core (`READER_PEN_SAVE_REFUSED`; the core's `NOT_FOUND` takes the note's) or its own
  result in a sync. A sync that fails as a whole never lets go of ink: a refusal (400, 403, 404) sends one change at a
  time, a 413 halves the batch, five failed tries fall back to PUTs; an answer that is not the core's (`BAD_RESPONSE`,
  a proxy page) is tried again. `resumeAt` is sent on after its wait. Drops per id (`policy.ts` `judgeAnswer`): an
  added stroke not kept (`limit`, `invalid`,
  `space`, `place`, `noteChanged`) or one that cannot come back (`gone`) stops showing; `limit` makes the note full ("This
  note is full of ink. Erase some to write more."): no stroke is made until she erases or undoes one (`gate.ts`; the
  server stays the judge, and the pen draws no live stroke meanwhile); a `limit` answer to a send queued before her last
  erase is ignored; a dropped erase or keep changes nothing; all logged as counts (`READER_PEN_DROPPED`). The queue is
  kept on the device per doctor (`shelf.ts` behind the `InkDisk` port: on the apps `expo-file-system`, a folder
  `skillrx-ink/<doctorId>/` with `index.json` rewritten whole through a temp file and one `b.<id>.json` per change; on
  the web localStorage). A change counts as kept only once the write succeeded (`keeper.ts`): a failed write is logged
  (`READER_PEN_KEEP_FAILED`) and tried again with every body; nothing is written until the kept queue has been read; a
  read tidies files no index names. The queue stays when the server ends her session and when she signs in again; it
  is deleted when she signs out herself, and another doctor signing in deletes every other doctor's (`whoseInk.ts`). It
  is sent again when the network is back, the app comes to the front, a note opens, Done, or the note is left. A note
  opened with changes waiting shows them as they will be (`lines.ts` `waitingInk`), held until a list asked for after
  they were taken comes in (`afterList`: a list asked before is not trusted, and is asked again), so a stroke never
  blinks, vanishes or draws twice; the open note's own changes are drawn by its store. Offline with changes of this
  note waiting, the bar says "You’re offline. Your ink is saved on this device. It syncs when you’re back online." (with
  the tools closed too). Delete and Keep it on a dimmed card go through the same queue: a Delete made offline shows at
  once; a Keep it made offline says the offline line on its card (Delete stays on) and is announced only once taken; the
  list is read again when it syncs.
- **App: the pen's lasso (R1-169, iOS and Android, behind `EXPO_PUBLIC_PEN`; Decision Log D-78).** The fourth tool on
  the pen's bar ("Circle ink or marks to act on" on a phone). She draws a free loop; on lift it is closed and tested
  (`reader/ink/lasso/`, pure: `loop.ts` point-in-polygon, a stroke is caught when 60% of its points are inside; `words.ts`
  a word or a word mark is caught when more than half of its sample points are inside, its place on screen estimated
  from the part's `Text` lines (`onTextLayout`, characters shared evenly along a line; the characters the app draws
  but the note does not store, a play link's ' ► ' and a missed concept's ' •', are skipped: `drawnPlaces`), registered
  by `Rich` through `useLassoText` only round the pen's surface). Only ink over the words is caught (not ink in a card).
  The live loop stays until the kept loop is drawn, so nothing blinks at the lift. What it caught decides the pill
  (`caught.ts` `pillFor`), docked at the foot of the note like the selection pill: her ink alone → Delete alone; her
  word marks, with or without ink → Ask Rx and Delete; printed words alone → those whole words are put in the note's
  selection, **only those words are tinted** (`useSelectedWords`; a long press still tints the whole part), and the
  selection pill comes (Ask Rx, Highlight, Save); nothing → the loop fades out after a second. Screen readers hear
  "Circled on the note. Delete is ready." (or "…Ask Rx and Delete are ready."), "Words selected." or "Nothing circled."
  **Word marks today are highlights only** (the selection pill's Highlight, and Rx's kept marks): a pen ring or
  underline is free ink, like the highlighter (R1-167 M4), so a loop round it offers Delete alone, not Ask Rx; "ring
  plus handwriting → Ask Rx" (PenLassoStates) waits for Benson's answer on the word match. Ask Rx asks about one place
  through the reader's own Ask Rx start (the anchor is sent, never words): marks caught in one part are asked about
  together (the range from the first to the last, `askAbout`); marks in several parts ask about the first. Delete is one
  ink change (`erase` the strokes, `hide` the marks) through the same store and queue as an eraser sweep, with one
  Undo: "1 stroke and a highlight deleted." (`deletedWords`); her hidden marks are held off the screen while it is
  applied, come back on its Undo and go again on Redo (`HighlightList.hold/back`, `control.ts`). Once the server takes
  the hide, the mark is off for good and counts as room made for "Keep them" (the server does not count a hidden
  highlight); a hide it refuses brings the marks back and the list is read again (`READER_LASSO_HIDE_DROPPED`). A hide
  waiting on the device keeps the mark off the note and out of My marks when the note is opened again before it syncs
  (`WaitingInk.hidden`). Only one pill at a time: a new loop clears the note's selection, and a new selection lets go of
  the loop. The loop is let go by a new loop, a pen or finger tap (not a scroll), a new selection, another tool, Done or
  Back; Done puts the lasso down (the next pen touch writes). **Left out, not greyed (D-78):** Make a card
  (`MAKE_A_CARD`: no route makes a card from a place in a note; R1-172) and Turn into text (`TURN_INTO_TEXT`: waits for a
  handwriting vendor). Not yet: whole-thing marks (a ringed table row, a picture's label) are not caught.
- **App: her ink in My marks, and "Show my ink" (R1-170, phone, tablet and web, behind `EXPO_PUBLIC_PEN`; boards
  PenMarksPhone, PenMarksPortrait, PenMarksTablet, PenWeb2, PenStates "Ink hidden").** One row per block she wrote on,
  "Your ink · <section>" over a small picture of the ink as written (`InkRowPreview`, part 1's `asWritten` and
  `InkPreview`, at most 64 high), among her highlights and typed notes in the note's order: after the marks on its block,
  before the typed notes at its section's end (`marks/inkRows.ts` `withInk`, which never moves her other rows: a note
  before the first heading stays first, a highlight on a removed part stays at its block). A tap opens the block (My marks' `go`).
  The rows come from the ink the reader already holds, **not a new call**: the list loaded when the note opened
  (`GET …/ink`), the ink still waiting on the device (`useWaitingInk`, so offline ink is listed) and this visit's
  strokes (the pen's store). The summary route (`GET …/ink/summary`) is not used: it has no points, so it cannot draw
  the rows' pictures, and everything it counts is already in the loaded list. The reader is drawn again only when the
  set of blocks with ink changes (`useInkMarks`: `useSyncExternalStore` over a string of the blocks), never at each
  stroke. Ink written before its block changed is a dimmed, dashed row; ink on a block the note no longer has is "Your
  ink · no longer in the note" and opens where its card stands; at another depth, "not in your note", opening nothing.
  An ink row has **no Remove**: ink is erased on the note (eraser or lasso). The doors and the count count the rows
  ("My marks (5)", "5 marks, in reading order"), the doors only once the list has loaded (`doorCount`). On the web a line over the list says "On the web you can read your
  ink, highlight and write notes. Drawing needs the app on a phone or tablet." **"Show my ink"** is a switch at the foot
  of My marks over the typed-note field, shown while she has ink in the note (or it is off): off, the note draws none
  of her ink, cards included (`shownPlan`), and her highlights and typed notes stay; My marks still lists the rows. A
  pen touching the note, or "Draw with a finger" turned on, turns it on again (`ink/pen/showInk.ts`): an event, never
  the tools being open, so she can hide her ink with the tools open beside My marks. With the ink hidden, an eraser or
  lasso touch only shows it (it acts on the next touch, on ink she can see); a pen or highlighter touch writes at once.
  The switch reports its state on the web (`aria-checked`) and Space toggles it; its hint while off names only what
  shows the ink on that platform (none on the web). It is each doctor's preference on the device
  (`prefs.ts`, `skillrx.reader.inkhidden.v1.<doctorId>`; SecureStore in the apps, localStorage on the web), read before
  the note shows so ink never flashes on and off; turning it holds her reading place. Not a server change. Not built:
  Rx's line under an ink row ("You wrote a question. This trap answers it") needs handwriting read (no vendor yet).
  Tests: `marks/inkRows.test.ts`, `ink/pen/showInk.test.ts`, narrative `marks/inkFlow.test.ts`.
- **App: pen and touch, and the pen across the app (R1-173, behind `EXPO_PUBLIC_PEN`; boards PenTouch and PenAcrossApp,
  Decision Log D-86).** *Touch* (iOS and Android; the touch machine `ink/pen/touch.ts` and `input.ts`, pure): while the
  pen hovers over the glass (its hover has begun, not ended, and was heard of within 500 ms: `penHovering`), any other
  touch that lands is held and does nothing (no ink, no scroll, no press) until it lifts; while the pen is down, the same,
  as before. "When unsure, scroll": without the device's per-pointer answer (iOS, the web, an older build) a pointer is
  the pen only by its own report (it landed alone) or the pen's hover where it lands; a pointer reported as the pen
  beside others is a finger. That rule is on only once the pen's hover has been heard on the note (review H1): where the
  device gives no per-pointer answer and no hover is heard (an iPad without Pencil hover, Android without the
  `PointerTool` module), the reported type decides as before R1-173, so a pen beside a resting palm still writes; a
  touch that starts where the pen was hovering is the pen's own landing and is not taken as a resting hand (`restsAt`,
  review M2). A finger's stroke under 3 mm (19 dp) across and down, with the pen or highlighter in hand,
  is thrown away, not saved (`strayDot`). Each time the pen is followed the machine says so (`pen`): on a tablet "Draw
  with a finger" turns off (`penUsed`; the tools stay open), and the device remembers a pen was used
  (`prefs.ts`, `skillrx.reader.penseen.v1`, device-wide, SecureStore), so the Aa row reads "Off on this tablet: a pen has
  been used here. Turn on to draw without one." (`fingerLine`). A phone, or a tablet that has never seen a pen, keeps
  "One finger draws, two scroll". *Across the app* (phone, tablet and web; the web reads, never writes): My marks has
  chips All, Ink, Highlights, Notes over the list (`marks/filter.ts`; a lit row puts it back to All); a recall card's
  back shows her ink on the card's source block under the answer, read-only and as written, "From the note:
  <section>" (`recall/cardInk.ts`, `inkReads.ts`, `useCardInk`: the note's `GET …/ink` once per topic while recall is
  open, asked by the recall screen as the card shows; whether a card shows ink is decided at the reveal, so ink that
  arrives later never pushes the rating buttons down (review M3); with the pen on the source block is read at every
  size, `useCardSource`), with the card's own "Open in note" going to that
  paragraph; nothing when the card has no source block or no ink there. A Library part's note rows show a pen and the
  number of parts of the note with her ink (`library/inkCounts.ts`, `useInkCounts`): today from each opened note's
  `GET …/ink/summary` (`blocks.length`), three at a time, kept a minute per doctor, asked again when the Library comes
  back into view, and at once for a note whose ink the server has just kept (the ink saver says so, `save/saved.ts`;
  review M4: the old count shows until the new one lands, and a note she wrote in is asked about even if a cached list
  still calls it new); **server change wanted** before
  the switch comes off: one per-doctor call for every note with ink (for example `GET /v1/learning/ink/topics` →
  `{ topics: [{ topic, blocks }] }`, from `ink_strokes` grouped by topic and block, counting what shows), so a part of
  many read notes is one call. Today shows no ink (checked by the narrative test). Search for handwriting waits on the
  handwriting-to-text decision. Margin notes (their rows, chips and the card's margin note): R1-174, below.
  Tests: `ink/pen/touch.test.ts`, `ink/pen/input.test.ts`, `marks/filter.test.ts`, `recall/cardInk.test.ts`,
  `library/inkCounts.test.ts`, narrative `ink/acrossFlow.test.ts`.
- **App: margin notes (R1-174, behind `EXPO_PUBLIC_PEN`; pen margin boards Main, MarginPortrait, MarginPhone,
  MarginPhoneOpen, MarginWeb, Decision Log D-86; server R1-183).** *Writing* (a tablet only; phones have no margin): a
  pen or highlighter stroke that starts outside the column, beside a block and on no block's ink origin (a wide table
  running into the margin keeps its own ink), is a margin note: its block is the block whose ROW holds the start's
  height (a row is the block's whole view in the column, the space under it included, so a gap is the block above's;
  above the first block, the first), x from that column edge, y from the row's top, `side` set, bounds
  `inkMarginBounds(side, column width)`, no `blockWidths` entry (`ink/pen/margin.ts` `marginOf`, `commit.ts`,
  `stroke.ts`). A stroke starting in the column is column ink as before. The
  margins carry no lines and no hint (they went with the floating bar, R1-268; board ReaderSidePen). The
  block a margin stroke is being written beside shows a thin teal line at its edge. *Reading* (phone, tablet, web): the
  plan puts a fitting stroke with a side in `margin` by block, never in a card or over the words, at any frame and on
  the web (`inkFrameMatters`; a changed block dims it with Delete and Keep it, as any ink; a stale list cards it). Each
  block's row layer (`ink/MarginInk.tsx`, laid over `BlockView`) draws a side's notes at their distance from the column
  edge and the block's top where the seam's margin (`ReaderLayout.marginLeft`, `marginRight`, the room beside the
  column inside the note's view) holds the side's whole reach (a note that runs across the column also needs the far
  margin to hold its part there); else that side folds into a tab at the paragraph's right edge, beside its first line
  (at the left edge when only the left side folds beside a right note in place) (`ink/margin.ts` `foldMargin`); a phone
  folds all. The tab opens, on a
  tablet and the web, a card under it: "Margin note", the ink as written, why it is folded (upright: "Written on this
  tablet held sideways. Turn it to see it in the margin." only for ink written on a tablet of this platform, else the
  other-frames tablet line), Edit with the pen (a tablet: opens the tools and shows that block's notes in place,
  unfolded and moved just onto the screen with the page behind them, while the tools are out, so the eraser and the
  lasso reach them; they fold again when the tools close) and Close (focus goes back to the tab); on
  a phone, the sheet: the paragraph's first words, the ink, "Written on your tablet, <day>. Phones show margin notes
  here; the pen writes margin notes on a tablet.", Next note (the next folded note in the note's order, round) and Done.
  The web shows notes in place read-only, with "Written on your tablet" under the pointer or the keyboard's focus; only
  the note's part in the margin takes the pointer, so words under an arrow stay clickable. A screen reader hears a note
  in place as "Your margin note. Written on your tablet". With the tools out, a pen tap on a tab opens it. An open note
  that unfolds (the tablet turned) closes. *Across*: the eraser and the lasso meet the notes standing in place (never
  a folded one, except the block opened with Edit with the pen: `marginInPlace`); My marks lists a block's margin notes as
  their own row, "Margin note · <section>" (`ink:margin:<block>`), after its ink on the page and in the Ink chip; a
  recall card's back and every as-written preview place a note beside the column it was written at (`placeLine` →
  `placeMargin` at `frame.width`); the Library's count is of parts with ink (the summary's `strokes` already include
  `margin`). *Saving*: a 400 on a change is final as any 4xx (the queue never blocks); one carrying a side is logged
  `READER_PEN_MARGIN_REFUSED` too: what a core from before R1-183 answers. Deploy the core with R1-183 first; **no pen-on
  app build from before R1-174 goes past staging** (it reads a margin note as column ink and would draw a right note
  over the paragraph's words at the same frame). Tests: `ink/margin.test.ts`, `ink/pen/margin.test.ts`,
  `marks/inkRows.test.ts`, `packages/ui` `readerLayout.test.ts`, narrative `ink/marginFlow.test.ts` (write in the
  right margin → saved with its side → beside its block upright, folded, on a phone and the web → My marks → erased;
  and an older core's 400).
  *Delete* (R1-177, D-87; boards DeleteCard, DeletePhone, DeletePhoneDone): the tablet's folded card and the web's card
  carry Delete in red at the left of their foot, the phone's sheet at the right of its title. It takes the whole note (the
  card's strokes) at once, with no question first, closes the card, and the reader's line says "Margin note deleted"
  with Undo for about 6 s, as Remove in My marks. In the apps it is one erase in the note's `PenStore`, as an eraser
  sweep (saved by the pen's saving, drawn gone at once with this session's strokes too; Undo is the store's while
  nothing newer was done). On the web, which never writes ink, it is one erase through the same ink queue as a card's
  Delete (`NoteInkSource.erase`), and Undo sends that change again undone at step 2 (the contract's Undo; offline it
  takes the waiting erase's place, and the note is drawn again at once: the undone erase is forgotten from the held
  waiting ink, `forgetErased`). Undo pressed before a failed Delete has settled sends nothing (the note was never
  deleted). After Delete, focus goes to the line's Undo when it was pressed from the keyboard, else where a card's
  Delete sends it (its tab is gone). Ink on the page is still erased with the pen. `ink/useMarginDelete.ts`,
  `ink/marginDelete.ts`; tests `ink/marginDelete.test.ts`.
  *Ink rows show the words under the ink* (R1-178, D-88; boards MarksInkTablet, MarksInkPhone, MarksInkWeb): an ink row
  on a paragraph is a crop of the page, the block's words laid out at the width, size and text scale she wrote at (so
  they break as they did) and drawn at the row's 14 (13 on a phone) with her ink at the same scale: the lines the ink
  touches plus one faded line of context, at most three, long lines fading out at the right (`marks/inkCrop.ts`,
  `marks/InkCrop.tsx`). A margin note row is the paragraph's first lines on the left 66% and the note on the right 34%;
  picture ink is the picture cropped round the ink ("Your ink · Picture · <section>", `PictureCrop`); changed ink is
  dimmed with "Written on an earlier version of this paragraph. Open it to see it as written." under it. A screen
  reader hears the words under the ink ("Your ink on: two separate blood cultures"). Other blocks keep the ink-alone
  preview. Ink is painted (and a picture loaded) only for rows near the list's view.
  Review fixes: the row shows the part of the lines her ink is on (`cropX`), faded where words are cut; the type size is
  the reader's layout class (`readerColumnIsPhone`), not the frame's device; the words are the reader's runs (play chip,
  missed-concept dot, page ref: `pageRuns`, `blocks/runText.ts`); a crop is drawn only where the reader's own as-written
  test says this device lays the words out as she saw them (`inkRowView`), else her ink alone (the web shows px ink
  alone); ink from other frames shows alone under the crop; changed ink is read out as on an earlier version. Rows are
  memoized and canvases far from the view are let go.
- **A call is a record** (`highlight_batches`). The same id and body again answers from the stored outcome and
  writes nothing; a highlight removed since is in neither list. The same id with another body, or another doctor's
  id, is `CONFLICT`. The check for a call sent again comes before the minute's limit and before the ask is looked
  up, so a retry never fails for a reason its first send did not have.
- **Undo is final.** `DELETE …/batches/:batchId` removes what that call added and marks the call undone; sent before
  the call has arrived it leaves a record, so the call then writes nothing. An undone call sent again answers
  `{ kept: [], dropped: [] }`, however late: the record of an undone call is never purged. Another doctor's id:
  nothing happens. Removal is outright: there is no restore, and a highlight that no longer fitted and that the call
  replaced does not come back with the Undo (it was not drawn). The record of a call that stands goes after 30 days,
  at the doctor's next write; sent again after that it is a new call (what it kept is then `already` there, and
  only a highlight the doctor removed one by one since would be made again).
- **For the app.** A batch id is spent once used: after a 409, or a reply in which every mark was dropped, a new
  attempt needs a new id. An empty reply does not mean "undone" (a call whose highlights were all removed since
  answers the same). A call sent again is answered also when the note is no longer live, with `fits: false`.
- **`origin: rx`.** `turn` must be the doctor's own ask about this note (400 `VALIDATION_FAILED` on `origin.turn`
  otherwise). The marks are not compared with the answer's marks: the record is the doctor's own data. Rx's line
  for a mark (`label`) is kept only with `origin: rx`, trimmed; an empty one is not kept.
- **Limits.** 300 highlights in one note for one doctor (`HIGHLIGHTS_PER_TOPIC_MAX`), 20 marks a call. Never an
  error: what fits under the limit is kept in the order sent and the rest are dropped with `limit`. Highlights her
  eraser hid are not counted (Pen part 5b). Highlights that
  no longer fit are not counted (they are not drawn, and there is no screen yet to remove them from): content is
  asked which those are only when the write finds the note near its limit. Rate: ink's weighted bucket, each mark kept
  and each removal costing as one ink change (100; 30,000 a minute, burst 300,000; Pen plan N-M6), so the pen's
  queued word marks flush at the pace its strokes do (`RATE_LIMITED`, `retryAfterSeconds: 60`). The Undo of a call the server has is never refused for it; an Undo of an id it has never
  seen writes a record, so that one is counted.
- **Concurrency.** Every keep, Undo and removal of one doctor runs under their advisory lock (namespace 2401), so
  the limit, "already there" and "sent before" are still true when the rows are written. The call's record is
  written before its highlights: another doctor sending the same id at the same moment waits on it and gets
  `CONFLICT` with nothing written. Two devices: device 2 keeps the
  places device 1 kept (`already`), device 1 then presses Undo, and they go on both.
- **A republish between content's answer and the write** is harmless: the list judges against the live version.
- Logs: `HIGHLIGHTS_KEPT` (origin and counts, no places), `HIGHLIGHTS_UNDONE`, `HIGHLIGHTS_CONFLICT`,
  `HIGHLIGHTS_RATE_LIMITED`.
- Tests: `domain/highlights.test.ts`, content's `service/place-read.service.test.ts` (the print is pinned),
  `packages/contracts/src/highlights.test.ts`, and the narrative `test/highlights.integration.test.ts` on a real
  Postgres; the erasure table map names both tables. 41 wrong builds (the builder's and the reviewer's) each make a
  test fail.
- **Known limits.** (1) A word added before a ranged highlight in its paragraph, in a later version, hides that
  highlight (`fits: false`) until moved words are looked for; content keeps every version, so that can be built
  without storing words. (2) No colour on a highlight (the boards give the highlighter none). (3) The list is per
  note; My marks across notes is not built. (4) Closed by R1-52: Ask Rx no longer refuses a selection in a block the reader shows to a doctor whose
  segment the topic does not serve.
  (5) A highlight on a whole table cell follows the column's number, not the column: after a version that swaps or
  inserts a column it still fits, on the cell now at that number (rows, items and nodes have ids; a cell has none).
- **For the app and design (not decided here).** The boards have one state for Keep them ("marks kept", toast
  only). The wire can also say: some marks dropped, all dropped (`noteChanged`), `limit`, the note withdrawn (404),
  every mark `already` (Undo then removes nothing), and for the doctor's own highlighter a reader left open over a
  republish. Sent to the main build and the design thread, 13 Dec 2026.

## The website's demo (R1-90, ADR-0021)

A visitor to skillrx.app, with no account, types a question about one line of one note and Rx answers it. This is the
only public route that spends model calls, so everything about it is a limit. Contract:
`packages/contracts/src/public-site.ts` (`ASK_DEMO`, `AskDemoBody`, `AskDemoResponse`, `routes.publicSite.askDemo`).
Code: `http/ask-demo.controller.ts`, `platform/website-key.guard.ts` (shared with the waitlist, ADR-0022), `service/ask-demo.service.ts`,
`service/ask-demo.scheduler.ts`, `domain/rx-demo.ts`, `repository/rx-demo*.ts`.

| Route | Behaviour |
| --- | --- |
| `POST /v1/public/ask-demo` `{question, visitor, ip?}`, header `x-website-key` | `{state, answer, notInNote, left}` (200, `no-store`). `state` is `answer` or `notInNote`; `left` is what this visitor has left today. Never `reading`: the site waits for the answer (the model has 8 s; the site allows 15). |

- **Who may call.** Only the website's own server: the header must be one of the accepted `WEBSITE_API_KEY`s (two may
  be set while the key is changed), compared in constant time. A wrong or missing key: `401 UNAUTHENTICATED`. With no
  key set on the API the route is **off**: `503 DEPENDENCY_UNAVAILABLE`, whatever is sent. The key is set on an
  environment only when ADR-0021's release conditions hold.
- **What is asked about** is fixed: `ASK_DEMO` (the note, the block, the character range of one sentence, resident
  depth). The body carries no topic and no anchor (an extra field is `VALIDATION_FAILED`). The site shows that
  paragraph from its own stored copy, so the server checks that the live note still reads as `ASK_DEMO.selected` at
  that range. While it does not (the note was republished with other words, or withdrawn) the route answers
  `503 DEPENDENCY_UNAVAILABLE`, counts nothing, and logs `ASK_DEMO_NOTE` (an error): `ASK_DEMO` and the site's copy
  are then updated together. A read that fails (the database is down) answers the same 503 and is not held. The note is read at most once a minute per process, so for up to a minute after a
  republish the reading already held is what answers.
- **What Rx reads.** That note alone (`GroundingReadService.open`): the selected line first, its neighbours, then
  the rest, as for a doctor. No search of other notes and no embedding call. One model call a question
  (`GroundedAskService.ask`, logged as purpose `ask.demo`), checked for grounding exactly as a doctor's answer is.
  The reply has 1,024 output tokens (`DEMO_MAX_OUTPUT_TOKENS`, thinking included; a doctor's has 4,096), because the
  day's ceiling counts calls, not tokens: a reply cut short is a failed call.
- **The answer** is a doctor's answer without marks (`domain/rx-demo.ts`, `demoReply`): `marks` is empty, every
  `mark` is null, a label becomes its text and a clip is dropped, because the site shows one paragraph, not the note.
  Sources stay. `notInNote` is the model's own "the note does not give that"; an answer that could not be kept as
  resting on the note reads "I can't answer that from this note without guessing." Both count: a call was made.
- **The shares of a day** (an India calendar day, midnight to midnight), counted in `rx_demo_counts`:

  | Share | Most | Past it |
  | --- | --- | --- |
  | One visitor (the site's cookie id) | 3 (`ASK_DEMO.perVisitor`) | `429 DEMO_LIMIT`, `cap: 'visitor'`, `left: 0` |
  | One address (an IPv4 address or an IPv6 /48, platform's `ipKey`) | 30 (`DEMO_PER_ADDRESS`) | `429 DEMO_LIMIT`, `cap: 'shared'` |
  | Everyone | `ASK_DEMO_PER_DAY` (env; 500, Benson's choice, D-66) | `429 DEMO_LIMIT`, `cap: 'shared'` |

  `DEMO_LIMIT` carries `left` (the visitor's own, untouched by someone else's cap), `cap` and `retryAfterSeconds`
  (to midnight in India; also the `retry-after` header). The site shows its stored example on either cap.
- **Counting is exact and a refusal is free.** One short transaction raises the three rows in the fixed order
  visitor, address, all, each only while it is under its cap (an insert-or-update that takes the row's lock); if one
  is full the whole transaction is rolled back. So ten questions sent at once by one visitor are three answers, and
  a refused call costs nobody anything. The model is called after the transaction, never inside it.
- **The day's total counts calls made and is never given back**: it is the cost ceiling. The address's share is not
  given back either. When the model fails (slow, down, its code throws, or its reply cannot be shaped and sent) only
  the visitor's count is given back, on the day it was taken, never below 0, and the route answers
  `503 DEPENDENCY_UNAVAILABLE`.
- **Before the database.** In this order: no `ip` in the body is `DEMO_LIMIT` with `cap: 'shared'`, `left: 0` (no
  address, no call: without it a visitor could take the whole day by clearing a cookie); more than 6 questions a
  minute from one address is `429 RATE_LIMITED` (`retryAfterSeconds: 60`); the note check above; and more than 3 demo
  calls in flight in this process is `503 DEPENDENCY_UNAVAILABLE`, so the demo cannot use the model quota doctors'
  own questions need. None of these counts anything. These three are per process (a guard, not an authority).
- **The address is the site's word.** The site sends the visitor's address as its trusted proxy hop wrote it, never a
  header a browser can set, and nothing when it does not know it. If the site sent its own proxy's address for
  everyone, the demo would stop at 30 a day: the website's probe after each deploy checks this.
- **Nothing a visitor types is kept.** No question, answer, visitor id or address is stored or logged. The counts
  sit under HMAC-SHA256 hashes whose key is derived from `JWT_SECRET`, the label `ask-demo` and the day, so a day's
  rows cannot be matched to the next day's, and changing `JWT_SECRET` starts the day's counts again. Yesterday's
  rows count nothing today, so a day's rows are deleted at the first hourly tick after its midnight in India
  (`AskDemoScheduler`, on unless `ASK_DEMO_PURGE_ENABLED=false`; it runs whether or not the route is on): a row lives
  a day or so, inside the 2 days the privacy policy gives (section 4).
- **Logs** (never a question, an id or an address): `ASK_DEMO_ANSWERED` (state, latency, the day's count),
  `ASK_DEMO_FAILED` (the failure code), `ASK_DEMO_LIMIT` twice a day at most (a warning when four fifths of the day
  is used and when all of it is), `ASK_DEMO_NOTE`, `ASK_DEMO_PURGED`, `ASK_DEMO_PURGE_FAILED`, and the model's own
  `AI_CALL` with purpose `ask.demo` (tokens, for the cost).
- **Known limits.** (1) The in-flight and burst guards are per process: with N replicas, N times as many. The caps
  that cost money are in the database. (2) With the model key unset (`AI_NOT_CONFIGURED`) a question still uses the
  address's and the day's count, though nothing was spent. (3) A visitor who clears the cookie gets 3 more, inside
  the address's 30 and the day's total. (4) The site answers its own suggested questions from stored, reviewed
  answers (ADR-0021 §7): they never reach this route, so `ASK_DEMO` holds no suggestions. (5) While 3 calls are in
  flight, a visitor who has used their 3 is told "busy" (503), not `DEMO_LIMIT`: the in-flight guard comes before
  the database. (6) A visitor can steer the words of `notInNote.missing` (checked only for numbers it invents), so
  the site shows the reply as text, under the question that was asked. (7) Someone holding `JWT_SECRET` could try
  every IPv4 address against a day's hashes: the hashes are personal data (ADR-0021 §5), not anonymous. (8) A call
  that runs past the model's 8 s gives the visitor's count back, so one visitor can cost their address up to its 30.

## Clients

The reader (`apps/learner/app/topic/[slug].tsx`, R1-04) loads the topic (`content`) and this state together; restores
the position by putting the saved block on the same reading line that decides the current block (from block heights,
which stay current on the web), again as fonts and layout settle, until the doctor scrolls; saves nothing until the
doctor has scrolled; then saves it (debounced, and at once on close, tab hidden or app backgrounded) as the doctor scrolls; posts each answer with a fresh `attemptId` and keeps the pick
on the device until the server answers; and shows the server's verdict and the explanation. "Still confused?" is
offered once `misses` on a question reaches two.

**Listen in the reader** (R1-161, app part 1 of R1-25; boards Listen*, D-50; `apps/learner/src/reader/listen/`). Off
unless the build sets `EXPO_PUBLIC_LISTEN=1` (staging; production once R1-162 merges and P2b's gate passes). The reader bar's Listen
(Listen · Contents · Aa) starts at the first sentence of the first block whose top is in the reading area, never at a
section the doctor scrolled past; a section in view that is not recorded passes on to the next recorded one ("This part
isn't recorded yet" when none is). It reads content's manifest (`GET /v1/topics/:slug/listen`, again when the note's
version changes) and plays each recorded section's file in turn to the note's end; the sentence being said is tinted
(also inside marks and highlights, on headings, and on a case's later steps and reveals) and the page follows it until
the doctor scrolls away ("Back to the reading line"); with reduced motion it steps, never glides. **Holds:** at a quick
check the voice pauses and the check is answered on screen as ever (spoken answers are P5). A case's reveal (`reveals` /
`reveal` on the manifest's sentence) is never said before the doctor's turn: the voice waits just before it until its
question is answered (the voice then goes on by itself) or play is pressed; no time update and no ±15 s crosses an open
reveal, and a skip back into one lands at its start. When the voice says a reveal, "What happened next" opens on screen.
Rx's strip taking the phone's foot pauses the voice (one voice at a time). Ask on the player opens Ask Rx on the
sentence just read, with its `RxAnchor`.

**Listen in the reader, part 2** (R1-162; boards ListenCheck*, ListenStates2, D-50). *The meter:* while the voice
plays, the reader's beats are billing's `listen` beats at the block being said, by the clock with no "moved lately"
rule (`meter/beat.ts`); the seconds of one kind go as their own beat before the other kind counts. When the topic
meter's `warnInSeconds` is 0, Rx says "five minutes left" once a reading day (the phrases file's `fiveLeft` when it is
recorded; the bar's line "You have five minutes of free reading left today." always; the day is kept on the device).
At the limit the voice stops where the server's `listenStop` says (`listen/stop.ts`: the end of the block, or of its
section), says `limit` when recorded, and Listen ends on its limit card (Back to Today | See plans); the page following
the voice does not open the plans meanwhile. *Checks:* at a quick check the bar becomes the check's bar (Rx's line ·
Skip · Show answer · Stop listening); Rx reads the question's own file (`stem`) when it is recorded. A tap answers it
as in reading (Sure / Guess). A spoken answer would be said back (`confirm.<key>`, "B, colonoscopy?" · Yes | Not what I
said; two misses and the question waits in the note) and sent as `source: voice`, `confidence: unasked`; **no speech
recogniser is installed**, so the recogniser port (`listen/speech/port.ts`) is bound to the "not available" adapter
and every check is answered by tap ("Tap your answer. I'll wait."). After an answer Rx says `right` or `wrong.<key>`
and reads on. Show answer shows the right option in the bar, records nothing, and waits for play. *Resume:* the place is
saved (`PUT …/listen-place`) at each section change, about every 30 s, on pause, stop and background, with `finished`
at the end of the last section; the note's top offers "Resume listening from <section>" from `state.listening`, and a
tap listens on from that sentence (its section's first when the sentence is gone). *The end:* "That's the note", the
minutes listened (the device's count, v2 L8) and the checks right of the checks the voice asked, Back to Today | Finish
topic (the finish accepts the listen place). Not yet: the lock screen and screen-off play, a recogniser, Watch later (P6),
Today's resume line (P7), the "spoken" label and "Heard" mark on the question card.

*After review (R1-162):* a beat that failed is sent again on every tick, also across a change of kind (`meterTick`), and
listen seconds count by the wall clock between ticks (a hidden tab's throttled timers), capped at the server's 60 s a
beat. The stop mirrors the server's `mayRecordAtListen`: the later of the stop block (or, with `section`, the end of its
section) and the furthest block reached; while Listen is on or its limit card stands, the page stays as it was laid out
when Listen began (the whole note, if no limit was reached yet), growing only to that stop and the block the voice was
in, so it never cuts what was said or jumps; the limit card is the only end then (the reader's own stop and See plans
step aside, their room kept). While Listen is on or its limit card stands, the
plans never open by themselves: a limit or a 402 (a listen-place save, a position save, an answer) ends Listen on its
limit card ("…stopped at the end of this section", or "…of this paragraph" under the default block rule), which offers
See plans. An answer given while listening shows its verdict and reason in the note as any answer does; the bar says the verdict with its
takeaway ("Right. <first memory cue>" / "Not quite: it's B. <why it's right>"). Show answer closes that question for answering in this visit. The bar reads "Listening" with a pause control
while Rx speaks (a phrase, a stem, a verdict); pause stops Rx and the voice then waits for play. Nothing is saved before
the first sentence has played; in the last free minutes the place is saved at every block. "Resume listening" shows
"<section> · N min left" (the reader head's figure, one source) at the note's top and, when the note opens further down, over the foot. Listen's end card
replaces the note's own end block (its room kept, so the page does not move); a scroll at the note's foot with the line
below the reading line is the page's, so "Back to the reading line" does not flash before the end. The end card shows a failed Finish with Try again, honours a topic finished before, and can be
closed. "N minutes listened" is counted on the device per note across visits (reset when Listen starts from the top);
"N of M checks right" counts the note's answers to the checks the voice asks, including answers given before Listen.

**The words and what stands beside them on a phone** (R1-267; ADR-0035; it replaces the mark lane of R1-78). The note's
words run from gutter to gutter, 20 to 370 at 390 wide. The margin tick and dot and Rx's numbers stand in the gutter at
every size (`besideWords`: 21 to 24 left of the words where the gutter has the room, else in its middle). A box is as
wide as the words and has its own padding. Two things run past the words, edge to edge on a phone: a question's band
and a table's rows. What is drawn inside another box (a quick check in a case's step) stays in it (`InsideBox`).
A pearl stands between two rules and a mnemonic under its label, with no box; a trap and India keep theirs.

**A question is answered in place** (R1-267; ADR-0035 §7; boards ReaderPhonePick, ReaderPhoneAnswered,
ReaderSideAnswered; `QuestionBand`, `QuestionCard`, `QuestionVerdict`). A tinted band with the options as ruled rows,
the same for the warm-up. A pick tints its row and asks "How sure are you?" under the options, with Guessing and Sure.
The server's verdict takes their place: "Not quite. It's B.", why B is right, and one link to the rest ("Why A felt right,
and more"; after a right answer "The clue and the other options"). Nothing opens by itself. The link opens the
explanation's tabs as the sheet, or in the margin beside the question where there is one, on what she has not read yet. After two
misses "Still confused?" stands beside the link and its short lesson opens in the band. As the verdict comes the keyboard
and the screen reader go to it, and the page does not scroll. A right row wears a tick, a wrong pick says "Your answer"
in amber; a screen reader hears both in the option's name (`optionSaid`).

**A table on a phone** (R1-267; board ReaderPhoneTable; `TableRows`). A table whose first column names its rows, with
three or more columns or words wider than the column, is a row per thing, edge to edge between lines: its name, then its
other columns under it. One line over the rows says what they are ("What you see, then mechanism", `rowsHeading`). Where a
row could then be misread, each value carries its column's name instead: more than two of them, a blank one, or columns
named for the things compared (measles beside rubella). A table of independent columns stays a grid.
A table drawn outside the reader (Search's opened result, Library › Saved's pane: `SectionWords`) is given the width it
has (`TableView` `room`): no wider frame, so it fits there or scrolls sideways with the reader's fade and "Swipe for
more"; rows or a grid are still chosen by the window's class (R1-148).

**Rx's number stands beside the note** (R1-79; board ReaderLayout rule 2, and the design thread's ruling of 14 Dec
2026 that makes it one rule at every size; `rx/lane.ts`, `rx/useLane.ts`, `RxMarkStart`, `rx/useMarkLines.ts`,
`RxLaneNumbers`). No number is drawn inside a line of the note. Each block measures where its marks' first lines are
against its own top, each time it is laid out. At every size and beside every
block the number is 16 across in the gutter (`besideWords`), level with the first marked line; where the reader's
own tick or dot has that place it steps down under the number (`markDrop`), and it starts under the
numbers of a box's own ring when Rx marks the box whole as well (`ringFoot`). Two numbers on one line: the second goes under
the first; numbers never overlap each other or the reader's mark. A tap on a number makes it the step Rx shows, and a
screen reader hears it with the words it marks ("Rx's mark 2, “salmon rash”: show this step"). A mark begins at its
first word: a range that opens on a space is cut there (`cutSpans`). **How the line is found differs by platform.** On
the web the line carries an anchor that takes no room, a run of its own holding a word joiner, which stays on the line
of the mark's first word and is measured as an element. In the apps a run inside a text is not a view and cannot be
measured (nor can a view put inside one: the new renderer answers zero), so the text that holds the part reports its
lines (`onTextLayout`), the mark's line is found by counting characters (`startsOf`, `lineOf`), and that is added to
the text's own place on screen; the same measure lets Rx bring the mark itself to the reading line in the apps, where
it used to fall back to the block. Known: **the apps' path is written from the platform's documented behaviour and
has not run on a device**; until it has, a number missing or a line off in the apps is the first thing to check. In
the apps a mark on words of a heading or of an algorithm's step (`Anchored`, a run inside its caller's text) has its
tint and line but no number beside it. On Android the number is outside its block's own view, as a margin mark is.

**The reader's frame on a tablet and the web** (R1-268; ADR-0035 §5; boards ReaderSide, ReaderUpright, ReaderUltra*,
ReaderWeb; `packages/ui/src/readerLayout.ts`, `SideSlot.tsx`, `readerMove.ts`). One column, 672 wide at 20/32, however
the window is held. With room for it (from 1052 wide) a margin of 224 to 440 stands 52 to the right of the words, and
the words start near the left edge (72 in, or 48 right of the list) and stay there whether or not anything is in the
margin. Without room the column is centred. The section list is beside the note only where the margin fits as well: from
1308 wide on. So most tablets on their side open with the contents closed, and Contents
opens the drawer. The trust line is drawn in the note only where no list is beside it (`listBeside`).

**What the margin holds** (`reader/beside.ts` `besideBlocks`, `useBeside`, `Beside`): a mnemonic, level with the block
it follows; the further explanation of a question she has answered (`QuestionMore`), level with its verdict; pen notes;
and Ask Rx or My marks take its place while open. A question and the pearl before it always stay in the text. A mnemonic
with her ink on it stays in the text, and where her pen's note has the margin beside a question the explanation stays
behind its link (`takenBeside`); what she writes while something stands in the margin never moves it. With no margin a mnemonic is in the text and the explanation
opens as the sheet; there is no explanation panel any more. A screen reader meets a thing in the margin after the block
it stands beside.

**Tables** have no frame: lines only, the words at body size, 20 past the column on each side beside a margin, to the
screen's edges on a phone and on an upright tablet with no margin. One wider than that scrolls sideways. Its width does
not change when a panel opens.

**A panel never narrows the note** (R1-81; board ReaderLayout rule 3). Ask Rx's panel is 440, down to 336, from 1072
wide; held upright it is the docked card, and below that the sheet. When it opens the list and the margin give way and
the column moves, but no line is wrapped again; the line she is reading is held through opening and closing (`heldFor`,
`anchor.ts`), also where a mnemonic goes back into the text and out again. The list, the note and the panel move
together in 250 ms (`READER_MOVE`): each side slot's width moves and what it holds slides with it, and the bar's title
moves with the column (`useReaderMoved`). A window resized or turned is a cut (`useReaderCut`), and so is every change
with reduced motion. While a slot slides away it takes no touch and no key (`inert` on the web) and a screen reader
skips it; if the keyboard was in it, it goes back to what opened the panel, else to the note. Not run on a device.

**The reader's bar steps away as she reads** (R1-266; ADR-0035 §4; boards ReaderPhone*, ReaderUpright*;
`packages/ui/src/readerBar.ts`, `useReaderBar.ts`, `ReaderBar.tsx`, `ReaderTopBar.tsx`, `useReaderHead.tsx`). The bar
lies over the note, 48 on a phone and 56 on a tablet and the web, taller with larger text. It goes after 12 points down
and returns after 12 up from where she turned, or on a tap nothing else on the page took. A thin line stays: the note's
sections, each as long as its minutes, filled as far as she has read. Nothing in the note moves as it goes or returns.
It stays at the daily limit, while the contents are open, for TalkBack and VoiceOver, while the keyboard is in it, and
wherever the list or a panel stands beside the note (its buttons are theirs), and while the pen's tools are in it. Away, the web's Tab still reaches it and
brings it back. The reader's own scrolls (her place put back) never move it (`usePosition.onScroll` answers whose scroll
it was). **One frame:** `ReaderScreen` hands every scroll, height and measure to the reader from under the bar, the strip
and the phone's pen tools (`ReaderScroll`), so a place in the note is one number with the bar there or away.
**Its words** (`barWords`): as the note opens, its name and "14 min" or "7 min left"; once she reads, the section and
"2 min here, 6 in the note", and in the last section only what is left. Bar, line and contents take their numbers from
one place. At the limit it reads "Back at 4 am" over the note's name; listening, "Listening" or "Paused".

**Opened at her place** (`useOpening.ts`, `StoppedHere.tsx`): the block she stopped in stands just under the bar with
"You stopped here" over it, or its section's heading when that is the block before it. The line covers the end of what
came before, takes no room, and fades as soon as she scrolls. It is not said in a finished note, nor for a note opened at a card or
the listen place. A saved block her depth now hides opens at the next one she sees (`placeShown`), as the Library counts
it; the furthest block reached gives the last one she sees before it (`reachedShown`), never one she has not reached.
**The note's head:** title, one trust line whose tap lists the sources, and the warm-up as one row until she takes it
(`WarmupRow`). **Offline** is one quiet line under the bar: "Offline. 2 answers waiting to send."

**The end of the note** (R1-266; ADR-0035 §4; boards ReaderPhoneEnd, StateFinishFailed; `useNoteEnd.ts`, `noteEnd.ts`,
`NoteEnd.tsx`, `NextUp.tsx`): reading to it finishes the note. It counts on her own scroll, with the last block's foot in
view for a second, no voice reading, and at least a fifth of the note's minutes spent in front of her on this device,
over every visit (`readToEnd`, `useReadSoFar`): a note flung to its end and opened there again still asks. Otherwise the
end offers "Mark as read". A note finished before reads "Read" and is brought up to date by itself, never asked. She stays
on the note: "Read, 4 of 6 right" (the server's `summary`), when the missed checks come back (cards are due the day after
the answer and the sure ones lead, so "tomorrow" is said only when all were answered in this visit; else "in recall"),
and "Go back to the 2 you missed". A check answered after the finish is counted again (`GET …/summary`). Under it, what `GET /v1/today` offers now, never this note, with its minutes: "Read
next" and "Done for now" (Today). A doctor's first finish ever offers "Continue" to the first win instead, and Back goes
there too, waiting up to 2.5 s for a finish on its way (a phone's own back gesture does not; Me → Notifications sets the same reminder). A finish that fails says
"Couldn't save that you finished" with Try again, and is sent by itself when the device is back online while the note is
open; the end place is kept for the next save. Listen's end card
still has its Finish topic, which finishes and leaves.

**Text and theme** (Aa; board ReaderPhoneAa; `ThemePicker.tsx`, `textSize.ts`, `textStops.ts`): a sheet on a phone, a card
under the button on tablet and web. Text size has five stops (0.88 to 1.25; the middle is 18/28 on a phone, 20/32 on
tablet and web), over the device's own text size, kept on the device. `Rich` grows every run of the note; a plain `Text`
of the note uses `useGrown`, and anything measured by the words' size uses `useNoteScale`. Her line stays where it is as
the size changes. Ink written at one size shows in a card at another, as with the device's size (`INK_LAYOUT`; My marks
draws older ink at the sizes it was written over). "Match this device's dark mode" is on until she picks a page. My marks
is in the contents, no longer here.

**The Contents list and its one button** (R1-82, redrawn by R1-266; boards ReaderPhoneContents, ReaderWeb; D-50;
`SectionList.tsx`, `SectionRow.tsx`, `ContentsDoor.tsx`, `packages/ui/src/useContents.tsx`). Each section by name, with a
teal tick once read, "2 min left" in teal where she is, or its minutes, and in amber "1 check missed" for a quick check
she answered wrongly there (`missedAt`, `sectionMisses`: each check once, where it is asked, by her first answer, as the
note's end counts them). The row she is in is kept in view as she reads on and whenever the list is
laid out again. The rows scroll; at the foot are "Checks you missed" (it goes to the next one after her place, then
round again), "My marks" and "Sources", each with its count. Sources opens in place: who reviewed the note and when, the
book with its chapter, then each guideline, at most half the list's height. The trust line under the note's title is
drawn only where no list stands beside the note (`listBeside`).
The top bar has ONE Contents button, beside Aa (`readerLayoutFor(...).contents`): where the list can stand beside
the column (`toggle`) it puts the list away and brings it back, lit while the list shows, in the same 250 ms movement
as a panel (a cut with reduced motion), and the choice is kept on the device (`prefs.ts`, `useListHidden`); the line
she is reading stays where it is (`keepInView`). Where it cannot (`drawer`: a tablet held upright, or while an open
panel has the list's room) it opens the same rows as the Contents drawer: from the right when upright, from the left
over the dimmed note while a panel is open (`SideDrawer` `side`), where a tap on the note or on a row closes it. On a
phone, also on its side, it is the bottom sheet (`sheet`); My marks opens from it once it has gone. **The side slots and the pen's bar (R1-176, Benson's Tab S9):** the list's and the
panel's slots, and the top bar's title, move as `Animated` values only while the 250 ms movement runs and rest as plain
numbers in React's own render (`useReaderMoved`, `readerMoveStep`, `readerMoveRests` in the seam, tested). The
likely cause of the list's foot showing only its counts and My marks cut at the right, suspected and not shown: a
JS-driven layout length reaches the native view by `setNativeProps` each frame and RN 0.88 commits the resting value
only by a debounced update, and a desync there could leave Android's new-architecture frame at an older width. On the
apps each side slot logs `READER_SLOT_WIDTH` once it settles (the seam's width, the slot's and the held view's laid-out
widths, the window), so one tablet build proves or disproves it. **Turning the tablet or resizing the window holds her place (R1-175):** before the
note is laid out again, the reader takes the block at the top of the view and how far into it the view's top is
(`reader/anchor.ts`, pure, tested), and puts the view back there as the head and the blocks report their new layouts
(the trust line comes into the note upright and leaves it on its side; a block re-wrapped by a change of the column's
width keeps the same share of it above the top, while a block that grew or shrank at its foot at the same width, an
answer revealed under its stem, keeps the distance), for 2 s or until she scrolls (`usePosition`, through the seam's
`useWindowShape`; the column width is recorded in the anchor). Which scroll is hers, and when a hold starts, runs on
or ends, are pure decisions in `reader/hold.ts` (tested): a scroll event is hers only when it matches none of the
reader's last three own offsets, so a late native event for an earlier `scrollTo` does not end the hold. With the head at the
top of the view nothing moves; before she has moved, the opening place is put back as before. Her ink is not drawn
again when its layers come back the same size (the tablet reads at one 672 measure either way); where a window change
gives the column another width, the layers on screen and a screen either side are planned first and the rest a frame
later (`ink/sizes.ts`). The web takes the same path on a browser resize: the reader's scroll view turns the browser's
own scroll anchoring off there (`overflow-anchor: none`, `ReaderScreen`), so the hold, not Chromium, keeps her place,
and Safari (which has no anchoring) behaves the same. Readings the board does not draw are the design thread's of 14 Dec 2026, not Benson's
(`reviews/links-pen-listen-clip-plan-v2.md`, foot). Under an answer of Rx's, "Ask next" keeps its chips beside the
label where they all fit; where they do not, the label takes its own line and the chips start at the left edge under
it (`rx/AskNext.tsx`). Known: the foot's rows have no pen or book picture (the app has no icon set; not required);
the list's choice is read with the theme in the apps and has not run on a device.

**Ask Rx in the reader** (R1-40; `apps/learner/src/reader/rx/*`; boards AskRxSelectPhone, Rx2Suggest, Rx2Reading,
Rx2Answer, Rx2States). Every part of the note the server can anchor (`partTexts` in content's `grounding-places.ts`) is
one element holding exactly that part's runs, so a selection maps to `{block, part?, cell?, range?}` without the app
sending a word of the note: on the web from the browser's selection (`domSelection.ts`; a run drawn differently from
its stored text carries the stored text), in the apps by a long press on the whole part. What can be done with the
selection is on one dark pill docked at the foot of the note (`pill/SelectionPill`, in the reader's pill slot,
`READER_PILL` in the layout seam; D-63, which replaced the bar that floated above the words): centred on the note's
column, 30 px above the screen's bottom edge, or 12 px above whatever is docked under the note (Rx's strip, the docked
card), the same at every size. Each action is a mark and a word: Ask Rx, led by the circle Rx mark (D-58), then one
divider, then Highlight and Save section (D-65; below). On the web the pill waits while the selection is being dragged and rises
when the doctor lets go; it goes when the selection does, when every selected word is scrolled out of sight, and on
Esc (which lets the selection go while the keyboard is on the page, in the note or on the pill; Esc in a menu, a
sheet or the top bar is that thing's own). Tab from a selection goes to the pill first, and a screen reader is told
the pill has come. With reduced motion it fades in without the rise. The note keeps `READER_PILL.noteEnd` of room
under its last line, so its last control can be scrolled clear of the pill. The conversation
(`conversation.ts`, pure; `useAskRx.ts`) follows the rules above: a new `askId` for every ask and every Try again,
`parentId` = the last answered turn, polling until `RX_ANSWER_WAIT_MS` and a little more, then cancel. One ask runs
at a time (`askRunner.ts`), and an ask the doctor no longer waits for is always stopped on the server so it is not
counted: on Stop or close, when the reply to `POST /v1/rx/ask` arrives after Stop or close (a cancel sent before the
server had the ask finds nothing), and when that reply never arrives; `ask.version` against the note on screen decides "the note
changed". The frame is the layout seam's (`readerLayoutFor(...).rx`): sheet, 440 panel, 640 docked card. The app shows
no count and decides no limit: the field goes off when the server's `left` is 0 as a conversation opens, and
`RX_DAILY_LIMIT` is the server's. A note's text is not copied (D-45).

**Ask Rx opened from Search** (R1-83; D-76, option A; boards AskSearchOpen*, AskSearchAnswer*, AskSearchTap,
AskSearchStates; `apps/learner/src/reader/rx/search/*`, placed in Search by `src/search`). Rx sums up a search only
when she taps the row "Ask Rx about “…”" in the short answer's slot: that tap is an ordinary ask with no `topic`
(`POST /v1/rx/ask`, counted as one of the day's 30 when it answers), and its answer is drawn in the slot, her words
marked, with its sections as chips and "Only from your notes. Tap a section to open it.". If it could not answer the
row stays, with "Rx couldn’t sum this up just now. Tap to try again."; with `left` 0 from `GET /v1/rx/today` (or the
server's `RX_DAILY_LIMIT`) the row gives way to the day-used line. Searching is never limited. "Ask Rx a follow-up"
opens the same Ask Rx layer the reader uses, over Search (the app's light surface): a phone's high sheet; an upright
tablet's sheet held 96 from the top and as tall as the thread; on a tablet on its side and the web, Search's second
pane in place of the preview. Its first turn is the short answer, word for word, under "From your search" (the same
`askId`, so the first follow-up names it as `parentId`). With no note there is nothing to light: no numbers, Show
me, Check me or Keep; sources are grouped by note, "From <note>" over that note's chips; the reading list names each
section's note. Every answer that does not arrive reads as busy (an `unavailable` ask, a lost parent, a failed
search); the reader's "the note was updated" lines never show here. A new search is a new thread (`useSearchRx`
stops an ask still being read, so it does not count); closing the layer, a result, a note visited from a chip and a
resize keep it; leaving Search drops it. Pure rules in `searchThread.ts` (15 tests).

**Concept links in the reader** (R1-84; R1-20 part 1; boards LinkPeek*, LinkOpened*, LinkBack*, LinkStates, D-50;
`apps/learner/src/reader/concepts/*`). A run with `concept` is a link only when the note read lists that concept in
`TopicRead.concepts` (its home is live); otherwise it is plain text. Her standing (`TopicLearningState.concepts`) decides
the look (a double underline and an amber dot from two misses), the record line, and the second button: "Go to section"
when `here`, none when `homeInYourBook` is false, "Opens tomorrow" with See plans when `opensNow` is false, "Open in note"
off offline, else "Open in note". With no standing yet the concept reads as new and open. "Open in note" pushes the home
note at `home.block` with `from` (this note's title) and `depth`; the home note tints that block for a moment and its pill
goes back. "Go to section" keeps where she was (the block at the top) on a stack of five and scrolls to the home block.
The peek itself reads nothing from the server and is always free; the server decides what opens.

**Show me** (R1-48; ADR-0009 section 6a; boards Rx2ShowPhone, Rx2ShowPortrait, Rx2ShowTablet; `reader/rx/showMe.ts`,
`useShowMe.ts`, `noteMarks.ts`, `apps/learner/src/actions/*`, registry `packages/contracts/src/actions.ts`). An
answer's `marks` are drawn in the note as Rx's overlay, never as the doctor's highlights: the tint, a 2 px line and
the mark's number beside the note, level with the line the mark begins on (`RxMarked`; "Rx's number stands beside
the note", above). Marks may overlap (a quote inside a marked
cell): the runs are cut at every edge and each mark keeps its own number and words (`cutSpans`). **Words keep the
line; whole things get a ring** (R1-56; D-54; boards RxBlockRowPhone, RxBlockTablePhone, RxBlockTablePortrait,
RxBlockRowTablet, RxBlockListWeb, RxBlockStates; `splitMarks`, `ring.ts`, `RxRing`). A mark on a whole table row, a
whole table, a list, a picture, a video or a box (a Trap, a Pearl, a question, a case, an algorithm, a summary, a
lesson) changes nothing inside the block: a 2 px teal ring is drawn round it while it is the step Rx is on, 3 px
outside a block with its own edge (radius = the block's + 5), 6 px outside one that is only text (radius 14), with the
mark's number on the ring's line: beside the block's first line where it has padding, on the top left corner where
its content starts at its edge. One ring at a time: a whole-thing mark that waits (every one, before the walk starts)
is only its outlined number in the same place. A phone's table row is its card (the ring sits in the gap between
cards); a whole table's ring takes in its title line and clears it by up to 10 px, never so much that the corner
number touches the block above (`clearAbove`); a row of a real table has the ring on its own lines, 3 px outside the
frame, radius 6, and is cut at the frame where the table runs on sideways (its number then stands 4 px outside the
frame, clear of the row's name). A row's waiting number stands whole on the lit ring of its table. A mark on a row
the table no longer has (the note changed under an older answer) is shown round the whole table (`tableRings`). While
a block's ring is lit, the block's own margin mark steps aside where it stands in the lane (Rx's number takes its
place); a box that carries its mark in its label line on a phone keeps it (R1-78: the number is on the box's left
edge, the mark at the right end of the label). A
paragraph or a heading marked whole is words, as is one table cell or a list item. The ring is the last child of the
view it goes round, laid out outside it (`RxRing`), so nothing moves when it shows; it is decoration to a screen
reader, and its number is not a control. When Rx shows a whole thing the page does not move if the ring is already in
view between the bar and the strip; otherwise the block's top comes 40 px under the bar (`wholeOffset`). The view is
measured at the step itself (`usePosition.showWhole`), because the strip that starts the walk has just made it
shorter. Android
draws no line under a mark (it cannot colour one apart from the text). Flow (doctor): the answer arrives → beside the note (panel)
and under it (docked card) the marks are in the note at once with a one-row strip, "Rx is showing you · N places from
this answer · Stop"; on a phone the sheet covers the note and its header says "N marks in your note · tap a number" →
"Show me" under the answer, a number in the answer, or a number in the note starts the walk at that mark → the strip
"Rx is showing you · n of N", the step's label, Stop, `Back to answer | Next step` (`Back` beside the note; `Done` on
the last step) → each step is a `reader.open` through the dispatcher: the note scrolls the mark's own number to the
reading line (a quarter of the way down the view, `markLine`), the step's mark is lit, the others keep a quiet line
and an outlined number → Done, Stop, a new question or closing Ask Rx removes the marks ("Marks go when you finish.").
With "Let Rx move the screen" on (hidden for one mark; off by default; remembered while the note is open) Rx takes a
step every `RX_AUTO_STEP_MS`, at most `RX_AUTO_STEPS_MAX` in one walk (the strip and the dispatcher count from the
walk's start, `dispatcher.teach`), with origin `rx` + `auto`, and `Pause | Next step`; a tap, a click or the wheel on
the note pauses it ("Paused · n of N", `Resume`), and so does Back; a step of Rx's own that the dispatcher refuses
pauses it too. On a phone, once the walk has ended the bar under the note reads "You asked" and the question, with
"Back to answer". The part Ask Rx opened on is tinted only until the question is sent, and the selection is let go
then. On the web the keyboard is put on the strip when the answer goes away for the walk (a phone's sheet, the docked
card), on the bar or on Ask Rx when the walk ends, and Esc inside the strip is Stop. A phone's source chip into the same note
steps the sheet aside and shows the marks without a walk. The dispatcher (`createDispatcher`) checks every action
against the registry, refuses a block that is gone (`ACTION_REFUSED_ANCHOR`; a row or an item gone from a block that
is still there is not seen: its mark draws nothing), past the doctor's free limit
(`ACTION_REFUSED_ACCESS`), Rx's own steps faster or more than the caps (`ACTION_RATE_LIMITED`), an input off the
contract (`ACTION_REFUSED_INPUT`) and an action it cannot run for that origin (`ACTION_UNAVAILABLE`); it keeps the
last 200 events and their inverses, and never lets go of a mark that is still drawn. Handlers reach the screen only through `ReaderSurface`
(`useReaderActions.ts` implements it for the reading view). **Not built:** sending Rx's events to the server
(`learning.rx_actions`), "What Rx did", Undo as a control, and the older callers of the note's scroll (R1-49). On the
web a selection is cut to whole words (`wholeWords`), and tinted teal.

**Keep them** (R1-70; D-59; boards KeepSomePhone, KeepSomePortrait, KeepSomeTablet, KeepSomeWeb, KeepAllWeb,
KeepStatesAnswers, KeepStatesFaults, KeepLook; `keep.ts`, `kept.ts`, `useKeep`, `useHighlights`, `KeepRow`,
`KeepFloat`, `KeptTab`; the wire is "Highlights" above). While Rx's marks are in the note the strip's last line reads
"Marks go when you finish." with "Keep them". The tap sends every mark Rx is showing, in Rx's number order, as one
call with a new batch id and `origin: rx` (`marksToKeep`; a lit picture label goes too, numbered after the marks), and
the line reads "Keeping your marks…". Nothing turns yellow on the tap: the kept marks are drawn when the server
answers. What was kept is said by a dark toast 12 px above the strip, as wide as the strip, with Undo for 6 seconds
("3 marks kept.", "2 of 3 marks kept."; the count is the marks the reply kept, of the marks sent; Undo is offered when
at least one was new; the timer waits while the pointer or the keyboard is on it). What was not kept is said on the
strip's line, in amber, starting "Not kept", with the way out where "Keep them" stood, and the row keeps its height
through every state. Every answer has a line (`lineOf`, pinned by `keep.test.ts`): some dropped (`place`, `limit`),
none kept (the note is full, was updated, was taken down, the call refused), offline and a fault ("Try again", which
sends the same id and body again, only after a failure with no answer), every mark already the doctor's ("These are
already your highlights.", no toast), Undo failed ("Not undone. The marks are still kept." with Undo). A lit picture
label that was left out is named by its number on the picture ("Not kept: label 2. It goes when you finish.").
Undo takes back only what that tap added (`DELETE` of the batch) and offers "Keep them" again. The row is read
against the highlights the note draws (`shownState`): an answer shown again whose marks are all kept says "Kept marks
stay when you finish." and offers nothing, and "already your highlights" gives way to the offer once an Undo has
taken them back. On the one-row strip (beside the note, before the walk) the quiet lines are said to a screen reader
and not drawn: the link alone, a grey "Keeping…" in its place while the call is out, then a quiet "Kept"; an amber
line is drawn left of Stop, on two lines at most, and gives way before the strip's title, which is never cut. When
Rx is done before the answer comes, the toast (kept) or an amber strip for 6 seconds (not kept) stands above the
bottom edge in the same slot, and a call left in doubt is withdrawn with the batch's `DELETE` (three tries, and
again when the device is back online); "Not undone" there stays, with Undo, until it works or the doctor leaves.
**Keyboard and screen reader.** On the web a link pressed from the keyboard goes with the press, so the keyboard is
put on the link that takes its place or on the row's line, and on the toast's Undo when the toast comes (its timer
waits while the keyboard is in it). In the apps the toast waits 20 seconds while a screen reader is on, and the
toast's and the row's lines are said one after the other. **What a kept mark looks like** (`keptOf`, `cutSpans`, `ringsOn`): kept words are on the highlight yellow
(`keptWash`), under Rx's line and number while Rx shows them; a kept whole thing (a table row, a table, a list, a
picture, a box) carries Rx's number on a yellow disc while Rx shows it, and when Rx is done a 20 px yellow tab with the
highlighter's sign where the number stood (`KeptTab`; nothing inside the block is tinted); a kept picture label has a
yellow ring on its pin and a yellow number in its legend row. The note's highlights are listed when it opens and
again when Rx is done (`useHighlights`; a listing that was in flight while a keep landed is thrown away and asked
again; one that failed is asked again when the connection is back); a highlight that no longer fits (`fits: false`)
and one in a block the note no longer shows are not drawn, and a listing judged against another version than the one
on screen (the note was republished while it was open) draws nothing over the older words. **Not built:** the
doctor's own highlighter, a haptic on a failure, a spoken name for kept words, and highlights for a note read offline
(they are not cached).

**My marks** (R1-71; D-50 and D-59; boards PenMarksPhone, PenMarksPortrait, PenMarksTablet, AaMenuPhone, AaMenuTablet,
KeepLook; rules 4, 5, 8 and 10 to 12 of `design/reviews/keep-marks/spec.md`; `reader/marks/`: `markRows.ts` (pure,
pinned by `markRows.test.ts`), `MyMarks`, `MarkRowView`, `useMyMarks`, `MarksDoor`; `reader/NoteToast`,
`reader/noteToasts.ts`; `SideDrawer` in `packages/ui`). The doctor's highlights in the open note, as a list in the note's order (`placeOf`: block, the whole
thing before its parts, part, cell, range). Flow: a doctor with kept marks opens Contents → "My marks" → the
list → taps a row → the note opens at that place; or taps "Remove" → the mark leaves the list and the note at once →
"Removed from My marks." with Undo for 6 seconds → Undo puts it back, or the toast goes and
`DELETE /v1/learning/highlights/:id` is sent. **Where it opens:** beside the note where Ask Rx is a side panel (a
tablet on its side, the web; it takes Ask Rx's place, and each keeps its state), a drawer from
the right, 420 wide, on a tablet held upright, a tall sheet on a phone. **Doors:** "My marks" with its count at the foot of the
section list, the Contents drawer and a phone's Contents sheet (which closes first), the yellow tab of a kept whole thing in the note (a 44 px button named for what it is on:
"Kept from Rx: Row, Inflammatory. Opens in My marks"; the row it opens is edged for 2.4 seconds), and the link
"My marks" on the strip where "Keep them" found the note full. **A row** says where the mark came from and its section
("Kept from Rx · The four causes", "Highlight · …"), then the words on the highlight yellow, or for a whole thing the
yellow tab, what it is in bold and its name ("Row · Inflammatory", "Table · caption", "Trap · title") with Rx's line
under it ("Rx: …"). A highlight the note no longer has is a dashed row: "Not shown. The note has changed here." (it
still opens its block) or "Not shown. This part was removed from the note." (it opens nothing); a highlight in a part
the note has for another depth than this doctor's reads "Not shown. This part is not in the note for where you stand." All
keep Rx's line and can be removed. **Remove is held, not sent:** while the toast offers Undo the highlight is off the screen and kept
off through any listing (`HighlightList.hold`), and the server is told when the toast goes, when another mark is
removed, when My marks closes or when the doctor leaves the note. So Undo is never a new keep, which the server could
refuse. A removal that does not get through puts the mark back and says "Not removed. The mark is still here." (or
"You’re offline."): in My marks while it is open (after the Undo on offer, when another removal's toast is up), in the
note's own floating slot once My marks has closed (a row tap on a phone closes it). A mark that "Keep them" keeps
again while its removal is held stays kept: the removal is dropped and its toast goes (`HighlightList.holds`). **One
toast at a time** (`noteToasts.ts`): the keep's toast over the note and the removal's toast in My marks never stand
together; the new one takes the slot and the other goes, which settles what it held (a kept batch stays kept, a held
removal is sent). Once the server has taken a removal (`freed`), a strip that said "This note is full." offers
"Keep them" again for the marks left out (`afterRoom`). **States** (one centred card, board PenStates "My marks,
nothing yet"): loading (bones), "Couldn’t load your marks" with Try again (loading again while it asks), "This note
was updated" with Reload (the listing was judged against another version than the one on screen), and "No marks in
this note yet" / "Highlights and what you keep from Rx collect here." The foot says "Only you see your marks. Rx
reads them only when you ask." The list moves for a row the tab opened or an Undo brought back only when part of it
is out of view (`nudge`), and while a toast stands the last row can be scrolled clear of it."
**Keyboard (web):** beside the note the keyboard goes into My marks as it opens, Esc closes it while the keyboard is in
it, and on closing the keyboard goes back to what opened it; a Remove pressed from the keyboard puts the keyboard on
Undo, and an Undo pressed from it on the row that came back; when a row or the toast leaves with the keyboard on it,
the keyboard stays in My marks. The drawer and the sheet trap Tab and give the keyboard back as Contents and the
other sheets do. On the web the tab in the note is a 44 px box (the web knows no `hitSlop`); beside the note on
Android, Back closes My marks. **Known limits:** a held removal is not sent if the app is killed or the browser tab
closed while its toast is up (the toast waits while the pointer or the keyboard is on it), so the mark is there next
time; a failure of the removal sent as the doctor leaves the note is not said; a highlight on a block type with no
name here (a question) reads "The note has changed here". **Typed notes in the app (R1-158; `reader/notes/*`, `marks/NoteField.tsx`):** My marks lists her
typed notes (`routes.notes`) among the marks, each after the marks of its section, as "Your note · <section>" over her
words in the ink colour (the part before the first heading goes by the note's title; a note under a changed heading or
a gone section adds "from an earlier version" and is dashed; a gone one opens nothing). The foot holds the field "Note
on <section in view>…" with a round send (Enter sends on the web); a new note is a client uuid at step 1 on the
section in view and the version on screen; a send again of the same words on the same section keeps its uuid, so a
lost reply never makes a second note. Control characters other than line breaks and tabs are stripped before it goes.
A saved note's row is scrolled to and lit once. Not kept: her words stay with "Couldn't save your note. Try again.",
"This note can't be saved as written." (`VALIDATION_FAILED`), or the limit line at 200 (muted). The field waits until
her notes are listed; a failed listing says "Couldn't load your typed notes." over it with Try again, and the
highlights still show. Remove deletes at once with Undo, which sends her words on the version and section she wrote
them on (so a note "from an earlier version" comes back as one) with the next step, back in its old place; a note whose
delete is on its way is left out of any listing, and a Remove on a note whose Undo is on its way waits for it. 409
`CONFLICT` or 404 reloads the list. In the note each note is a card ("Your note", grey left rule) after its section's last shown block, or at the
head's foot when the note opens with a heading; on a phone the card is as wide as the words, and
its words cannot be selected. Editing a note is not on the boards and not built.
**Not built** (each comes with its own feature, and has no row or control here yet): handwriting ("Your ink", the
"Show my ink" switch), "Watch later" in My marks (its server part is R1-25 P6, below), the doctor's own
highlighter of the pen (Highlight in the selection pill is built, below), My marks across notes, and the new reader
layout the boards draw round it (one Contents button, the list that gives way).

**Highlight and Save section in the selection pill** (R1-72; D-63, D-65; boards AskRxSelectPhone and its states,
SavedSavePhone, SavedStates; rules `design/reviews/ask-rx-selection-bar/spec.md` 6, 7, 19, 23, 25 and
`design/reviews/saved-more-states/spec.md` 2, 3, 5, 10, 11; `reader/pill/*`, `reader/marks/highlighter.ts`,
`useHighlighter.ts`, `apps/learner/src/saved/*`). Flow: a doctor selects words in the note → the pill offers Ask Rx,
Highlight and Save section → **Highlight** sends the selection as the doctor's own highlight
(`PUT /v1/learning/highlights/batches/:batchId`, `origin: doctor`), the words turn yellow when the server says they are
kept, and a dark line says "Highlighted." with Undo for about 6 seconds (Undo is the batch's `DELETE`) → **Save
section** opens "Save this section" for the section the selection is in (`sectionAt`): what is saved (`Section · the
note` over the section's name), the doctor's labels as chips, their own line, Save (`PUT /v1/saved/items/:id`); a
section saved already opens as "Your saved section" with Remove (`DELETE`, then "Removed from Saved." with Undo,
`POST …/restore`) and Save changes (`PATCH`). Both actions let go of the selection as they are taken, so what answers
stands alone where the pill was. On a phone the pill is centred on the screen (the column's box), not on the words.
**The pill's words** give way to the room (`pillFit.ts`): "Save section" from a 412 window (the pill stays within the
window less 32), "Save" on narrower phones, Highlight and Save as icons alone at about 320 or with very large system
type; names for a screen reader never shorten. On the web it is a toolbar named "Selected
text": Tab reaches it, the arrow keys, Home and End move along it. **What was not highlighted** is said on the amber
line in the same place: "Not saved. This note is full." with "My marks", "Not saved. This note was updated." with
"Reload", "Not saved. You’re offline.", "Not saved. Something went wrong." (a call with no answer is undone on the
server, `useBury`, so a late arrival keeps nothing), "Not saved. This can’t be saved."; an Undo that fails says "Not
undone. The highlight is still there." and keeps its Undo until it works. **The save sheet** (`saved/SaveSheet`, the
house `Sheet`: a bottom sheet on a phone, the centred card on a tablet and the web, in the reading theme's colours)
reads `GET /v1/saved` as it opens (labels, and whether this section is saved); a doctor with no label is offered
"Night before", "Ward round" and "Confusing", each made (`POST /v1/saved/labels`) only when something is saved under
it; every call keeps its id, so "Try again" is a replay. States: loading (two placeholders, Save off), labels not
read ("Couldn’t load your labels." with Try again), save failed ("Couldn’t save. Your label and line are kept." with
Try again), 300 saved (the grey line, "Not now", the chips dimmed as she set them), the note changed under the doctor
(`NOT_FOUND`, or `VALIDATION_FAILED` on `block`: the amber strip and Close), the chosen label deleted elsewhere
(`VALIDATION_FAILED` on `labelId`: the labels are read again, none is chosen, "That label was deleted. Pick another,
or save with none."), the saved item removed elsewhere (`NOT_FOUND` on the change: the list is read again and the
sheet becomes a new save), remove failed ("Couldn’t remove it. It is still saved.", with Remove to try again). What
the doctor types while the sheet loads is kept. An answer that arrives after the sheet was closed is still said
("Saved.", "Removed from Saved." with Undo). One toast at a time in the reader (`noteToasts.ts`);
a toast under a pointer at rest is not held (it counts a pointer only once it moves on it).

**Labels in the save sheet, and a section that is saved already** (R1-73; D-74; boards SaveLabelNew*,
SaveLabelStates, SaveSectionAfter; rules 1 to 17 of `design/reviews/save-highlight-pill/spec.md`; `saved/model.ts`,
`useSaveSheet.ts`, `useSavedList.ts`, `NameField.tsx`). Flow: a doctor taps "+ New label" → the name field takes the
chips' place, with "Back to labels" → she types a name and saves → the label is made (`POST /v1/saved/labels`), the
section is saved under it, and the line says "Saved to ● Viva." → she selects in that section again → the pill's last
action reads "Saved" → it opens "Your saved section". **Naming:** the colour is the first of purple, amber, blue,
teal that none of her labels uses; the field stops at 24 characters and counts from 20 ("20 of 24"); a name she has
(capitals and the spaces at the ends aside) goes to that label, and the grey line says so ("You already have “Night
before”. This goes there."); a suggestion on offer typed by hand is made as that suggestion; a blank name saves as if
she had gone back. Nothing is made until Save; once the label call has answered, the label is hers whatever the save
then does (the field becomes her chip, chosen). If she closes the sheet while the label is being made, nothing is
saved: closing is "Close without saving", and the label stays hers. Once the save itself is sent, its answer counts,
open or closed. The sequence is `saved/saveFlow.ts` (`runSave`), with its own tests. `CONFLICT` on the label's id:
the amber line, and "Try again" sends a new id. `LABEL_LIMIT`: the labels are read again and the chips come back with "You have 4 labels, the most you can
have. Delete one in Your labels to add another."; with four labels there is no "+ New label". **Suggestions** have a
hollow dot and are named "…, suggestion" for a screen reader; the ones not taken keep showing after her own labels
for as long as every label she has is one of the three, and the grey line names them. **The keyboard:** "next" in
the name field moves to Your line; in the apps "done" in Your line only drops the keyboard (on the web Enter there
saves, as before); what is between the title and Save scrolls when the keyboard leaves too little room. **After
Save:** "Saved to ● label." with the label's dot, "Saved." with none, "Changes saved." after Save changes; "Open
Saved" joins these lines when Library › Saved is built. A line's action takes no tap for its first 400 ms. A new
selection takes the standing line away. **The Saved list** is read when the note opens and after each save, removal
and Undo (`useSavedList`; a change is shown at once and the list read again), so on a section that is saved the
pill reads "Saved" with the ribbon filled (name "Saved. Change or remove"); until the list has arrived it reads "Save
section". While the save sheet is open the selected words keep their tint, with no pill, and are let go when it
closes. On the web a tap or a field in the sheet takes the browser's selection, so the tint is held by a CSS custom
highlight on the range (`holdSelectionTint`; a browser without that API keeps the tint until the first tap in the
sheet). On the web, when a line goes with the keyboard in it by keys, or the save sheet closes, the keyboard goes to
the note; the note is no stop for a click afterwards. A name or a line that is pasted loses every control character
and line break the server would refuse. If the label a typed name stood for was deleted, the chips come back with
"That label was deleted. Pick another, or save with none." At 300 saved the name field takes no typing and "Back to
labels" still works. On the web the "Label" radio group holds the chips only; "+ New label" is a button beside it.
**Accepted for release 1:** the suggestions show again if she deletes the only label she named (the rule looks at
her labels as they are); a label call that got no answer, followed by a changed name, can leave two labels (each
name keeps its own id; she can delete one in Your labels). **Highlight, every way it ends** (R1-74;
rules 18 to 23; board HighlightStates; `marks/highlighter.ts` the rules, `marks/useHighlighter.ts` the calls,
`rx/useHighlights.ts` `pend` / `unpend`, `rx/carry.ts` `putMark` / `takeMark`). The words turn yellow at once
(a pending highlight drawn in the note, not listed in My marks) and the keep is sent. **Made:** "Highlighted." with
Undo. **Already there:** "Already highlighted." with "Remove"; a selection that lies wholly inside a highlight the
note already draws (same place) is answered without a call, in the apps too. Remove takes the yellow off and says
"Highlight removed." with Undo; the removal is sent only when that line goes (as My marks holds it), Undo before
then sends nothing, a mark already gone counts as removed (the server answers `removed: 0`), and a removal that
fails puts the yellow back and says "Not removed. The highlight is still there." (or "You’re offline."). **Refused for good, the yellow
goes:** the note is full ("Not saved. This note is full." with "My marks"), the note was taken down (404), anything
else that a second try will not pass (409, 400, `place`: "Not saved. This can’t be saved."). **It may still go
through, the yellow waits** and the amber line stays: offline or no verdict from the server (network, timeout, 5xx,
429, the same reading as Keep them) offer "Try again", which sends the same batch id; the note updated while she
read offers "Reload", which reloads the note at her place and highlights the words again if they are still there
(if they changed, she is told once: "Not saved. This can’t be saved."). If she selects again or leaves while it waits, the
yellow goes and a batch whose outcome is unknown is withdrawn (`useBury`). **Undo that does not go through:** "Not
undone. The highlight is still there." with Undo. There is no "Remove highlight" in the pill (rule 20). A line is
held open only by a pointer on it or by keyboard focus that came by keys; each line's action is its own control, so
a press on "Remove" does not hold the next line's "Undo". Whoever puts a line in the note's slot is told when it
leaves (`say(line, onGone)` in `useSelectionActions`), which is what sends a held removal or lets a waiting yellow
go. Each waiting line answers only for its own call, so two highlights out at once never leave a yellow that was
not saved. A selection inside a yellow that still waits for its answer says "Already highlighted." with no action
and sends nothing. A call that answers after she has left the note says nothing. **Accepted for release 1:** a
highlight whose call fails after she has left the note is lost without a word (it is not withdrawn either: a call
that may have been saved is left to stand); a removal held when she signs out within its 6 seconds may not be sent
(My marks has the same); an answer that comes after she has selected again shows its line over the new pill; the
same line twice in a row is not announced again; after Reload the note opens at the block, not at the same height
on the screen. **Not walked:** the apps (no device here), a screen reader, and a line standing over Rx's strip.
Library › Saved (the list, the labels screen, an opened item) is the second builder's, under `src/library`, on these
pieces.

**Answers with a picture or a video** (R1-50; ADR-0009 section 6a; boards Rx2PicturePhone, Rx2PictureTablet,
Rx2VideoPhone, Rx2VideoWeb, Rx2States2; `reader/rx/showMe.ts` `mediaStep`, `RxClipCard`, `RxClipRow`,
`reader/placeKind.ts`, `blocks/media/LabelPins.tsx`, `video/VideoView.tsx`, `video/CueChip.tsx`). An answer carries at
most one `label` or `clip` part, and it points into the open note. It becomes the walk's last step, after the marks
(`Show.media`); an answer with no marks and one such part still offers "Show me". The app asks the dispatcher first
(`dispatcher.check`): a label or a video that is not in the note the doctor has is said in words instead
(`partInWords`), and is no step. **A label:** Rx lights it on the note's own picture through `image.showLabel` (a teal
pin inside a 2 px white line and two crisp rings, with an "Rx" tag, `blocks/media/LitPin.tsx`; its legend row tinted),
at once beside the note, at "Show me" on a phone; the strip names it ("Label 2, Horizontal fissure"); the step is a
`reader.open` at the label. The zoom viewer draws the same lit pin (R1-76), so the label is not lost on a doctor who
has zoomed in. "Test me" does not hide a lit
label, and does not count it as named. Done, Stop, a new question or closing Ask Rx un-lights it. **A video part:** on a phone the answer carries the
part as a card under its first line (the poster, the chip "Plays 0:42 to 1:30", the part drawn on a bar, the title,
"Chapter 2 · 0:42 to 1:30 of 6:12", "Whole video") and it plays in the sheet with its own play grant; beside the note
the answer carries a row, "Play in your note", and the note's own player plays the part in place (`media.playRange`)
with the chip on it, pauses at the part's end, and offers "Whole video". An answer that is only a video part shows no
strip and lights nothing until the doctor plays it or taps "Show me". The row says what the note's player is doing
("Playing in your note" only while it plays; "The video won’t load right now" when it could not, and a tap tries
again). While the part is on offer, a tap on the note's own poster plays it as the same action, so Stop stops it;
"Whole video" is the doctor's own play and is left alone by Stop unless Rx's part was played first. "Show me" on a
phone steps the sheet aside and plays the part in the note. **One video plays at a time** (`video/nowPlaying.ts`):
every player of the note, a block's own or a card in an answer, claims it as it starts and the one before stops; a
new question stops a card that is playing. Rx never starts a video by itself: the dispatcher refuses it, and with
"Let Rx move the screen" on, its step at a video only brings it into view; a step the doctor takes plays it. Stop,
Done or closing Ask Rx stops the video. On a phone a grant that fails shows "The video won’t load right now. Here is
the answer in words." and "Try again"; offline uses the video's own words. A show that only plays a video has no
"Marks go when you finish." line. **Steps and the video (R1-76):** a step away from the video (Back to a mark) stops
it, and the marks and the lit label stay; a step onto a part that is already playing only brings it into view, it is
not started again from its beginning; a walk that starts at a mark while the doctor's part plays leaves it playing.
**When the frame changes under a show** between a sheet and beside the note (a window resized, a split view): a walk
goes on, and its step is brought into view again once the note is laid out at its new width (400 ms; a part of a
video is not started again for that); what was only drawn or playing beside the note ends when a sheet takes the
panel's place, and the answer in the sheet offers "Show me" again. A tablet turned between the panel and the docked
card keeps the same column, so nothing is taken again. When Ask Rx beside the note closes on the web, the keyboard
goes to the part of the note at the top of the view (`focusNoteIfLost`), so Tab goes on from the reading. In the zoom
Rx's tag keeps inside the picture as in the note: above the pin near the picture's lower edge or the room's. **Not built:** "More" under an answer (it waits for a board of the open menu).
**Known:** a lit legend row can sit under the strip on a short tablet on its side; while a part plays, its row in the
answer still draws a play triangle and a tap starts it again (pause is not offered there).

**A video that plays only a part (R1-159; ADR-0027, plan F; boards ClipPhone, ClipEndPhone, ClipPlayingPhone,
ClipPortrait, ClipTablet, ClipWeb, ClipStates; `video/videoPart.ts`, `useClip.ts`, `VideoEndCard`, `VideoNotice`,
`ResumeChoice`).** The app says it knows parts (`parts: true` on play, `parts=1` on the poster); `VIDEO_NEEDS_UPDATE`
reads "Update the app to play this clip." The block's `part` draws the meta: a clip of our own (Stream) is its own video
("Clip · 1:08 · from a 48 min lecture · captions and transcript", chapters under "In this clip"); a YouTube part says
"Plays 12:40 to 13:48 · of a 48 min lecture · YouTube, may show ads" and "Only this part was checked for your note.",
its poster's corner "Plays 12:40 to 13:48", and the player's start and end come from `hostRange`. Chapters, play links,
Rx's range and the transcript stay in the part's own time. At the part's end our card takes the player's place
("That's the part for this section.", Replay | Keep reading). A YouTube part scrubbed outside shows "Outside the checked
part." with "Back to 12:40" (its time comes from the embed's own postMessage reports, web and native). A part of 2
minutes or more left part-way offers "Start again" | "Resume 1:20" (kept while the app runs, not across launches).
Offline a part keeps its poster with "Offline. Plays when you're online." and Try again; a failed grant says "This
clip won't play right now." A play link playing a part's range reads "Playing 0:12–0:40" (a YouTube part's in the
lecture's time, as its player and board ClipPlayingPhone show); it goes back to "Play" when the range stops, the
player pauses, the part ends or the block goes. ← → move a clip 5 s on the web, Space pauses, C captions, T the
transcript, F full screen, and a hint row under the credit says so (board ClipWeb). Rx's "Whole video" reads "Whole
clip". A whole video is unchanged.

Decided on review (code review 1H 4M 6L, UX pass U1–U7): the end card shows only at the PART's end (near `part.to` on
YouTube, the clip's end on Stream; `clipFlow.ts`, tested as a story in `clipFlow.test.ts`). A YouTube part's embed
always ends at `part.to`; a play link's or Rx's range that ends earlier is paused by the app (the IFrame API's
`pauseVideo`, `tubeRange`), as a Stream clip pauses, and keeps the resume point. A new play changes nothing on screen
until its grant arrives, so Replay keeps the card till then. Rx's clip card ends a part on the same card. The resume
point is keyed by note and block. "Start again" | "Resume 1:20" sit in a row under the poster, which is then a picture
with no play button. The end card and the amber rows are said as they appear on every platform, and focus moves to
Replay. The embed's messages are heard only from YouTube's frame at `https://www.youtube-nocookie.com`, and spoken only
to it. A play link brings its player into view only when it is not already wholly in view (`playerOffset`). A YouTube
part carries its credit line under the checked line. The offline row shows only over the poster.

**Check me** (R1-54; ADR-0009 `check.run`; boards Rx2CheckPhone, Rx2CheckTablet, Rx2States2, Rx2AnswerPhone;
`reader/rx/checks.ts`, `useRxChecks.ts`, `RxCheck.tsx`). The server offers a question of the note for the selected
line (`check` on the openers and on an ask: the question's id and the block it sits at). The app asks the dispatcher
first (`dispatcher.check`): the row "Check me on this" under the opening questions, and the button "Check me" beside
"Show me" under an answer, are there only when the note has that question where this doctor may read it now. A tap
ends whatever Rx is showing in the note (as Stop does), then dispatches `check.run` (by the doctor from the opening
row; by Rx, with its turn, from an answer), which reaches the conversation through the reader's `checkPort`: the
doctor's side says what they tapped, then the question is a card as wide as the conversation, placed by when it was
opened (`itemsOf` orders turns and checks by time, so a card never moves under a later question). It costs no Rx
answer and is offered even when the day's 30 are used (the limit line then stays under the card). **Rx never answers
it.** The doctor picks, says Guessing or Sure as for any question (canon 07), and the pick goes by the note's own
answer route (`useAnswers`, phase `note`) with an attempt id the card keeps (`Check.mine`): the meter, the marks, the
misses and the waiting-on-the-device rules are the note's. A card shows only what became of its own pick
(`ownAnswer`), and keeps its verdict (`Check.result`) when the same question is answered again in another card or in
the note; so it opens fresh whatever was answered before. Right: "Right. {option}." with the note's "why it is
right". Wrong: "Not quite. Have another look, or see why." with **Why?** and **Try again**, and the right option is
not marked in the card. "Why?" marks it and gives the note's line for the doctor's pick and its "why it is right", in
the same card; "Try again" is the same question afresh (a practice retry: the server's counted answer decides the
marks). Asked for again while unanswered, the earlier card goes. As a card opens, and as its verdict lands, the
keyboard and the screen reader are put on it, and a verdict out of sight is scrolled up under the option above it.
The line the doctor asked about stays lit in the note until a question is sent. "Ask next" is not shown after a
check (the server sends none for one). Undoing the action closes a check that was never answered (no control undoes
it yet, R1-49). A pick refused at the free limit puts back the answer the server graded before, in the note's card
too. After a wrong pick in a check the note's own card marks that
pick only, says "You answered this in Check me." and offers "See the answer", so "Try again" is still worth something
beside the open note (R1-267; `fromRx`; a note opened again shows it as any answer). **Known:** a pick made while another pick of the same question is still on its
way is not sent, and the card stays open for a second tap; more than 30 practice answers in ten minutes are refused
by the server (429) and the app keeps such a pick as waiting (as for any question, older than this item); the row
arrives with the opening questions, so the sheet grows by one row when there is a check; options carry their
letters, as everywhere a question is asked; Space picks an option on the web as Enter does (R1-77, `spaceKey` in
`packages/ui`: every question, the label chips, a plan, a reminder's switch row; only on the control itself, so a link
inside an option keeps its own keys), and on the web a sheet or the Aa menu opens with the keyboard on its first real
control, since the tap-outside target is a plain click area there and not a button;
`check.run` dispatched with Ask Rx closed is recorded as done and opens nothing (only Ask Rx dispatches it today).

**Recall** (R1-07; `apps/learner/app/recall.tsx`, `src/recall/*`; boards Recall, RecallDone, RecallWeb). Flow (doctor):
Today's session lists Recall first while cards are due → "Start with recall" reads `GET /v1/recall/today` in place
("Starting…") and opens `/recall` with the first card already there (under Start a quiet link, "Skip to the note",
opens today's note instead: see "Skipping recall" below) → one card at a time: why it is here (amber chip
for a miss or a trap), the prompt, a tap (or Space on the web) shows the answer (a question card: the right answer over
why, and what the doctor picked) → Forgot (again today; "tomorrow" once the card came back twice; "next recall" in a
session whose reading day has turned, from the same rule the queue uses, `forgotNext`) / Hard (tomorrow) / Got it (in
`gotItInDays`), keys 1–3 on the web (Space and Enter on a focused link or button are left to it) → each rating moves on at once and goes to `POST /v1/recall/answers` with a client `answerId`; a forgotten card is
put back at the end as the server will (at most twice), and the server's `again` corrects that guess → "Recall done."
(for the whole session: the server's `rated` from before the screen opened plus the ratings on it, so a reload or
another device counts right; what came back the first time, what was asked again, every card from `GET /v1/cards/count`,
Rx's line for a card that moved a week or more) → "Next: <today's topic> · N min" (the note, in recall's place, or back
to it when recall was opened over that note) or Back to Today, where the step shows a tick ("Done for today", from
Today's `recall.answered`). While `GET /v1/meter` is at `limit`, Next is left out (the topic would open used up; the
taster excepted) and Back to Today is the main button. Focus: as the answer opens it moves to "How did it go?", after a
rating to the next card's prompt (read as "Card N of M", the top bar's count is a polite live region and the bar a
progress bar), and on the done screen to its title. "Open in note ›" opens the note at the card's source
(`/topic/:slug?at=<source id>`: the block, a written card's block, a question's first teaching block). There the
doctor's own place (the later of their saved place and the furthest they reached) is never moved back: nothing is saved
while they read at or before it; once they scroll past it, saving goes on as usual. Ratings are sent one after another in the order given (`ratingQueue`); each is kept on
the device for the doctor first (`skillrx.recall.v1`: web localStorage, native the keychain store, ≤ 20 / 1.9 KB) and let
go once the server answers, so ratings made offline show "N ratings waiting to sync" and are sent with their own ids when
the device is back or recall opens again (a reopened recall leaves out cards whose rating still waits). A refusal sending
again cannot fix (409, 404) is dropped; so is one the server keeps failing (5 tries with an answer that may be about
the rating itself, a 500 or a response off its contract: `RECALL_RATING_GAVE_UP`; "no answer" never counts: offline, a
timeout, 401, 408, 429, 502, 503, 504 keep the rating until it is sent, however long, bounded only by the device cap), one that cannot be sent at all (`RECALL_RATING_UNSENDABLE`) and the oldest
past the device's cap (`RECALL_RATING_OVER_CAP`), each logged with its code, so one bad rating never blocks the rest.
Sign-out stops the line: a rating answering afterwards writes nothing back to the device. States: loading shapes, nothing due ("Nothing to recall today." + Back to Today),
offline and error with Try again (loads again by itself when back), reopening a finished recall (done, with the
session's counts). Start waits for the session (up to 2.5 s) and then opens recall only if its screen is still in front.
Phones pin the buttons under the screen; tablet and web centre a 680 card with the buttons under it, and the web adds the
keys and "Today's recall" beside the card (`recallLayoutFor` in the layout seam). With no topic left today, Today's
card offers "Do your N due cards"; the limit sheet, the Library's limit panel and the note's stop lead with "Recall N cards now · free" (recall is never
metered; R1-179, `docs/domains/billing.md`). The
first win shows "N cards made" (`GET /v1/cards/count`) and that recall starts tomorrow from them.

**Skipping recall** (R1-46, D-52; boards TodaySkip*; `src/today/SkipToNoteLink.tsx`, `SessionCard.tsx`, `skipOffer` in
`src/meter/model.ts`). Recall is what Today asks for first, and it is not a gate: while cards are due, "Skip to the
note" under "Start with recall" opens today's note exactly as "Start the topic" does. Nothing is sent and nothing is
asked; no route, table or contract knows a skip. The cards stay due: back on Today the card is unchanged, and once the
note is finished Today offers them again ("Recall 4 cards · 3 min" when nothing else is due, or the session card with
the next note). The link shows only when there is something to skip and the note would open: cards due, and the meter
read with free reading left, a plan, or a note that is never metered (the taster). At the limit there is no link (the
note would only open on its stop; recall stays, because recall is free), and none when the meter could not be read.
While the meter's first read is out, the card keeps the link's room, so the link arrives without moving the cards
below it. Back on Today the last answer is kept while the new read is out, unless free time may have run out since
(`meterHolds`: free time falls no faster than the clock, so a meter with less left than the time gone by is not
trusted): then the link gives way to its room until the new read answers, so a doctor who read to the limit in the
note is not offered the link again. Two movements remain, each once: the room closes when the new read says the limit
is reached or cannot be read, and the card grows when a meter that could not be read is read on a later visit. While
"Starting…" shows the link is disabled. The steps are never tappable. On the web the link is the next
keyboard stop after Start and shows the card's 2-point teal ring. Not there: the link's hint ("Opens today's note. Your
recall cards stay due.") reaches screen readers on phones and tablets only; the web has the visible words alone.

**Revision 2** (boards RecallDone2, RecallTablet, RecallWeb2, approved 11 Dec 2026; their Rx parts are a later item).
The question side comes first; a tap on the card or "Show answer" shows the answer. The bar is the share of turns
RATED (33% while card 3 of 6 is on screen). A forgot grows the session out loud: "Recall · 2 of 7 · 1 again at the
end", then "7 of 7 · 1 came back" on the card itself (`progress`: `later`, `back`). The ⋯ menu in the top bar: "Set
this card aside" takes the card out of the queue and every count at once (`setAside`), then `POST …/suspend`, with
Undo on a toast (`takeBack`, `POST …/unsuspend`; a failure puts the card back and says so); "Report this card" sends
`POST …/report` and the card stays. "Open in note" keeps recall's place: recall stays under the note, so back returns
to the same card with its answer still shown (the tablet says "back to card N after"). Close needs no confirm: it
leaves "N rated. The rest wait on Today." (`states/flash.ts`) that Today shows as a `Toast` (a new `packages/ui`
primitive, drawn in the new `overlay` slot of `Screen` and `AppScreen`). The done screen reads the whole session:
"All 6 came back. Colonoscopy took a second try, so it's back tomorrow." (or "in 3 days" after Got it on the second
try; "M of N came back … The one that didn't is back tomorrow." when a card was forgotten every time), tiles first try
/ second try / cards in all, and "Recall never uses your reading minutes." A wide tablet (`recallLayoutFor`: the
`recallSplit` kind, a ≤ 640 card column beside a 420 source block when both fit) shows the block of the note the card
came from beside the card (`RecallSource`, from the live note `GET /v1/topics/:slug` through the reader's `blockFor`,
read once per topic; its kind, section, page and words; the topic alone when the note no longer has the block), with
the rating buttons at the foot of the card's column. The web's key hints ("Space show answer · 1 2 3 rate") show on
tablet and desktop widths only once a hardware key was pressed in the visit (`keyboard.ts`), never on touch. A rating
that gets no answer while online is sent again by itself with its own id after 5 s, 15 s, 30 s, then every minute
(`RESEND_MS`), as well as with the next rating and when back online; the next card is always on screen at once.

Review of revision 2 (round 1). On the wide tablet the source column shows only "From your note", the topic and "Open
in note" until the answer shows (`sourceSide`): the block's words are what the card asks for. The toast sits above the
rating buttons where they are held at the foot of the column (`Screen.overlayClear`, from the buttons' measured
height); on phones the buttons are a pinned footer and Today's toast sits above the tab bar. `Toast` stays mounted in
the overlay with an empty polite live region and writes its line into it, and its timer stops while it is hovered or
focused. Undo moves focus to the card's prompt (after "Set this card aside" it returns to the ⋯). The ⋯ menu takes its place and width from
the seam (`RecallLayout.menu`, under the bar at its inset; `RECALL_BAR`, `RECALL_MENU`) and focuses its first item.
"N rated" counts the cards rated (`ratedCards`: a card asked again once), and is left only when recall closes onto
Today, which takes it once (`takeFlash`); closed onto a note (recall opened from the limit sheet) nothing is said. A
queued rating refused because its card was set aside meanwhile (409 during an outage) leaves `given` (`unrecorded`), so
the screen agrees with the server. Cards are named on the done screen by a pearl's, mnemonic's or trap's subject ("Colonoscopy took a second try"), a
quick check or a written card by its topic; never "Your … question".

## Warm-up's Sure and Guessing before a pick (premium pass SH2, R1-253)

In the warm-up, Sure and Guessing show from the start and always look ready, never greyed out. A tap before an option
is picked sends nothing: "Pick an answer first" shows under them and is announced on every tap (iOS too), and the
buttons carry the hint "Pick an answer above first" until a pick (`confidenceTap`). After a pick a tap sends the answer
with its confidence, as before. Questions in the note and in Rx's checks show the pair only after a pick, unchanged.
