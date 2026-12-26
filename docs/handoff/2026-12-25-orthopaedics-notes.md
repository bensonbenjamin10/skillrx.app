# Orthopaedics notes: status

- **What:** notes for Apley & Solomon's System of Orthopaedics and Trauma 10e (`content/orthopaedics`, book `apley-solomon-10e`), written
  without the book, on Benson's request of 25 Dec 2026 to do the departments with the most seats next. The coordinator chose the
  book; Benson may change it.
- **Plan:** 57 notes over all 32 chapters. `PLAN.md` (every slug, chapter and scope), `BRIEF.md` (builder and reviewer rules) and `FACTS.md`
  (shared doses with sources) are in the project's shared files, `content/chapter-maps/ortho-run/`. A copy of unfinished files is in its `wip/`.
- **Rule for this run:** a dose, limit or time window that nobody can confirm comes out of the note, it is not left in a side file.
- **All 57 notes** are written, reviewed by ten separate agents, and in this repository. One more agent compared all of them with each other,
  the shared doses and the surgery and medicine notes.
- **On staging (26 Dec 2026, 10:01 IST), on Benson's choice "Load all, chapter list by SQL":** the book (`pagesVerified: false`), all 66
  pictures (60 imported, 6 already in the library), the 3 parts and 32 chapters, and all 57 notes as drafts. The chapters went in by SQL, not
  through the connector card: one transaction, checked against the reviewed file, one audit row with `via` and trace id
  `sql-contents-import-20261226`. Every picture's hash, size and source was compared with the notes that use it. Production was not touched.
- **Pages:** every page is the placeholder 1; learners see none.
- **Nothing is live. Next:** Benson reads the notes and publishes (`publish_topics`, up to 50 a card, so two cards). A later correction needs its
  merge, a redeploy of `core`, then `load_topic_drafts` with the note's slug.

## Second pass (from 26 Dec 2026)

Benson asked for depth and pictures in all the new subjects. Every note is being rewritten for a first-year resident to the shared standard
(`content/chapter-maps/NOTE-STANDARD.md` in the project's shared files): introduction, terms spelled out, bedside and operative skills as steps, 2 to 4
pictures, and a source for what was from memory. Order and agent brief: `ortho-run/DEEPEN.md`; unfinished files: `ortho-run/wip2/`; proposed concepts for
tap-to-explain links: `ortho-run/concepts/`. Drawings still wanted are listed in each `.media.md`.

- **Done and reviewed (16):** ortho-dx, orthop-operations, fracture-healing, fracture-nonunion, fracture-open, polytrauma, fracture-child, elbowchild,
  femurinj, hipinj, wristinj (2), ankleinj, tibiainj, spineinj, back-disc.
- **Next:** the other 41, then concept links, then import the new pictures and load the new versions on staging as drafts. The drafts now on staging are the first pass.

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
