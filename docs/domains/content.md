# content

Owns the `content` Postgres schema: the books notes are built from, their chapters, topics, every version of a
topic's note (typed blocks, questions with Medico's explanation, cards) with its provenance and the doctor's
sign-off, and an audit row for every admin write. Scaffolding for spine steps 8, 10 and 11: the reader (R1-04), the
taster (R1-05) and the planner (R1-06) read from here. Real notes are R1-03, written against this spec.

The canonical shapes live once in `@skillrx/contracts` (`content-blocks.ts`, `content-document.ts`, `content.ts`).
This page is the authoring guide; where it and the contract disagree, the contract wins and this page is the bug.

## Tables

| Table | Holds | Notes |
| --- | --- | --- |
| `content.books` | `slug` (unique), `title`, `edition`, `specialty_id` | `specialty_id` is a curriculum catalogue id, checked by the service (no cross-context key). |
| `content.chapters` | `book_id`, `number` (unique per book), `title`, `page_from`, `page_to` | |
| `content.topics` | `slug` (unique, for good), `chapter_id`, `sort_order`, `live_version_id`, `withdrawn_at` | Placement is the live version's, copied on publish (before the first publish, the draft's). |
| `content.topic_versions` | `version` (per topic, from 1), `status` (`draft` · `published` · `discarded`), `document` (jsonb, the validated import document), `content_hash`, provenance (`source_book_slug/title`, `source_edition`, `source_page_from/to`, `drafting_model`, `drafted_at`, `review_model`), `edited_by`, sign-off (`signed_off_by`, `reviewer_display`, `sign_off_note`, `signed_off_at`), `withdrawn_at`, `withdraw_reason` | At most one `draft` per topic (partial unique index). A `published` row must carry its sign-off (check constraint) and is never edited again, except to record a withdrawal. Discarded drafts are kept so version numbers and the audit trail stay unambiguous. |
| `content.audit` | `at`, `actor_id` (the admin's doctor id), `action`, `target` (`topic:<slug>`, `book:<slug>`, `book:<slug>/chapter:<n>`), `version`, `detail` (jsonb), `trace_id` | Written in the same transaction as the change. `ops` owns the platform audit log (`ops.md`); until it exists, each context keeps its own, readable through its own route. |

Migration `0003` (generated).

## Endpoints

Learner routes need a signed-in doctor (`AuthGuard`). Admin routes need an admin (`AdminGuard` from identity:
a phone in `ADMIN_PHONES`, checked on every request; no token is 401, a doctor is 403). Phase 1 has no console UI:
the admin routes are what the ops connector (next item) calls in process, so each is complete on its own.

| Route | Who | Does |
| --- | --- | --- |
| `GET /v1/topics/:slug` | doctor | The live version: topic (title, high-yield, segments with minutes), version number and date, trust line, warm-up ids, blocks, questions, cards. Never a draft: never published, withdrawn and unknown are all `NOT_FOUND`. |
| `GET /v1/books` | doctor | Books with at least one live topic, with the count. |
| `GET /v1/books/:slug/toc` | doctor | A book's chapters with their live topics in order (title, order, high-yield, segments and minutes, version). Empty chapters left out. For the planner. |
| `PUT /v1/admin/content/books/:slug` `{title, edition, specialtyId}` | admin | Creates or updates a book. Unknown specialty: `VALIDATION_FAILED`. |
| `PUT /v1/admin/content/books/:slug/chapters/:number` `{title, pages:{from,to?}}` | admin | Creates or updates a chapter. No book: `NOT_FOUND`. |
| `GET /v1/admin/content/topics` | admin | Every topic: title, book, chapter, order, `learnerState` (`live` · `withdrawn` · `unpublished`), live version and reviewer, draft version and hash. |
| `GET /v1/admin/content/audit` | admin | The newest 100 audit rows. |
| `POST /v1/admin/content/validate` (any body) | admin | Dry run. Always 200: `{valid, issues:[{path, message}], summary}`; the summary has the hash and the block ids kept, added and removed against the live version. Writes nothing. |
| `POST /v1/admin/content/import` (a document) | admin | Creates the topic's draft (and the topic, the first time). |
| `GET /v1/admin/content/topics/:slug` | admin | The topic and every version: status, live, hash, provenance, sign-off, withdrawal. |
| `GET /v1/admin/content/topics/:slug/draft` | admin | The draft with its document and block-id changes. No draft: `NOT_FOUND`. |
| `PUT /v1/admin/content/topics/:slug/draft` (a document) | admin | Replaces the draft. The document's `topic.slug` must be `:slug`. No draft: `NOT_FOUND`. |
| `DELETE /v1/admin/content/topics/:slug/draft` | admin | Discards the draft (kept as `discarded`). The live version is untouched. |
| `POST /v1/admin/content/topics/:slug/publish` `{contentHash, reviewer, note}` | admin | The sign-off: the calling admin signs off the draft whose hash they reviewed; it becomes the live version. |
| `POST /v1/admin/content/topics/:slug/withdraw` `{reason}` | admin | Takes the topic away from learners. |

## Lifecycle and invariants

```
import ─► draft ──sign-off──► published (live) ──withdraw──► nothing for learners
            │  ▲ replace              ▲ the next version's sign-off supersedes it
            └─► discarded
```

- **Nothing reaches a learner unsigned (D-19).** Only `published` versions are served, and a published row cannot
  exist without its signer, the name on the trust line and the time. The signer is always the calling admin
  (`signed_off_by`), so a sign-off cannot be attributed to someone else; `reviewer` is how the trust line names
  them ("Dr A. Rao, MD").
- **The reviewer signs off a hash.** `contentHash` is the SHA-256 of the document's canonical JSON (keys sorted, no
  whitespace). Publishing needs the draft's current hash: a draft replaced after the review is `CONFLICT`, so it has
  to be reviewed again. Before publishing, the draft is validated again and its book and chapter must still exist.
