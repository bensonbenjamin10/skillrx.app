# Orthopaedics notes: status

- **What:** notes for Apley & Solomon's System of Orthopaedics and Trauma 10e (`content/orthopaedics`, book `apley-solomon-10e`), written
  without the book, on Benson's request of 25 Dec 2026 to do the departments with the most seats next. The coordinator chose the
  book; Benson may change it.
- **Plan:** 57 notes over all 32 chapters. `PLAN.md` (every slug, chapter and scope), `BRIEF.md` (builder and reviewer rules) and `FACTS.md`
  (shared doses with sources) are in the project's shared files, `content/chapter-maps/ortho-run/`. A copy of unfinished files is in its `wip/`.
- **Rule for this run:** a dose, limit or time window that nobody can confirm comes out of the note, it is not left in a side file.
- **All 57 notes** are written, reviewed by ten separate agents, and in this repository. One more agent compared all of them with each other,
  the shared doses and the surgery and medicine notes.
- **To load them (after the merge is deployed; a content-only merge needs a redeploy of `core`):** create the book with `upsert_book` and
  `pagesVerified: false`; Benson presses the button on the contents import (`apley-solomon-10e.contents.json`); import the pictures in each
  `.media.md`'s table; `load_topic_drafts` with the book's slug, 50 a time.
- **Nothing is loaded or live.** Benson reads the notes and publishes.

## Still from memory

Classifications, anatomy, named signs and routes for needles and portals are standard teaching, listed as such in each `.media.md`.
"Watch healed rickets for a year before correcting a deformity" rests on one 109-knee abstract; the note says so.

## Points to settle in other subjects' notes

- `surgery/extrem-fractures-open-compartment` and `masscas-disaster-conflict-blast`: "about 6 hours" of warm ischaemia. The BOA standard on
  arterial injury (June 2026) says no ischaemic time is safe and asks for revascularisation to start within 1 hour of arrival.
- `orthopaedics`: drill sizes other than 3.5 mm, nail entry points and flap choice by thirds of the leg are standard teaching, not opened in a source.
- `surgery/trauma-torso-abdomen`: pelvic binder off at 24 to 48 hours; BOAST 2018 says ideally within 24.
- `surgery/trauma-torso-abdomen`, `trauma-primary-survey`: urethrogram before any catheter; BOAST allows one gentle attempt.
- `surgery/trauma-primary-survey`: lactate below 2 for early fixation; the other notes say below 4.
- `medicine/septicarthritis-joint-infection`: 2 to 4 weeks of antibiotics in adults; the 2023 SANJO guideline gives 3 to 6 for a large joint.
- `medicine/brucella-undulant-fever` and `medicine/tb-treatment-prevention`: length of treatment for spinal and bone tuberculosis differs from 12 months.
