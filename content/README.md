# Content pack: Medicine (Harrison's 21e), R1-03

**Status: draft — awaiting doctor sign-off (Dr Benson Benjamin MD).** Nothing here reaches a learner until it is
imported as a draft and signed off by hash (`docs/domains/content.md`, D-19).

## What is here

| File | What |
| --- | --- |
| `medicine/book.json` | The book (`harrisons-21e`, "H21", specialty `general-medicine`) and its chapters, as the bodies of `PUT /v1/admin/content/books/:slug` and `PUT …/chapters/:number`. Each chapter carries its title and `part` exactly as printed ("Infectious Diseases"), which the Library groups by, and a `verify` note; `content:validate` holds title, part and pages equal to the contents file's. Chapter numbers and pages come from the publisher's 21e contents (end = next chapter's start − 1); Benson checked the start pages against his print on 13 Dec 2026. DKA sits under ch 405, Complications. |
| `medicine/harrisons-21e.contents.json` | The whole book's numbered contents (R1-61): 20 parts, their sections, 492 chapters with printed titles and start pages, the online-only items apart, its source and who checked it. Read by script from the publisher's contents PDF (script and PDF in the project files, `skillrx/content/harrisons-21e-contents/`). `content:validate` checks it against its schema and rules (`packages/contracts/src/book-contents.ts`: numbers with no gap, rising start pages, counts) and against the hash beside it. |
| `medicine/harrisons-21e.contents.sha256` | The hash of the contents file as the server reads it. Change it in the same commit as the file (`content:validate` prints the new one), here and in `packages/contracts/src/book-contents-reviewed.ts` (`REVIEWED_CONTENTS`, which the validator holds equal): the server imports only the file its build records there. |
| `medicine/fever-of-unknown-origin.json` | **The taster** (Ch. 20). Carries the Welcome pearl and the "salmon rash, ferritin 8,000" quick check. |
| `medicine/infective-endocarditis.json` | Duke-ISCID 2023, ESC 2023. |
| `medicine/community-acquired-pneumonia.json` | ATS/IDSA 2019, ICS/NCCP 2012. |
| `medicine/diabetic-ketoacidosis.json` | 2024 hyperglycaemic crises consensus (ADA/EASD/JBDS/AACE/DTS), JBDS. |
| `medicine/acute-kidney-injury.json` | KDIGO 2012. |
| `validate.ts` | Offline check of every topic against the import contract. |

Each topic is one import document (`schemaVersion: 2`, ADR-0008; converted from v1 on 12 Dec 2026 with the same
positional part ids the API gives the live v1 versions, `r1…`, `i1…`, `p1…`, `s1…`, so nothing anchored moves) written in our own words from the textbook and the named
guidelines: typed blocks with level-1 sections and minutes, pearls, traps, India blocks, an algorithm, tables, a
summary, 5–6 in-note questions with the five-tab explanation (some with "Still confused?" decks), warm-up ids and
cards. Segments: resident, PG, MBBS. Media is added per topic as planned in each `<slug>.media.md` (`docs/agents/content-media.md`; plan and reviews in the project files, `skillrx/design/reviews/pilot-media-plan*.md`): AKI has three pictures and a case lesson, IE a Janeway photo and CAP a labelled lobar X-ray (13 Dec 2026); an FUO picture and two short videos follow. Block-level page refs are left out until each block's pages are checked in the print. Level-1 heading text carries
no number: the reader numbers sections. Drafting model: `claude-opus-5-5`; no review model has run yet.

## Validate

```sh
cd /home/user/skillrx.app && pnpm content:validate
```

It parses each topic with `TopicDocument` from `packages/contracts` (the field schema plus `documentIssues`: ids,
references, question placement, explanations, algorithm trees) and `book.json` with `UpsertBookBody` /
`UpsertChapterBody`, and checks each topic's chapter exists and its `source.pages` lie within the chapter's pages.
The book's contents file is checked too (see the table above).
The server-only checks (book and chapter rows exist, block-id stability against a published version) run at import.

## Import (admin, or the ops connector calling the same routes)

1. `PUT /v1/admin/content/books/harrisons-21e` with `book.json`'s `book`.
2. The chapters: for a book with a contents file (Harrison's 21e), the whole book's parts, sections and chapters
   are imported from that file in one confirmed step, never chapter by chapter:
   `POST /v1/admin/content/books/<slug>/contents/preview` with the file, then
   `PUT /v1/admin/content/books/<slug>/contents` with `{file, hash, base}` from the preview (through the connector:
   `import_book_contents` with the file; the admin confirms on the card). The server accepts only the file whose
   hash its build records (`REVIEWED_CONTENTS`), so a changed file is imported after its merge is deployed.
   Once a book's contents are imported, a single chapter is no longer saved on its own. For a book with no contents
   file, `PUT /v1/admin/content/books/<slug>/chapters/<number>` with the chapter's `{title, part, pages}` from
   `book.json`.
   A doctor's "read this part first" choice (Plan with Rx) is kept by the part's name, so a part that changes its
   name drops it: the import's preview warns when a name goes. A first name (no part stored) is safe.
   The import never touches a note: after it, re-import each live note from the repo (checked pages) and sign it
   off, so its trust line names the chapter and pages as printed.
3. `POST /v1/admin/content/validate` with a topic document (dry run), then `POST /v1/admin/content/import`.
4. The reviewing doctor reads the draft (`GET …/topics/:slug/draft`) and signs off its `contentHash` with
   `POST …/topics/:slug/publish`.

Block, question and card ids are permanent: when revising, keep ids; a changed answer needs a new question id.

## Surgery and OBGYN (25 Dec 2026)

`surgery/` (`bailey-love-28e`), `obstetrics/` (`williams-obstetrics-26e`) and `gynaecology/` (`williams-gynecology-4e`) are
written without the books, at Benson's request: from the drafting model's own knowledge, checked against guidelines. Chapter
numbers and names come from public contents listings, not the print. **Every page is the placeholder 1**, which the format
requires; no block, question or card names a page. Before any of them is published the Library must stop showing the
placeholder page, and must show both OBGYN books (it shows one book for a specialty today). Facts not yet confirmed
against a source are marked UNCHECKED in each note's `.media.md`.

## Paediatrics (25 Dec 2026)

`paediatrics/` (`nelson-pediatrics-22e`) is written the same way: without the book, from the drafting model's own knowledge,
with every dose checked against a current guideline before review and again by a second agent. The chapter list (770 short
chapters) is from the publisher's page, not the print, so one note teaches several chapters (`alsoCovers`). Every page is the
placeholder 1. Facts not confirmed against a source are marked UNCHECKED in each note's `.media.md`. Shared doses are kept in
one sheet so that notes agree: `content/chapter-maps/paediatrics-run/DOSES.md` in the project's shared files.

## Orthopaedics (25 Dec 2026)

`orthopaedics/` (`apley-solomon-10e`) is written the same way, without the book. Its 32 chapter names and three parts are from the
publisher's listing, which prints no numbers; every page is the placeholder 1. A dose, limit or angle that changes care was confirmed
in a source or left out of the note; what is standard teaching is listed in each `.media.md`. Status: `docs/handoff/2026-12-25-orthopaedics-notes.md`.

## Anaesthesiology (26 Dec 2026)

`anaesthesiology/` (`morgan-mikhail-7e`) is written the same way: without the book, its 59 chapters from two public listings that
agree, every page the placeholder 1. Doses are held in one sheet so that notes agree, and a second agent checks every note. The notes
are compiled from short text files: change the `.note`, then the JSON (`content/chapter-maps/anaes-run/` in the project's shared
files: `src/`, `compile.py`, `BRIEF.md`, `DOSES.md`, `PLAN.md`). Facts not confirmed are marked UNCHECKED in each `.media.md`.
