# curriculum

Owns the reference catalogue: stages (segments), specialties and their textbooks, exams and their usual calendars.
Later: syllabi and exam weightings. Spine steps 2–3. The book → chapter → topic map lives with the notes in
`content` (R1-02, `content.md`): a topic exists because a note is built for it, and its placement is versioned and
signed off with that note.

## Tables

None yet. The release-1 catalogue is data in code (`modules/curriculum/domain/catalogue.ts`), served by
`CatalogueService`, so it is identical on every database, reviewed like code and never edited by hand in a table.
When the console starts editing curricula (R1-02) it moves behind a repository; the service keeps its shape.

## Catalogue (release 1)

| Stage | Specialty | Exams offered (first is the default) |
| --- | --- | --- |
| `mbbs` MBBS student | — | MBBS university exam, NEET PG, USMLE Step 1 |
| `pg` PG aspirant | — | NEET PG, INI-CET, USMLE Step 1, USMLE Step 2 CK, PLAB 1, AMC MCQ |
| `resident` Resident (year 1–3) | yes | Exit exam (MD/MS university), NEET SS |
| `practice` Clinical practice | yes | USMLE Step 3, PLAB 2, AMC clinical, NEET SS |

**Open and closed stages** (ADR-0050). `STAGES_OPEN` lists the stages a doctor can choose; unset, `resident,practice`. `options()`
gives only the open stages and their exams; `closed()` gives the rest, to name a goal already saved; `stageOpen(id)` is what path
asks before a save. `segment(id)` and `exam(id)` still know every stage and exam.

Specialties (pilot): General Medicine (MD, Harrison's 21e), General Surgery (MS, Bailey & Love 28e), Obstetrics &
Gynaecology (MS, Williams Obstetrics 26e), Radiation Oncology (MD, Perez & Brady 8e; ADR-0031, book `perez-brady-8e`,
short label "PB8"), Anaesthesiology (MD, Morgan & Mikhail 7e), Paediatrics (MD, Nelson 22e) and Orthopaedics (MS,
Apley & Solomon 10e; all three ADR-0046). Textbook editions are defaults "set by Rx" until licensing confirms them.
Stages without a specialty learn on the pilot subject, Medicine.

Exam calendars are usual months, never announced dates (D-21 open): MBBS university Jun/Dec; NEET PG Aug; INI-CET
May/Nov; NEET SS Dec; Exit exam May; PLAB 1 Feb/May/Aug/Nov. USMLE, PLAB 2 and AMC are booked any time (`rolling`,
6–9 months' lead).

## Endpoints

| Route | Auth | Does |
| --- | --- | --- |
| `GET /v1/onboarding/options` | bearer | The open stages (with their exams), specialties, exams (`calendar`, `status: usual|announced`, `announcedDate`), daily times `[15, 30, 45, 60]`. |

## Invariants

- **Usual date** (`domain/calendar.ts`), from today's India date: an announced date still ahead wins; a months calendar
  gives the 15th of the next listed month at least 30 days away; a residency exit exam adds a cycle for a first-year
  resident (year 1 sits two Mays ahead, years 2 and 3 the next May); a rolling exam is `leadMonths` ahead. Always
  editable by the doctor.
- Each specialty carries `plannedPassMinutes` (5100 today): the minutes one pass of its curriculum is planned to take.
  Path uses it for the preview while the live notes' minutes fall short of it (`provisional`). It is not sent to the
  app. `learningSpecialtyId()` names the specialty a stage without one learns on (Medicine).
- Other contexts read the catalogue only through `CatalogueService` (`modules/curriculum/index.ts`).