- **Versions are immutable.** A change to a published note is a new version: import a new draft, sign it off. The
  previous version stays in the history (`published`, not live).
- **Withdraw = `NOT_FOUND`, never a fall-back.** A topic is withdrawn because something in it is wrong, and the
  version before may carry the same error, so learners get nothing until a new version is signed off. To restore an
  older version, import its document as a new draft and sign it off. Withdrawal is recorded on the version
  (`withdrawn_at`, `withdraw_reason`) and on the topic.
- **Every admin write is audited** in the same transaction (`content.book.create|update`,
  `content.chapter.create|update`, `content.draft.import|replace|discard`, `content.publish`, `content.withdraw`), with
  the admin's id and the request's trace id. A request that changes nothing writes no audit row.
- **Retries are answered, not repeated.** The same import or replace again (same hash) returns the draft; the same
  sign-off again returns the topic; discarding when there is no draft and withdrawing a withdrawn topic return 200.
  A *different* import while a draft exists is `CONFLICT` (replace it on purpose, or discard it). Importing a document
  identical to the live version is `CONFLICT` (nothing to review).
- **One writer at a time per topic.** Every topic write reads the topic under its row lock and decides from that state
  (`domain/lifecycle.ts`), so two admins act one after the other. Two first imports of one slug make one topic and one
  draft.
- **Errors.** A malformed document is `VALIDATION_FAILED` (400) with `error.issues: [{path, message}]` (up to 50), paths
  dotted from the document root (`blocks.3.content`). A missing book or chapter is `VALIDATION_FAILED` at `topic.book`
  or `topic.chapter`. Request bodies are limited to 1 MiB.

## The import format (authoring spec)

One JSON document per topic version, `schemaVersion: 1`. The pipeline writes it; an editor replaces it; the doctor
signs off its hash; the reader is served it. Check a document with `POST /v1/admin/content/validate` before importing.

```jsonc
{
  "schemaVersion": 1,
  "topic": {
    "slug": "fever-of-unknown-origin",          // the topic's id for good: lowercase, digits, dashes
    "title": "Fever of unknown origin",
    "book": "harrisons-21e",                    // a book slug (PUT the book first)
    "chapter": 20,                              // a chapter number in that book (PUT it first)
    "order": 1,                                 // position in the chapter
    "highYield": true,
    "segments": [{ "segment": "resident", "minutes": 15 }, { "segment": "pg", "minutes": 10 }]
  },
  "source": { "pages": { "from": 134, "to": 140 }, "guidelines": ["ICMR 2024", "NTEP 2025"] },
  "drafting": { "model": "gemini-2.5-pro", "draftedAt": "2026-12-10T09:00:00Z", "reviewModel": "gemini-2.5-pro" },
  "warmup": ["q-fuo-duration"],                 // up to 3 question ids
  "blocks": [ /* typed blocks, in reading order */ ],
  "questions": [ /* see Questions */ ],
  "cards": [ /* see Cards */ ]
}
```

A complete, valid example using every block type (fictional, not medical content) is
`services/core/test/fixtures/sample-topic.json`.

### Rich text

