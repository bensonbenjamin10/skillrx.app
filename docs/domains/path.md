# path

Owns the doctor's goal and, from R1-06, the plan, Today and re-planning. Spine steps 4–7 and 10, 14.

## Tables

| Table | Columns | Notes |
| --- | --- | --- |
| `path.profiles` | `doctor_id` uuid pk, `segment`, `residency_year` (1–3), `specialty_id`, `exam_id`, `target_date` date, `target_date_set_by` (`calendar`/`doctor`), `daily_minutes` (15/30/45/60), `completed_at`, `created_at`, `updated_at` | One row per doctor, made by the first onboarding save. `doctor_id` is identity's id with no foreign key: contexts never join each other's tables. Ids are checked against the curriculum catalogue by the service; check constraints guard the enums. |

## Endpoints

| Route | Auth | Does |
| --- | --- | --- |
| `GET /v1/path/profile` | bearer | `{ profile }`, null before the first save. The profile carries `textbook` (set by Rx), `step` (`stage`, `goal`, `done`: where the app resumes) and `preview`. |
| `PUT /v1/path/profile` | bearer | Saves any subset of `segment`, `residencyYear`, `specialtyId`, `examId`, `targetDate`, `dailyMinutes`, and `complete: true`. Returns the profile as saved. A refusal is `VALIDATION_FAILED` with a message written for the doctor. |

## Invariants

- **A save is applied under the row's lock** (`select … for update` in one transaction), so two devices saving
  different answers at once both land. Two *first* saves race on the insert: it is `on conflict do nothing`, and the
  loser re-runs its change on the winner's row under the lock, so it merges instead of overwriting.
- **The stage comes first.** Nothing else can be saved before a `segment`. A resident must have a `residencyYear`;
  other stages never do. A specialty applies only to residents and practising doctors, who always have one.
- **The server fills what follows from an answer.** A new stage drops what no longer applies, gets the default
  specialty (General Medicine) when it needs one, and its default exam when the old exam isn't offered to it; daily
  time starts at Rx's suggestion, 30 minutes. A new exam or residency year resets the date to the exam's usual date
  (`target_date_set_by = calendar`), unless the doctor set the date themselves (`doctor`). An exam change always
  takes the new exam's usual date unless `targetDate` comes with it.
- `examId` must be offered to the stage; `targetDate` must be after today (India date) and within 6 years
  (`MAX_EXAM_YEARS_AHEAD` / `latestExamDate` in contracts, shared with the app's month stepper).
- **A date never goes stale silently.** On every read and save, a date Rx set (`calendar`) that is no longer after
  today is re-derived from the exam's calendar (the next sitting). A date the doctor set is kept, and `complete`
  refuses it with `VALIDATION_FAILED` "Your exam date has passed; choose a new one."
- **A stored id the catalogue no longer has is unset, never an error.** An unknown stage clears the answers that hang
  off it (the doctor resumes at the stage step); an unknown exam or specialty reads as unanswered (and an unknown
  exam's Rx-set date with it).
- `complete: true` needs every answer; it sets `completed_at` once. Later saves (R1-10's switch screen) keep it, so a
  finished doctor goes home on every app start; an unfinished one resumes at `step`.

## Preview (PROVISIONAL until the planner, R1-06)

Computed by the server (`domain/preview.ts`) whenever there is a date and a daily time; the app never computes it.

- One pass through the path takes `PASS_MINUTES = 5100` minutes of reading and questions.
- The last 20% of the days to the exam (at most 90) are kept for mocks and final revision:
  `planDays = daysLeft − min(90, ⌊0.2 · daysLeft⌋)`.
- `rounds = ⌊planDays · dailyMinutes / PASS_MINUTES⌋`; `roundsByMinutes` gives it for every daily time.
- `pathDoneBy = today + ⌈rounds · PASS_MINUTES / dailyMinutes⌉` days (0 rounds: one pass, which ends after the exam).
- `firstMock` = the first Sunday at least 21 days from today, or half-way to the exam when that comes first.
- `monthsLeft` counts whole months ("That's 17 months").

`PASS_MINUTES` is set so the approved Goal board's example holds (a first-year resident on 10 Dec 2026, exit exam
May 2028: 15 min → 1 round, 30 → 2, 45 → 3; done by Nov 2027; first mock 3 Jan). The planner replaces the constant
with the topic map's real minutes.

## Clients

- The learner app's Welcome reads `GET /v1/path/profile` for a signed-in doctor and goes to `/onboarding/stage`,
  `/onboarding/goal` or `/home` by `step`. Every answer is saved when given; saves run one after another.
- `/home` is scaffolding until the taster (R1-05) and Today (R1-06).
