# learning

Owns the `learning` Postgres schema: where each doctor is in each topic's note, and every answer they give to its
questions, in the warm-up or in the note. Spine steps 8 and 11 (the taster and reading a topic). From R1-07 it also
owns cards and daily recall, and later block mastery (canon 07 part 9).

## Tables

| Table | Columns | Notes |
| --- | --- | --- |
| `learning.positions` | `doctor_id`, `topic_slug` (pk together), `block_id`, `topic_version`, `at`, `updated_at` | One row per doctor and topic. `at` is when a device saw that block at the top of its screen. |
| `learning.attempts` | `id` (made by the app), `doctor_id`, `topic_slug`, `topic_version`, `question_id`, `phase` (`warmup` · `note`), `chosen` (A–E), `confidence` (`sure` · `guess`), `correct`, `counted`, `answered_at`, `created_at` | Every answer is kept. At most one `counted` row per (doctor, topic, version, question, phase): a partial unique index. |

`doctor_id` is identity's id and `topic_slug` is content's slug for good; neither is a foreign key (contexts never join
each other's tables). Migration `0006`, generated.

## Endpoints

All need a signed-in doctor (`AuthGuard`). A topic that is not live (never published, withdrawn, unknown, malformed
slug) is `NOT_FOUND` on every route, as in the reader.

| Route | Does |
| --- | --- |
| `GET /v1/learning/topics/:slug/state` | `{ slug, version, position, attempts, marks, misses }`: the live version number; where the doctor is (null if never saved, or if the block is not in the live version); their counted answers of the live version; the margin marks; wrong answers per question id (all phases, counted and practice, every version). |
| `PUT /v1/learning/topics/:slug/position` `{blockId, at}` | Saves where the doctor is. Returns the position as stored afterwards, which is a newer device's when this save was older. A block not in the live version is `VALIDATION_FAILED` at `blockId`. |
| `POST /v1/learning/topics/:slug/attempts` `{attemptId, questionId, phase, chosen, confidence, answeredAt?}` | Records and grades an answer (200). Returns `{ attempt, correctOption, marks, misses }`: the attempt as recorded (with `correct` and `counted`), the right option, the marks after it, and the misses on this question. |

## Invariants

- **The server grades.** The topic payload carries answers so the reader works offline (`content.md`), but the body of
  an attempt has no verdict (an unknown field is `VALIDATION_FAILED`): the server grades the pick against the **live,
  signed-off version's** answer key, read through content's exported `AnswerKeyService` (never content's tables).
  An unknown question is `NOT_FOUND`; a warm-up answer to a question not in the topic's warm-up, or an option the
  question does not have, is `VALIDATION_FAILED`. Attempts are recorded against the live version number; a kept
  question keeps its answer across versions (content's anchor rule), so a doctor reading a version that was just
  superseded is graded the same.
- **The first answer counts; the rest are practice.** The first answer per (doctor, topic, version, question, phase) is
  `counted`; later ones are kept with `counted = false` for mastery and "Still confused?", and move no mark. Two answers
  sent at once end with exactly one counted.
- **One answer, one row.** `attemptId` is a uuid the app makes when the doctor answers, so a retry after a lost
  response, or an answer synced later from offline, is recorded once and gets the same result back. An id that comes
  back with a different answer, topic or doctor is `CONFLICT` (logged `LEARNING_ATTEMPT_ID_REUSED`), never adopted.
- **Times never come from the future.** `at` and `answeredAt` are the device's clock, brought back to the server's
  `now` when ahead, so a wrong clock cannot pin a position for good.
- **Position: last write wins by `at`.** One statement inserts or overwrites only when the save's `at` is newer than the
  stored one, so a slow request from an old device never moves the doctor back, and two devices cannot interleave.
- **Margin marks** (canon 07 part 4): for each counted answer of the live version, the blocks the question `teaches` get
  `knew` (teal tick) when it was right, `missed` (amber dot) when wrong; when several answers touch one block, the latest
  decides (a warm-up miss put right by the in-note question becomes a tick). Marks never hide, fold or reorder anything.
- **Not here yet:** the meter (R1-08) decides access by plan; cards from misses and confidently wrong answers (R1-07);
  peer % by cohort; block mastery.

## Clients

The reader (`apps/learner/app/topic/[slug].tsx`, R1-04) loads the topic (`content`) and this state together; restores
the position; saves it (debounced) as the doctor scrolls; posts each answer with a fresh `attemptId` and keeps the pick
on the device until the server answers; and shows the server's verdict and the explanation. "Still confused?" is
offered once `misses` on a question reaches two.
