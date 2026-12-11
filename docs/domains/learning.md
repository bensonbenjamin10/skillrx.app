# learning

Owns the `learning` Postgres schema: where each doctor is in each topic's note, and every answer they give to its
questions, in the warm-up or in the note. Spine steps 8 and 11 (the taster and reading a topic). From R1-07 it also
owns cards and daily recall, and later block mastery (canon 07 part 9).

## Tables

| Table | Columns | Notes |
| --- | --- | --- |
| `learning.positions` | `doctor_id`, `topic_slug` (pk together), `block_id`, `topic_version`, `at`, `updated_at` | One row per doctor and topic. `at` is when a device saw that block on its reading line, in server time. |
| `learning.completions` | `doctor_id`, `topic_slug` (pk together), `topic_version`, `reading_seconds` (0–14400), `completed_at` | A finished topic. The first finish wins (`on conflict do nothing`): a retry or a second device keeps the first row. |
| `learning.attempts` | `id` (made by the app), `doctor_id`, `topic_slug`, `topic_version`, `question_id`, `phase` (`warmup` · `note`), `chosen` (A–E), `confidence` (`sure` · `guess`), `correct`, `correct_option` (A–E; null only on answers recorded before 0007), `counted`, `answered_at`, `created_at` | Every answer is kept. At most one `counted` row per (doctor, topic, question, phase), across versions: a partial unique index. |

`doctor_id` is identity's id and `topic_slug` is content's slug for good; neither is a foreign key (contexts never join
each other's tables). Migrations `0006`, `0007` (counting across versions, `correct_option`) and `0010` (completions), generated.

## Endpoints

All need a signed-in doctor (`AuthGuard`). A topic that is not live (never published, withdrawn, unknown, malformed
slug) is `NOT_FOUND` on every route, as in the reader.

| Route | Does |
| --- | --- |
| `GET /v1/learning/topics/:slug/state` | `{ slug, version, position, attempts, marks, misses }`: the live version number; where the doctor is (null if never saved, or if the block is not in the live version); their counted answers, from any version, to the questions still in the live version; the margin marks; wrong answers per question id (all phases, counted and practice, every version). |
| `PUT /v1/learning/topics/:slug/position` `{blockId, at, sentAt}` | Saves where the doctor is. `sentAt` is the device's clock as it sends. Returns the position as stored afterwards, which is a newer device's when this save was older. A block not in the live version is `VALIDATION_FAILED` at `blockId`. |
| `POST /v1/learning/topics/:slug/attempts` `{attemptId, questionId, phase, chosen, confidence, answeredAt?}` | Records and grades an answer (200). Returns `{ attempt, correctOption, marks, misses }`: the attempt as recorded (with `correct` and `counted`), the right option it was graded against, the marks after it, and the misses on this question. |

| `GET /v1/learning/topics/:slug/summary` | Read only: `{ completedAt, summary }` (`completedAt` null until finished). What First win shows after a reload; it never finishes anything. |
| `POST /v1/learning/topics/:slug/complete` `{readingSeconds?}` | Finishes the topic (200): `{ completedAt, firstFinish, summary }`. **Proof of reading:** a first finish needs the doctor's stored position on one of the blocks that end the note (content's `endBlockIds`: the last two blocks overall, and the last two at each depth); otherwise `409 TOPIC_NOT_READ` and nothing is recorded. The reader saves its last block, awaits it, then finishes. `firstFinish` is true only when this call recorded the finish and it is the doctor's first finished topic (the app shows First win then; a repeat is false); `summary` is `{ blocksRead, checks, checksAnswered, checksRight }` from the live version (teaching blocks, i.e. not headings or questions; the doctor's counted in-note answers to its checks), read from the server, never sent by the app. A repeat returns the first finish. |

`GET …/state` also carries `completedAt` (null until finished).

`ProgressService` (exported) gives path the doctor's finished topics (with reading seconds, for the planner's pace)
and `activeDates(doctorId, tz, from, to)`: the local dates with any answer, position save or finish.

## Invariants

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
- **The meter's limit holds here** (R1-08, `docs/domains/billing.md`). Before a position save or a new answer is
  recorded, learning asks its `READING_GATE` port (`service/reading-gate.ts`, bound to billing's
  `ReadingAccessService` in `app.module.ts`, so learning never imports billing). At the limit, in a metered topic, a
  save or an answer past the later of the block where free time ran out and the doctor's saved place is refused with
  **402 `METER_LIMIT`** and nothing is written. An answer sits at the block that shows the quick check (content's
  `checkBlockIds`); a warm-up answer at the note's first block; another question at the first block it teaches. The
  taster and doctors with a plan are never refused. A replay of an answer already recorded is not asked again.
- **Practice is bounded and never weighs** (R1-04 review L10, `domain/practice.ts`). A practice answer (the question
  already has its counted answer in this phase) is refused with **429 `RATE_LIMITED`** when the doctor gave 30 or
  more practice answers in the last 10 minutes (server time, every topic; logged `LEARNING_PRACTICE_RATE_LIMITED`).
  The counted first answer is never limited. Practice feeds only "Still confused?" (misses); margin marks, the first
  win's numbers and Today read counted answers only, and block mastery (canon 07 part 9, later) must weigh counted
  answers only.
- **Not here yet:** cards from misses and confidently wrong answers (R1-07); peer % by cohort; block mastery.

## Clients

The reader (`apps/learner/app/topic/[slug].tsx`, R1-04) loads the topic (`content`) and this state together; restores
the position by putting the saved block on the same reading line that decides the current block (from block heights,
which stay current on the web), again as fonts and layout settle, until the doctor scrolls; saves nothing until the
doctor has scrolled; then saves it (debounced, and at once on close, tab hidden or app backgrounded) as the doctor scrolls; posts each answer with a fresh `attemptId` and keeps the pick
on the device until the server answers; and shows the server's verdict and the explanation. "Still confused?" is
offered once `misses` on a question reaches two.
