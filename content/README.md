# Content pack: Medicine (Harrison's 21e), R1-03

**Status: draft — awaiting doctor sign-off (Dr Benson Benjamin MD).** Nothing here reaches a learner until it is
imported as a draft and signed off by hash (`docs/domains/content.md`, D-19).

## What is here

| File | What |
| --- | --- |
| `medicine/book.json` | The book (`harrisons-21e`, "H21", specialty `general-medicine`) and its chapters, as the bodies of `PUT /v1/admin/content/books/:slug` and `PUT …/chapters/:number`. Each chapter names its `part` of the book ("Infectious diseases"), which the Library groups by, and carries a `verify` note: chapter numbers other than 20 and **all page ranges are unverified estimates** to be checked against the licensed copy before import. |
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
cards. Segments: resident, PG, MBBS. Media is added per topic as planned in each `<slug>.media.md` (`docs/agents/content-media.md`; plan and reviews in the project files, `skillrx/design/reviews/pilot-media-plan*.md`): AKI has three pictures and a case lesson, IE a Janeway photo and CAP a labelled lobar X-ray (13 Dec 2026); an FUO picture and two short videos follow. Block-level page refs are left out until pages are verified. Level-1 heading text carries
no number: the reader numbers sections. Drafting model: `claude-opus-5-5`; no review model has run yet.

## Validate

```sh
cd /home/user/skillrx.app && pnpm content:validate
```

It parses each topic with `TopicDocument` from `packages/contracts` (the field schema plus `documentIssues`: ids,
references, question placement, explanations, algorithm trees) and `book.json` with `UpsertBookBody` /
`UpsertChapterBody`, and checks each topic's chapter exists and its `source.pages` lie within the chapter's pages.
The server-only checks (book and chapter rows exist, block-id stability against a published version) run at import.

## Import (admin, or the ops connector calling the same routes)

1. `PUT /v1/admin/content/books/harrisons-21e` with `book.json`'s `book`.
2. `PUT /v1/admin/content/books/harrisons-21e/chapters/<number>` with each chapter's `{title, pages}` (after
   correcting the numbers and pages).
3. `POST /v1/admin/content/validate` with a topic document (dry run), then `POST /v1/admin/content/import`.
4. The reviewing doctor reads the draft (`GET …/topics/:slug/draft`) and signs off its `contentHash` with
   `POST …/topics/:slug/publish`.

Block, question and card ids are permanent: when revising, keep ids; a changed answer needs a new question id.