Wherever a block says *rich*, give either a plain string or a list of spans:
`[{ "text": "Fever above " }, { "text": "38.3 °C", "bold": true }, { "text": "adult Still's", "concept": "adult-onset-stills", "italic": true }]`.
`bold` and `italic` are `true` or left out. `concept` is a concept slug from the curriculum map (the peek card,
R1-20); link sparingly, only what is worth a detour. No HTML or Markdown.

### Blocks

Every block has `type`, an `id` and optionally `page` (`{ "from": 134 }` or `{ "from": 134, "to": 135 }`: shown as
"H21 p.134") and `segments` (the depths that show it; left out, every segment the topic serves).

| `type` | Fields | Use |
| --- | --- | --- |
| `heading` | `level` 1 or 2, `text` | Level 1 starts a numbered section ("1 · What counts as FUO"); level 2 is a sub-heading. |
| `text` | `content` (rich) | Teaching prose: a concept. |
| `pearl` | `content` (rich) | A high-yield pearl. Becomes a card. |
| `trap` | `title`?, `content` (rich) | "Where people go wrong": why the wrong answer felt right. |
| `india` | `content` (rich), `sources` (1–10) | "India vs the textbook": where Indian practice differs (NTEP, ICMR, cost). |
| `table` | `caption`?, `columns` (1–8), `rows` (each a list of rich cells, one per column) | |
| `figure` | `kind` (`image` · `diagram` · `algorithm`), `url` (https), `alt`, `caption`? (rich), `credit` | Real images first; a redraw says so in `credit` ("Redrawn from Harrison's Fig. 20-1"). |
| `list` | `style` (`bullet` · `number`), `items` (rich, 1–40) | |
| `mnemonic` | `mnemonic`, `expansion` (rich) | Becomes a card. |
| `case` | `title`?, `presentation` (rich), `steps` (1–12: `prompt` rich, `questionId`?, `reveal` rich) | A case walked as a patient (case mode). |
| `question` | `questionId` | An in-note question: shows that question here. |
| `summary` | `points` (rich, 1–20) | |

### Questions

```jsonc
{
  "id": "q-fuo-duration",
  "stem": "How long must a fever last before it counts as FUO?",          // rich
  "options": [{ "key": "A", "text": "1 week" }, { "key": "B", "text": "3 weeks" }],   // 2–5, keys A–E
  "correct": "B",
  "explanation": {
    "whyYourPickFeltRight": { "A": "…" },   // one per WRONG option, and only those
    "whyRight": "…",
    "memoryCues": ["…"],                      // 1–5
    "allOptions": { "A": "…", "B": "…" },     // one per option
    "references": [{ "source": "Harrison's 21e, Ch. 20", "page": 134 }]
  },
  "stillConfused": [{ "kind": "opener", "title": "…", "body": "…" }],  // optional, 2–8 cards; kinds: opener, concept, compare, case, pearl, recap
  "difficulty": "easy",                       // easy · medium · hard
  "tags": ["fuo"],
  "teaches": ["b-fuo-definition"]             // the block(s) that teach it; a wrong pick links back to the first
}
```

### Cards

`{ "id": "c-…", "front": rich, "back": rich, "sourceBlockId": "b-…", "kind": "auto" | "manual" }`. `auto`: made by the
pipeline from a pearl, a mnemonic or a block learners miss; `manual`: written by an editor.

### Rules the importer enforces

1. Ids (`topic.slug`, block, question, card ids) are 1–64 lowercase letters, digits or dashes, unique within their
   kind in the topic.
2. **Keep block ids across versions.** Ink, saves and progress anchor to block ids. When you revise a block, keep its
   id; give a new block a new id. The validate and import responses list ids kept, added and removed against the live
   version: a removed id orphans whatever learners anchored to it.
3. Every `question` block, `case` step `questionId` and `warmup` id names a question in the document; every `teaches`
   and card `sourceBlockId` names a block.
4. **Retention, not recognition:** an in-note question sits after the block that teaches it, and never directly
   under it (aim for one or two blocks later).
5. Every wrong option has a *why it felt right*; every option has an *all options* line; `correct` is an option.
6. A table row has exactly one cell per column. A figure URL is https and has `alt` and `credit`.
7. A block's `segments` are among the topic's; a segment is listed once in `topic.segments`.
8. `source.pages` lie within the chapter's pages. Unknown fields anywhere are refused.

## Clients

- The reader (R1-04) renders `blocks` in order, shows a `question` block's question from `questions`, keeps the
  explanation tabs in `explanation`, and shows `trust` as the trust line. Questions arrive with their answer and
  explanation so the reader works offline; attempts and Sure/Guess are recorded server-side by `learning` (R1-04).
- The planner (R1-06) reads `GET /v1/books/:slug/toc`.
