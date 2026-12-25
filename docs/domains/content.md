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
| `content.books` | `slug` (unique), `title`, `edition`, `short_label`, `specialty_id` | `specialty_id` is a curriculum catalogue id, checked by the service (no cross-context key). `short_label` is how page refs name the book ("H21" in "H21 p.134"). |
| `content.book_parts` | `book_id`, `number` (unique per book, from 1), `title` as printed | A numbered part of the book (R1-93). Written only by the import of the book's contents file (R1-94), never one at a time. `(id, book_id)` is unique so a chapter's key can hold its part to its own book. |
| `content.book_sections` | `part_id`, `number` (unique per part, from 1), `title` as printed | A numbered section inside a part; half of Harrison's parts have none. `(id, part_id)` is unique for the chapter's key. |
| `content.chapters` | `book_id`, `number` (unique per book), `title`, `part`, `part_id`, `section_id`, `page_from`, `page_to` | `part_id`, `section_id` (nullable): the numbered part and section, null until the book's contents are imported. `(part_id, book_id)` references `book_parts (id, book_id)` and `(section_id, part_id)` references `book_sections (id, part_id)`, with a check that a section never stands without its part (a composite key with a null in it is not checked). `part` (nullable text): the part's name, which the Library of R1-36, the Path and Your weeks group by; set through `PUT …/chapters/:number` (connector `upsert_chapter`: left out keeps it, `null` clears it), and by the contents import, which writes the printed name. It goes once those read `part_id`; a stored "first" of kind part names its part by this text and must be re-keyed by part number first. `page_to` null: open-ended (the book's last chapter). |
| `content.topics` | `slug` (unique, for good), `chapter_id`, `sort_order`, `live_version_id`, `withdrawn_at` | Placement is the live version's, copied on publish (before the first publish, the draft's). `(id, live_version_id)` references `topic_versions (topic_id, id)`, so the live version is always one of the topic's own. |
| `content.topic_versions` | `version` (per topic, from 1), `status` (`draft` · `published` · `discarded`), `document` (jsonb, the validated import document), `content_hash`, provenance (`source_book_slug/title/short_label`, `source_edition`, `source_chapter_number/title`, `source_page_from/to`, `drafting_model`, `drafted_at`, `review_model`), `edited_by`, sign-off (`signed_off_by`, `reviewer_display`, `sign_off_note`, `signed_off_at`, `self_reviewed`), `withdrawn_at`, `withdraw_reason`, the summary (`meta`, `outline`, `checks`) | At most one `draft` per topic (partial unique index). A `published` row must carry its sign-off, `self_reviewed` included (check constraint) and is never edited again, except to record a withdrawal. Discarded drafts are kept so version numbers and the audit trail stay unambiguous. |
| `content.media` | `id` (ours, for good), `kind` (`image` · `video`), `status` (`ready` · `processing` · `unavailable`), `sha256` (unique: the original file's), `width`, `height`, `bytes`, `content_type`, `variants` (jsonb `[{width, height, bytes}]`), `provenance` (the MediaSource it was imported under), `provider`, `provider_ref`, `created_by` | The media library (ADR-0008 §4, R1-28). An id never changes its file: the same file again is a retry, another file is `CONFLICT`. A note pins an image by `asset {sha256, width, height}`, so a signed-off picture cannot change behind its pin. Bytes live in the media bucket (`OBJECT_STORE`, the `ObjectStoragePort` of ADR-0001/0008; S3-compatible: a Railway bucket on staging, R2 or S3 by env only), keys `media/<sha256>/original` and `media/<sha256>/<width>.webp`. Migration `0025`. |
| `content.search_passages` | `topic_id`, `version_id` (the live version), `book_id`, `kind` (`block` · `question`), `anchor_id`, `part`, `seq`, `block_type`, `title`, `section`, `section_id`, `text`, `page_from/to`, `segments`, `topic_segments`, `text_hash`, `tsv` (generated), `embedding vector(768)`, `embed_model`, `embedded_at`, `embed_failures` | The search index (ADR-0014): see "Search index" below. Migrations `0030` (custom: `CREATE EXTENSION IF NOT EXISTS vector`, the one allowlisted non-generated migration), `0031`, `0035` (`section_id`) and `0040` (`topic_segments`). |
| `content.concept_homes` | `slug` (the key), `topic_id`, `version_id`, `book_id`, `block_id`, `section`, `name`, `definition` (jsonb spans) | Where each concept is taught: the live note that declares it (R1-20, ADR-0025). The slug is the key, so two live notes never teach one concept. Migration `0048`, with the two below. |
| `content.concept_links` | `topic_id`, `version_id`, `book_id`, `slug`, `block_id`, `part`, `section_id`, `section`, `line` (≤ 160 characters around the link), `seq`, `segments`, `topic_segments` | Each place a live note links a concept. `segments` and `topic_segments` as `search_passages`, so places and backlinks follow her depth. |
| `content.concept_questions` | `topic_id`, `version_id`, `slug`, `question_id` | The questions of live notes that name a concept (`Question.concepts`): her record on a concept is read from them. |
| `content.audit` | `at`, `actor_id` (the admin's doctor id), `action`, `target` (`topic:<slug>`, `book:<slug>`, `book:<slug>/chapter:<n>`), `version`, `detail` (jsonb), `trace_id` | Written in the same transaction as the change. `ops` owns the platform audit log (`ops.md`); until it exists, each context keeps its own, readable through its own route. |

Migrations `0003`, `0004` (short label, chapter provenance, self-review, credentials) and `0005` (the composite live-version
key; a separate migration because the generator orders a foreign key before the unique key it needs), all generated.

### A version's summary (R1-93)

Lists (the book's map for Today, the Path and the Library) need three things of every live note: its `topic` object
(title, high yield, segments), its numbered sections (the level-1 headings, in order) and how many quick checks it
has. They are stored beside the document in `meta`, `outline` and `checks`, written whenever the document is written,
so a book of 500 notes is listed without opening 500 documents. One function defines them (`summaryOf`,
`domain/version-summary.ts`); there is no SQL copy of it.

- A version written before the columns existed has nulls. The map's reader (`Catalogue.toc`) derives the summary of
  such a live row from its document with the same function and writes nothing: a read never changes a row.
- The stored fill is `VersionSummaryFill` (`service/version-summary-fill.service.ts`): a few seconds after the API
  starts it stores the summary of every version, of ANY status, that has none (a draft or a withdrawn version can be
  published later, so live rows alone are not enough), oldest first, in batches of 50 under an advisory lock so two
  instances never fill at once, and logs `CONTENT_VERSION_SUMMARY_FILLED` with the count
  (`CONTENT_VERSION_SUMMARY_FILL_FAILED` on an error; the next start tries again). It writes `meta`, `outline` and
  `checks` only, never the document, so it is the one write a published row takes after publish.
- The fill and the reader's derive branch go when the fill logs a count of 0 at start-up on every environment (no row
  of any status is left without a summary).
- Nothing but the write of a document sets them: a test or a repair that edits `document` by SQL must set them to null
  in the same statement, or the lists go on reading the old summary.

### The book's contents file (R1-61, R1-93)

`content/<subject>/<book>.contents.json` holds a book's numbered contents as printed: every part, the sections inside
a part (or its chapters, when it has no sections), every chapter with its number, printed title and start page. It is
read by a script from the publisher's contents and checked by a person, never typed from a summary. Its schema and
rules are pure functions in `packages/contracts/src/book-contents.ts` (the learner app imports that package, so
nothing there uses a Node module):

- `BookContentsFile`: the schema. A part holds sections or chapters, one of the two; a part's name is 120 characters
  at most (a part can be chosen "first" in Your weeks, which names it by its title); online-only items are listed
  apart and are not imported.
- `contentsIssues(file)`: parts numbered 1, 2, 3… with no gap; sections the same inside a part; chapters the same
  across the whole book; start pages rise (no two chapters start on one page); an `endPage`, where given, is not
  before the chapter's start nor after the next chapter's start; `counts` says what the file holds; no stray spaces.
- `contentsChapters(file)`: every chapter with its part number, its section number (null in a part with no sections)
  and its pages. A chapter ends where the file says (`endPage`) or else on the page before the next chapter starts;
  the book's last chapter is open-ended (`page_to` null) unless the file says otherwise. A derived end can be a page
  short where a chapter ends on the page the next begins: the fix is that chapter's `endPage` in the file.
- `canonicalContents(file)`: the string whose SHA-256 names the file (slug, parts, sections, chapters; not the notes
  about its source and who checked it). The server (`hashContents`) and `pnpm content:validate` hash the same string.

`pnpm content:validate` (CI) checks the file against all of this, holds its hash equal to the one recorded beside it
in `<book>.contents.sha256` (the file and its hash change in one reviewed commit; the hash is what an admin confirms
at import), and holds `book.json`'s chapters to the file: printed title, printed part name, pages.

Harrison's 21e: 20 parts, 58 sections in 10 of them, 492 chapters, 35 online-only items; chapter 492 is open-ended
(Benson, 14 Dec 2026: its last page is not needed).

### The contents import (R1-94)

The file reaches the database in two steps, as every admin write that learners can see. Nothing else writes
`book_parts` or `book_sections`.

1. **Preview** (`POST …/books/:slug/contents/preview`, body = the file): answers what would change and writes
   nothing. `hash` names the file (`hashContents`); `base` is a fingerprint of what the difference was taken
   against: the book's stored contents and the notes that hang off them (`baseString`, hashed). It lists the counts (in the file, new, changed, and the stored
   chapters the file does not name), the parts that are new or renamed, every chapter that has a live note or a
   draft with its before and after whatever happens to it, then other changed and new chapters (60 at most, with
   `more`), and warnings (200 at most, with `warningsLeftOut`).
2. **Import** (`PUT …/books/:slug/contents` `{file, hash, base}`): refused with `CONFLICT` when `hash` is not the
   file's, or when the stored contents or the notes are no longer the ones `base` names (preview again; the two
   refusals share the code and differ in their message). Otherwise, in ONE
   transaction under a lock on the book row: parts and sections are added or renamed, chapters are added or
   updated (title, pages, `part_id`, `section_id`, and the printed part name in `part`), and ONE audit row
   `content.book.contents.import` is written (the hash, the counts, the before and after of every changed chapter
   that has notes; nothing the sender wrote about the file's source or who checked it, which its hash does not cover). A failure leaves nothing. A file that is already what is stored answers
   `changed: false` and writes nothing, audit row included, whatever `base` was sent.

Rules (decided in `domain/contents-import.ts`, pure, so the preview and the import cannot disagree: the import
runs the same plan again under the lock):

- **Only the reviewed file.** Both steps refuse (`VALIDATION_FAILED`) a file that does not hash to the entry the
  build records for the book in `REVIEWED_CONTENTS` (`packages/contracts/src/book-contents-reviewed.ts`), and any
  file for a book with no entry. `pnpm content:validate` holds that entry equal to the file in the repository and to
  `<book>.contents.sha256`, so what reaches learners is the file that was reviewed, whoever or whatever sends it: a
  retyped or shortened copy is refused, and the refusal does not say what the hash should be. A corrected file is
  imported after the build that records its hash is deployed. (The value is injected, `REVIEWED`, so a test records
  its own file.)
- **Nothing is deleted.** A stored part, section or chapter the file does not name stays, and the preview says so.
  Known limit: once the book is imported, a chapter the file does not name can no longer be changed through any
  route (single saves are refused, and the file cannot name it without renumbering); it keeps its old part name and
  pages. Staging and production hold no such chapter (Harrison's stored chapters are all within 1 to 492). If one
  ever appears, the remedy is a small route that removes a chapter with no notes: a later row.
- **No note is touched.** A version keeps the chapter title and pages it was written under (its provenance, what
  the trust line shows) until it is replaced and signed off again. The preview warns of a live note or a draft
  written from pages outside its chapter's new pages, or under the chapter's old name (a draft is held to the
  chapter it was written for, which it moves to at sign-off). Sign-off does NOT check a
  draft's pages against its chapter again (only import and replace do), so such a draft must be replaced first.
- **A part's name that goes warns.** A doctor's "read this part first" choice is kept by the part's name (path).
  When a chapter that had a part name gets another and no part in the file carries the old name any more, the
  preview says the choice is lost and names the chapters. A first name (the stored `part` is null) warns nothing,
  and neither does a chapter that moves between two parts that both remain.
- **Once imported, one way in.** A book that has parts no longer takes `PUT …/chapters/:number` (`CONFLICT`): its
  chapters change with its file. Chapter saves take the book's lock shared, the import takes it whole.
- `GET …/books/:slug/contents` shows what is stored (parts with their sections and chapter counts, every chapter
  with its notes) and the last import's hash and time, read from the audit trail.

After the first import on an environment, the notes that were live keep their old pages and chapter names on the
trust line until each is replaced from the repo and signed off (the content thread prepares the drafts; Benson
signs off) before the Library screens R1-63 to R1-65 ship there.

## Endpoints

Learner routes need a signed-in doctor (`AuthGuard`). Admin routes need an admin (`AdminGuard` from identity:
a phone in `ADMIN_PHONES`, checked on every request; no token is 401, a doctor is 403). Phase 1 has no console UI:
the admin routes are what the ops connector (next item) calls in process, so each is complete on its own.

| Route | Who | Does |
| --- | --- | --- |
| `GET /v1/concepts/:slug/places?from=` | doctor | "Also in" on a concept's peek (R1-20c): `inThisNote`, the sections of `from` that link it (one per section, at her depth, in reading order; the app leaves out the one it opened from), and `otherNotes`, one row per other live note of her book that links it at her depth (its first link; never `from`, never its home), in book order, at most 20, with `otherNotesTotal`. A concept with no live home is `NOT_FOUND`. A failed read logs `CONTENT_CONCEPT_PLACES_FAILED`. |
| `GET /v1/topics/:slug/backlinks` | doctor | The note's backlinks (R1-20c): links in other live notes of her book, at her depth, to the concepts this note teaches, one row per (note, section) with `line` (the words of the paragraph, list item or step around the link; in a table, the whole row read across, cells joined with " · " and the linked cell kept whole, the farthest cells dropped first and marked "…"; at most 160 characters), in book order, at most 20, with `total`. A note that teaches nothing, or is not live, has none. A failed read logs `CONTENT_BACKLINKS_FAILED`. |
| `GET /v1/topics/:slug` | doctor | The live version: topic (title, high-yield, segments with minutes), version number and date, trust line, warm-up ids, blocks, questions, cards, and `concepts` (the concepts it links or declares that have a live home; see "Concepts"). Never a draft: never published, withdrawn and unknown are all `NOT_FOUND`. |
| `GET /v1/books` | doctor | Books with at least one live topic, with the count. |
| `GET /v1/books/:slug/toc` | doctor | A book's chapters with their live topics in order (title, order, high-yield, segments and minutes, version, `sections`: the note's level-1 headings, `checks`: its number of question blocks, `reviewedBy` and `reviewedAt` from the live version's sign-off, `liveSince`: the topic's first sign-off since it was last withdrawn, which a revision does not move, so the planner knows how long a note has been there to read), each chapter with its `part`. Empty chapters left out. |
| `PUT /v1/admin/content/books/:slug` `{title, edition, shortLabel, specialtyId, pagesVerified?}` | admin | Creates or updates a book. `pagesVerified` false: its chapters' pages are placeholders, not checked against the print; every learner answer then has `pages: null`, a note may not name a page (on a block or in a question's references), and its contents file must say `"pagesVerified": false` too (the file may then start every chapter on page 1). Left out, the book keeps what it has (a new one: true). `CONFLICT`: true while two chapters still start on one page, and false while a live note or a draft names a page. `shortLabel`: up to 12 letters or digits ("H21"). Unknown specialty: `VALIDATION_FAILED`. |
| `PUT /v1/admin/content/books/:slug/chapters/:number` `{title, pages:{from,to?}}` | admin | Creates or updates a chapter. `:number` is plain digits (`20`, not `020` or `2e1`). No book: `NOT_FOUND`. A book whose contents were imported: `CONFLICT` (its chapters change with its contents file). |
| `GET /v1/admin/content/books/:slug/contents` | admin | The book's contents as stored: parts with their sections and chapter counts, every chapter (title, part, section, pages, live notes and drafts), and the last import (`hash`, `at`) or null. |
| `POST /v1/admin/content/books/:slug/contents/preview` (the contents file) | admin | What importing the file would change; writes nothing. A file for another book or one that breaks a rule: `VALIDATION_FAILED` with the issues. See "The contents import". |
| `PUT /v1/admin/content/books/:slug/contents` `{file, hash, base}` | admin | Imports the file in one transaction. `CONFLICT`: `hash` is not the file's, or the stored contents changed since the preview. |
| `GET /v1/admin/content/topics` | admin | Every topic: title, book, chapter, order, `learnerState` (`live` · `withdrawn` · `unpublished`), live version and reviewer, draft version and hash. |
| `GET /v1/admin/content/audit` | admin | The newest 100 audit rows. |
| `POST /v1/admin/content/validate` (any body) | admin | Dry run of an import. Always 200: `{valid, issues:[{path, message}] (up to 50), summary}`; the summary has the hash and the block ids kept, added and removed against the last published version. Writes nothing. |
| `POST /v1/admin/content/import` (a document) | admin | Creates the topic's draft (and the topic, the first time). |
| `GET /v1/admin/content/topics/:slug` | admin | The topic and every version: status, live, hash, provenance, sign-off, withdrawal. |
| `GET /v1/admin/content/topics/:slug/draft` | admin | The draft with its document (as stored, not re-cross-checked, so a draft a since-tightened rule refuses is still shown) and block-id changes. No draft: `NOT_FOUND`. |
| `PUT /v1/admin/content/topics/:slug/draft` (a document) | admin | Replaces the draft. The document's `topic.slug` must be `:slug`. No draft: `NOT_FOUND`. |
| `DELETE /v1/admin/content/topics/:slug/draft` | admin | Discards the draft (kept as `discarded`). The live version is untouched. |
| `GET /v1/admin/content/pack` | admin | The notes this build ships from the repository's `content/` folder (R1-270, ADR-0037), each with its hash and where it stands: `new`, `changed`, `live`, `waiting` (it is the open draft), `draft_open` (another draft is open), `earlier` (the server held this text before and moved on). `unreadable`: files that fail this build's rules. No folder in the build: `DEPENDENCY_UNAVAILABLE`. |
| `GET /v1/admin/content/pack/:slug` | admin | What loading that note would do: the import's dry run, the live version it would replace, and `onlyConcepts`: whether nothing but concepts and concept links differs from the last published version, word for word. |
| `POST /v1/admin/content/pack/:slug/draft` `{contentHash, liveHash}` | admin | Imports it as the draft, by the ordinary import. The build's file or the live version is no longer the one named, or the server already holds this text: `CONFLICT`. |
| `POST /v1/admin/content/topics/:slug/publish` `{contentHash, note, acceptRemovedBlockIds?}` | admin | The sign-off: the calling admin signs off the draft whose hash they reviewed; it becomes the live version. The trust line names them from identity. |
| `POST /v1/admin/content/topics/:slug/withdraw` `{reason}` | admin | Takes the topic away from learners. |
| `PUT /v1/admin/media/images/:id` `{url \| data, source}` | admin | Imports a picture (R1-28): from the picture file's public https `url` on any website (ADR-0024: the content head decides; the url is https on the standard port, by name, with no credentials; at most three redirects, each checked the same way; the server connects only to public internet addresses, never its own network; at most 8 MB), or as base64 `data` (body up to 12 MiB). JPEG, PNG or WebP, long side at least 640 px, at most 50 megapixels. Every size is made before anything is stored, so a damaged file is `VALIDATION_FAILED` and leaves nothing behind. Stores the original and WebP sizes (each of 640, 1280, 1920 narrower than the original, then the original's width capped at 1920; never upscaled; EXIF orientation applied, metadata stripped; a size up to 1280 wide steps quality 82 → 72 → 62 to stay under 350 KB, ADR-0008 §5), then records it `ready` with an audit row (`media.import`). No bucket configured: `DEPENDENCY_UNAVAILABLE`. |
| `PUT /v1/admin/media/videos/:id` `{provider, ref, title, durationSec, transcript, captions: true, source}` | admin | Adds a video (R1-30, D-33). `youtube`: an 11-character id, origin `youtube`, licence `youtube-embed`, played in YouTube's own player and never downloaded; `cloudflare-stream` (a 32-hex uid) and `vimeo` (a number): a recording on our own host, whoever made it (its origin and licence are the content head's to state, ADR-0024; only a YouTube video is `youtube` / `youtube-embed`). The host is asked what it knows (Stream and Vimeo: the length, which must match within 2 s, and whether it is ready; YouTube: nothing, no key). Our reviewed transcript (required, English captions confirmed) is kept in the bucket under the pin; the pin `sha256` is taken over `videoManifest(provider, ref, durationSec, sha256(transcript))`, so the same import again is a retry and a changed transcript is a new entry under a new id. Audit `media.import`. A host without keys, or no bucket: `DEPENDENCY_UNAVAILABLE`. A video Stream is still encoding is recorded `processing` (an import retried later, or a play, asks Stream again and promotes it). A Stream video that does not require signed urls is refused: anyone could play it without our grant. **A part of a lecture** (R1-105, ADR-0027): `part {of, from, to}` (the lecture's id and seconds), no `ref`, the lecture's provider and source, `durationSec` = to − from (Stream: within 2 s), at least 5 s, and the transcript of the part only; pinned by `videoPartManifest` (v2: the lecture and the range, never a host id). YouTube: no host call, the lecture's id, `ready`. Stream: every check and the transcript first, then a cut (`clip`, named `skillrx:<id>:<pin>` so a retry adopts it; logged `MEDIA_VIDEO_CLIPPED`), recorded `processing`; a cut whose insert lost a race is deleted. The same import again answers the entry before anything else is checked; if its cut failed to encode (`unavailable`), it is cut again under its own name (`…:after-<old uid>`) and goes back to `processing`. Vimeo, a part of a part, or a lecture not ready: `VALIDATION_FAILED`. Rows carry `part_of`, `part_from`, `part_to`, `source_duration_sec` (all or none; migration `0054`). |
| `POST /v1/admin/media/videos/:id/check` | admin | Asks the host again about a video still `processing` (connector `check_video`): `ready` once the host is ready and measures our length within 2 s (else `VALIDATION_FAILED` naming both, and it stays `processing`); `unavailable` when the host gave up (Stream encode `error`; import it again to cut it again). Anything else, an unavailable entry included: as it is. |
| `GET /v1/admin/media` · `GET /v1/admin/media/:id` | admin | The library, newest first (200), or one entry. |
| `POST /v1/admin/media/held` `{sha256: [...]}` (up to 64) | admin | `held`: the ready pictures among these files, with the size, licence, agreement reference (when the licence is an agreement; `LEGAL-PENDING` while not cleared), credit and tablet-size weight they were imported with; `videos`: the videos among these manifest hashes (ready or still processing on their host), with our id, length, licence and credit. Sign-off and the connector's preview check a draft's pins with it. |
| `GET /v1/media/pass` | doctor | The doctor's picture pass `{pass, expiresAt}`: `<doctorId>.<exp>.<HMAC>` keyed by `JWT_SECRET` (domain-separated from access tokens). One pass per 12-hour window, good for 24 hours past it, so picture urls stay stable and the device's cache keeps working. |
| `POST /v1/topics/:topic/videos/:id/play` `{start?, end?, parts?: true}` | doctor | A play grant `{id, provider, title, durationSec, start, end, poster, credit, play, part}` for a video **in a live, signed-off note that pins this exact entry (id and hash)**: the same access rule as reading the topic (ADR-0008 §4); anything else is `NOT_FOUND`. The end is clamped to the length; a start at or past the end is `VALIDATION_FAILED`. `play` is `{kind: youtube, videoId, embedUrl}` (youtube-nocookie, captions on, the range in the url; the client adds `origin` on the web and loads it from an https page), `{kind: hls, url, expiresAt}` (Stream: a token we sign with the account's signing key, 5 hours, no Cloudflare call per play; Vimeo: its own link, reused per video until 15 minutes before it expires) or `{kind: file, url, expiresAt}` (Vimeo without HLS). On expiry the client asks again and resumes. A video the host is still preparing is asked again and promoted to `ready` when it is; until then `VIDEO_NOT_READY` (409). 60 grants per doctor per 10 minutes, then `RATE_LIMITED`. Logged `MEDIA_VIDEO_GRANT` with the doctor and topic. A part (ADR-0027): `start`, `end` stay in the part's time and `part {from, to, sourceSec}` says where it sits in its lecture; a YouTube part's embed carries the lecture's times from `hostRange` (always ending at the part's end), and is refused with `VIDEO_NEEDS_UPDATE` (409) unless the app sends `parts: true`; a Stream part is its own cut. |
| `GET /v1/topics/:topic/videos/:id/transcript` | doctor | Our reviewed transcript `{id, text}`, under the same rule as playing it. |
| `GET /v1/topics/:topic/videos/:id/poster` `?parts=1` | doctor | `{id, poster, part}` (a YouTube part without `parts=1`: `VIDEO_NEEDS_UPDATE`) for the note before anyone plays: the same access rule, not a play (no grant spent, nothing logged as watched), its own 300 per doctor per 10 minutes. `poster` is null while the host prepares the video or cannot answer; the note shows the video on black. |
| `GET /media/:sha256/:width.webp?p=<pass>` | doctor (by pass) | A stored size of a ready picture, for signed-in doctors only (Benson, 12 Dec). A picture tag cannot send the bearer token, so the pass rides in the url; no pass or a bad or expired one is 401, checked before the file is looked up so it never says whether a picture exists. `Cache-Control: private, max-age=31536000, immutable` (the path is the file's hash, so its bytes never change; `private` keeps it to the device). Outside `/v1`: a file, not a JSON call; `picturePath()` in contracts builds it and `pickImageWidth()` picks the size. Unknown hash or size: 404. |

In the app (R1-86): the peek sends `from` (the note it is open in; the typed client takes a route's declared `query` last) and draws "Also in this note" (leaving out the section it was opened from) and "Also in N other notes" (other notes are left out offline and once the day's free reading is used); the end of a note draws the backlinks as "This note comes up in N other places", hidden offline, when there are none, or once the day's free reading is used. Neither shows an error in the peek; the end of the note offers Try again.

### Pictures at sign-off (R1-28)

Sign-off runs `mediaNotLiveYet` with the library's answer for the draft's pins: a picture must be held ready at the
pinned size, credited under the licence and credit it was imported with, and the topic's pictures at tablet width must
weigh at most 4 MB together (ADR-0008 §5). A media type is refused until it is in `MEDIA_LIVE_TYPES`, which a type joins
in the same change that ships its reader view (pictures joined in part 2b, video in R1-31; active lessons, our own steps in the note (ADR-0012), join with their reader view). A video
block's pin must be held under the same id, ready on its host, within 2 seconds of the block's `durationSec`, and
credited as imported. Pictures are
for signed-in doctors only, through the picture pass above (Benson, 12 Dec, Decision Log). A picture url carries its
pass, so until the pass expires (at most 36 hours) anyone the url is sent to can open that picture without signing in,
and signing out or removing the account does not end it. That is the price of a picture tag that cannot carry a bearer
token; the bytes are note figures, not a doctor's data, and the doctor id in the pass makes a shared url traceable. If
sharing shows up, shorten the window. The reader asks for a new pass when the app returns to the front with under 12
hours left, and when a picture is refused (once, then it shows the picture's description).

## Lifecycle and invariants

```
import ─► draft ──sign-off──► published (live) ──withdraw──► nothing for learners
            │  ▲ replace              ▲ the next version's sign-off supersedes it
            └─► discarded
```

- **Nothing reaches a learner unsigned (D-19).** Only `published` versions are served, and a published row cannot
  exist without its signer, the name on the trust line and the time. The signer is always the calling admin
  (`signed_off_by`), so a sign-off cannot be attributed to someone else.
- **The trust line's name comes from identity, not from the request.** At sign-off the service asks identity for the
  signer's public name (`DirectoryService.publicName`: their display name, then the credentials an admin set, as
  "A. Rao, MD"; see `identity.md`) and stores it as `reviewer_display`, so a later rename does not rewrite a signed
  note. A signer with no display name is refused (`VALIDATION_FAILED` at `reviewer`): set it with `PATCH /v1/me`.
- **Self-review is allowed, and recorded.** The product owner is today the only admin and the named reviewer, so the
  admin who last edited a draft may sign it off. The version records it (`self_reviewed`, `signOff.selfReviewed` on
  the admin routes, `selfReviewed` in the publish audit row), so a note signed off by its own editor can always be
  found. Requiring a second reviewer later is a rule on this flag, not a schema change.
- **The reviewer signs off a hash.** `contentHash` is the SHA-256 of the document's canonical JSON (keys sorted, no
  whitespace). Publishing needs the draft's current hash: a draft replaced after the review is `CONFLICT`, so it
  has to be reviewed again. Before publishing, the stored document is hashed again and must match the hash recorded
  for it (`CONFLICT`, and `CONTENT_HASH_MISMATCH` logged, otherwise: the bytes changed outside the API); it is
  validated again under the rules in force (a tightened rule refuses it with paths); and its book and chapter must
  still exist. If the topic's published version changed while this was checked, the sign-off is `CONFLICT`.
- **Anchors survive a new version.** Ink, saves, progress and attempts anchor to block and question ids, so against
  the last published version (the live one, or the one withdrawn): a kept block id keeps its `type`, and a kept
  question id keeps its `correct` answer and its option keys (`VALIDATION_FAILED` at `blocks.N.type`,
  `questions.N.correct`, `questions.N.options`: give the changed thing a new id). Import, replace and validate refuse
  these early; publish checks them again. A version that **removes** block ids can be imported (the response lists
  them in `changes.removed`), but publish is refused (`VALIDATION_FAILED` at `acceptRemovedBlockIds`) until the
  sign-off lists exactly those ids in `acceptRemovedBlockIds`: the reviewer confirms what learners lose.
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
  A *different* import while a draft exists is `CONFLICT` (replace it on purpose, or discard it). Importing, or
  replacing the draft with, a document identical to the live version is `CONFLICT` (nothing to review).
- **One writer at a time per topic.** Every topic write reads the topic under its row lock and decides from that state
  (`domain/lifecycle.ts`), so two admins act one after the other. Two first imports of one slug make one topic and one
  draft.
- **Errors.** A malformed document is `VALIDATION_FAILED` (400) with `error.issues: [{path, message}]` (up to 50), paths
  dotted from the document root (`blocks.3.content`). A missing book or chapter is `VALIDATION_FAILED` at `topic.book`
  or `topic.chapter`. A malformed path parameter (slug, chapter number) is `NOT_FOUND`. Request bodies are limited to
  2 MiB on the three routes that take a whole document (validate, import, replace draft: the route's `bodyLimit` in
  the contract) and to 1 MiB everywhere else; a larger body is 413.
- **The reader never fails on what was signed off.** `GET /v1/topics/:slug` and `GET …/draft` serve the stored document
  in its field-by-field shape, without re-running the cross-checks, so a rule tightened after sign-off does not turn a
  live note into a 500. Publish is where the current rules are enforced.
- **Schema version 2 (ADR-0008), and the versions stored before it.** Import takes v2 only. A version stored as v1 keeps
  its document and its signed-off hash exactly; every read goes through `upgradeStored` (contracts,
  `content-upgrade.ts`), which gives v1 parts positional ids (`r1…` rows, `i1…` list items, `p1…` summary points, `s1…`
  case steps). The committed pack was converted with the same ids, so a v2 revision of a v1 topic keeps every part id. A
  v1 draft signed off after the cut-over is checked as v1 field by field (`TopicDocumentShapeV1`), then upgraded and
  checked as v2. v1 `figure` has no v2 equivalent: sign-off refuses it and reading shows its words as text; none was
  ever stored outside tests.
- **Media cannot go live yet.** A draft may hold media blocks and media slots; publish refuses both
  (`publishMediaIssues`) until the media library (`content.media`, pins, the reader's media views) is built. Slots are
  refused for good: they are a draft's plan.

## Search index (ADR-0014)

Search and Rx's grounding read one index of the **live, signed-off** notes, owned here; other contexts read it only
through content's exported service (R1-23 part 3).

- **Passages** (`domain/passages.ts`): cut by block type. Text, pearl, trap, India, mnemonic: the block, split at
  sentence ends past 1,200 characters. List and summary: groups of items (`part` = the group's first item). Table: one
  row a passage, each cell named by its column ("Ferritin: often > 3,000"), `part` = the row id. Algorithm: groups of
  nodes. Case: title, presentation and the **first** step's prompt only, **never the reveals** (a later step builds on
  the reveal before it). Pictures: title, caption, alt text, labels
  and their details. Video: title, listen line, chapter titles. Lesson: title, intro and its "read as text" words.
  Questions: the **stem only** (never options, answers or explanations), with the section, page and depths of the
  block that places them; a question asked from a case's first step lives with the case, and one asked from a later
  step is not indexed. Media slots and question blocks: nothing. `section` = "level-1 › level-2" heading; pages and
  depths (`segments`) are the block's.
- **Sections.** A block passage carries `section_id`: the id of the level-1 heading whose section holds its block,
  `''` for the note's opening (one pass, `sectionIds` in `domain/passages.ts`; the same rule as contracts' `sectionAt`,
  which Saved stores a section by). Question passages carry none: they are found by their own id. Search inside what
  a doctor saved narrows by it (`SearchReadService.saved`: the keyword and meaning legs take the pairs to stay
  `within`, sent as one json parameter). Rows written before migration 0035 have none until the indexer's tick fills
  them (`sectionless`, `fillSections`: by block from the version's own document, under the topic's lock, 50 versions a
  tick, before the tick's "no key" and back-off returns; log `SEARCH_INDEX_SECTIONS_FILLED`). A row whose block its
  own version does not hold (it cannot be) is set to `-`, which no block id is, so it is never found under Saved
  (`SEARCH_INDEX_SECTION_STRAY`). A note whose backfill or fill throws is logged
  (`SEARCH_INDEX_BACKFILL_FAILED`, `SEARCH_INDEX_SECTION_FILL_FAILED`) and passed over: the other notes and the
  embedding go on. Transition code: it can
  go once every deployment's index has been through one tick. The index status counts what still waits
  (`sectionless`).
- **Depth, one rule (R1-52).** A doctor's depth in a note is their segment **when the note serves it**, else none:
  a doctor whose segment the note does not serve reads every block of it (canon 07 part 8; the reader's
  `visibleBlocks`). The server says it once, `depthIn` (`domain/grounding-places.ts`), and both readers of depth
  follow it. Ask Rx's open note: `gather` cuts by `depthIn(doc.topic.segments, scope.segment)`, and so does "Check
  me". Search (every leg: quick, keyword, meaning, inside Saved, Ask Rx's other notes, the probe): a passage carries
  `topic_segments`, the segments its note serves, and the scope is `segments is null or $segment = any(segments) or
  $segment <> all(topic_segments)`, so each note is cut by its own segments. Before this the server hid a
  depth-tagged block from a doctor the note does not serve, while the reader showed it: Ask Rx refused a line they
  could select, and Search never found it. Rows written before migration 0040 have no `topic_segments` (null: the
  last term is null, so they keep the older, narrower rule) until the indexer's tick fills them (`segmentless`,
  `fillTopicSegments`: every kind of row of the version, from its own document, under the topic's lock, 50 versions
  a tick, before the "no key" and back-off returns; logs `SEARCH_INDEX_DEPTHS_FILLED`,
  `SEARCH_INDEX_DEPTH_FILL_FAILED`). Its own pass, not the sections': the two "old row" tests differ. Transition
  code, as the sections' fill: each tick both selectors read the index to find nothing, so both fills come out once
  staging and production show `sectionless` and `segmentless` at 0. The index status counts what still waits (`segmentless`), and the admin's check calls
  the index complete only when it is 0. The reader route itself serves every block; the app cuts.
- **Written with the live version.** Publish writes the version's passages in its transaction, copies each vector from
  the topic's previous rows whose embedded text (`text_hash` = SHA-256 of "title — section" + text) is unchanged, and
  deletes the previous rows; withdraw deletes the topic's rows. Keyword search is right the moment a note goes live.
- **Keywords.** `tsv` (generated) holds exact words (`simple`: section weight A, text B, so DKA, IgA and HbA1c match as
  typed) and English stems (weight C).
- **Vectors.** `SearchIndexer` (in process, ADR-0006's pattern; `SEARCH_INDEXER_ENABLED`, on by default) ticks each
  minute and right after a publish: it backfills live versions with no passages (notes live before search, or
  published by an older replica mid-deploy), then embeds up to 200 passages without a vector of `GEMINI_EMBED_MODEL`
  through ai's `EmbeddingService`. One replica ticks at a time (a transaction-scoped try-lock, key `(1201, 1)`); the
  others skip. When the model refuses a batch, a canary text is embedded: if that is refused too, the fault is the
  key, billing or model, so nothing is marked and the indexer backs off. Otherwise the batch is halved until the
  passage is found; that passage counts a failure and is left after 5 (`failing`; still found by keywords). An outage
  (timeout, unavailable, rate limited) or a refusal of everything backs off 2, 4, 8 up to 10 minutes. No key: passages
  wait quietly, search is keyword-only. A model change needs nothing: rows of another model are re-embedded in place.
- **Admin.** `GET /v1/admin/search/index?topic=` (live and indexed notes, passages, embedded, waiting, failing, sectionless, segmentless, model;
  for every note or one live note) and `POST /v1/admin/search/reindex {topic?, mode}`: `refused` (default) clears
  failures so refused passages are tried again and keeps every vector; `all` drops the vectors too (meaning search
  loses them for about passages ÷ 200 minutes; keyword search keeps working). A topic that is not live: `NOT_FOUND`.
  Connector tools `check_search_index` and `reindex_search` (a previewed change).
  `POST /v1/admin/search/probe {q, specialtyId?, segment?}` (`SearchProbeService`, merge in
  `domain/search-probe.ts`): one phrase against the index of note passages (question stems are not probed), leg by
  leg, for tuning `MEANING_FLOOR`. One row per block, as a doctor's search has it: the 12 nearest blocks by meaning
  (each by its nearest passage, no floor; both legs are read as deep as a doctor's search reads them), then up to 12
  blocks only the words found. Each row has its cosine distance, its best keyword match (`strong` every word, `weak`
  every word with the last as a prefix, `some` only some of the words) and `shown`: every word matched, or inside the
  floor; `some` alone passes only when the meaning leg did not run or the passage has no vector of the current model
  (the merge's rule, `domain/search-merge.ts`, ADR-0016). `shown` is the search's rule,
  not a promise of the first page: a block can sit behind many strong word matches. No specialty named: the admin's
  own study, through the `DOCTOR_STUDY` port; a specialty with no `segment` reads every depth, which no onboarded
  doctor's search does (the reply says which depth was read); with a segment, each note is read as that doctor's
  reader shows it, so a note that does not serve the segment is read whole. A specialty with nothing published answers
  `book: null` and reads nothing. `embedded` (the model embedded the phrase), `meaningFailed` and `keywordFailed`
  (a leg failed in the database) are told apart. Distances are never on a doctor's route. Connector tool
  `probe_search`.
- **Reads** (`SearchReadService`, exported for learning's search routes): every read takes a scope (specialty and
  segment; the depth rule above); live versions only; keyword and meaning legs are read separately and merged keyword-first, one hit per block
  (`domain/search-merge.ts`, `domain/search-text.ts`). A question passage's `part` is the block that asks it (its
  question block, or the case), so a hit can open the reader there; rows written before this carry null until the
  note is republished.
- **What Rx reads** (`GroundingReadService`, exported for learning's Ask Rx): `gather(scope, at, question, vector, orElse?)`
  returns the open note's live, signed-off version at the doctor's depth in that note (`depthIn`) as passages (the index's own cut, so never
  options or reveals), the passage holding the selection first, then passages of the doctor's other notes found by
  the reads above (`SearchReadService.passages`, at `GROUNDING_FLOOR` 0.45 where Search shows results at 0.38, and
  which gives the best blocks with every passage of each that a leg found, at most 8 a block and 16,000 characters,
  and also says when no leg answered: `searchFailed`); asked of all notes with nothing found, `orElse` (the question
  before a follow-up) is searched instead;
  `selectedLine`, the exact words of the selection cut from the block (a part's own text, or a cell and character
  range in it); the `check` question for the selected block (a placed question whose `teaches` holds it); and
  `place(block, part, quote)`: the part, table cell and character range of a quote in a block
  (`domain/grounding-places.ts`). Null when the note is not live or the anchor is not a block, part, cell or range
  this doctor is shown. `liveVersion(slug)` reads the version number without the document.
- **What ink needs of blocks (R1-24b, Pen plan v2.1).** `PlaceReadService.inkBlocks(slug, ids, version?)` gives, for
  the version a doctor wrote on (left out: the live one), each asked block that version has: its type, its section
  (level-1 heading id, '' before the first), the block before it, and its ink print. Any published, signed-off version
  counts, live, since replaced, or while the note is withdrawn (`liveVersion: null`), so her queued ink is kept; a
  draft, a discarded draft or a version never made is `known: false`; null only for a note never published. No text
  crosses. The print (`domain/ink-print.ts`, scheme `b1:` + 32 hex of sha256) projects only what the reader draws, as
  an allow-list: drawn words with bold and italic in order (parts, cells, items, steps, nodes), a heading's level, a
  list's style, a table's columns, caption and row headers, the question words a question block or case step shows; a
  picture's file hash and size (and a labelled picture's label ids and places); a video's pin, title, length,
  chapters and source line; a lesson's card at rest. Never a page, depth, concept/go/play link, id, source of a
  picture, alt, caption of a picture, listen line, default switch, a heading's minutes or a lesson's reason. A test
  walks every block schema and fails on a key named neither drawn nor not drawn, or a drawn key with a default.
  Pinned in `service/ink-print.test.ts` on the v2 sample note and on the note stored as v1 (read upgraded; identical
  blocks print the same): a change of projection is a new scheme read beside `b1`.

## Listen mode (R1-25)

Listen reads a published note aloud, section by section, from audio recorded at publish; the reading line follows the
sentence being said (server plan and its review: project files `skillrx/design/reviews/listen/server-plan.md`, its
"v2 (after the review)" section wins, and `server-plan-review.md`; decision: ADR-0028). Built in parts P1 to P7 (plan
§v2.9). **Built so far: P1, the script, pure; P2a, the recorder and the manifest with the local dev voice; P2b, the
Google Standard voice and signed bucket links (reviewed, PR 190; gated before production, see "Gates before production");
P4, listening on the meter and offline spans (billing; review pending): `billing.md`, "Listening".** The manifest is
not metered (the meter counts time, not access); the time a doctor listens is counted by billing from listen beats and
offline spans, and the stop at the limit (`TopicMeter.stopBlockId`, block or section end by `listenStop`) uses this
note's level-1 headings as sections, the same as the script's sections. The Standard voice is bound only where its key and
voice are set (see Voices); a teacher's voice comes with P3, so it is `unavailable` everywhere.

- **One builder** (`domain/listen-script.ts`, `listen-blocks.ts`, `listen-sentences.ts`, `listen-lexicon.ts`): the
  app never builds a script; it will get the result in the manifest. `buildListenScript(doc, { hash, videoHost })`
  gives, for each section (`sectionAt`'s rule: a level-1 heading to the next, the note's opening `''` with the note's
  title), one script per depth it is heard at (null, every block, for a doctor of a segment the note does not serve,
  and each served segment, by `visibleAt`); variants with the same recorded items share one hash and one recording,
  so an untagged section is recorded once.
- **Items.** `sentence` (the note's words), `line` (ours: "Pearl.", "The picture is in your note."), `check` (a
  question block or a case step's question, with `keys`: the number a doctor may say → the letter on screen, "2" →
  "B") and `media` (a video or a lesson, which the app acts on). A case step's reveal sentence is marked (PR 186
  review M1), because the reader hides a reveal until the doctor asks for it: `reveals: <questionId>` when the step asks
  a question (it follows that check; the app holds it until the check is answered or skipped, and with the screen off,
  where the check waits, skips it), `reveal: true` when it does not (our line "Think about it, then listen on." comes
  just before it). The manifest's sentences carry the same marks. Ids: `<block>[#<part>][@<cell>]:<n>` for a sentence,
  `<block>:L<n>` for a line, numbered within the block, so they stay while the block's text does.
- **Anchors (v2 M1).** Only a verbatim sentence of a part's stored text (spans joined) carries `range`, and
  `{ block, part, cell, range }` is then a valid `RxAnchor` that `selectedLine` cuts back to exactly the sentence:
  Ask (E4) needs no new endpoint. Composed items (a level-1 heading "Section 2. …", a table row with its headers, an
  algorithm branch, "Mnemonic: …", "Label 1: …", a picture's line, a trap's title, a case's later steps and reveals)
  carry no range and sit at their part (row, node, label, step) or at the block; the app tints the whole part. Tested
  on every sentence of the five pilots.
- **What each block says** (plan §1.4 with v2 L1, L2, L10; ADR-0008 §7 is amended by ADR-0028). Heading 1:
  "Section N. <title>." (N as the reader numbers sections); heading 2: as written; text: sentence by sentence; pearl:
  "Pearl." then the content; trap: "Where people go wrong." (left out when the title already starts so), the title,
  the content; India: "India versus the textbook." (left out when the section's heading already says "India vs the
  textbook") then the content (sources never read); mnemonic: "Mnemonic: X."
  then the expansion; list: each item ("1.", "2." for a numbered list); summary: "In short." then each point; table:
  "Table: <caption>." (or "A table."), then each row, with row headers "<row>: <column 2>, <cell>; …", without
  "<column>: <cell>; …", empty cells skipped, the first 12 rows (`LISTEN_TABLE_ROWS_MAX`) then "And N more rows. The
  table is in your note."; case: title, presentation, each step's prompt, then its check and its reveal (marked
  `reveals`), or, with no question, "Think about it, then listen on." and its reveal (marked `reveal`); question: a check;
  algorithm: title, the first node, "If <label>: <outcome or next node>." per branch, then "The full path is in your
  note." when a branch goes deeper; image: `listen` ?? caption ?? alt, then "The picture is in your note."; labelled
  image: `listen` ?? title ?? caption ?? alt, "It has N labels.", "Label k: <text>." (no spoken self-test in R1-25);
  video: "Video, 1 minute 8 seconds." (a part's own length), its `listen` line, then a media cue, `playable` only when
  `audioStandsAlone` and the library entry's host is Cloudflare Stream or Vimeo (YouTube's sound cannot play alone);
  active lesson: "There's a short lesson here: <title>." and a lesson cue; media slot: nothing. Never read: pages,
  credits, sources, URLs, a lesson's `reason`, minutes, concept slugs (a span's text is read as plain text).
- **Sentences** (`listen-sentences.ts`). A ".", "!", "?" or "…" ends one only before a space and a non-lower-case
  letter, and a "." not after a known abbreviation ("e.g.", "Dr.", "vs.", "et al.", "Fig."), a single letter
  ("S. aureus"; but a letter named by the word before it ends a sentence: "vitamin K. Then", "hepatitis B. It",
  `LETTER_NAMERS`) or a list number opening a line; a decimal never splits; a line break always does. An item whose
  spoken text is over 300 characters (`LISTEN_SENTENCE_MAX`, measured after the lexicon) is split after "; ", then
  ", " (v2 L2); ranges stay exact.
- **Spoken forms** (`listen-lexicon.ts`, data `domain/listen-lexicon.json`, kept beside the domain so the domain reads
  it without reaching outward). Applied in order to every sentence, line and question segment, the same for every
  voice: "Rx" (a whole word, also "RX" and "rx") is always "Rex" (canon 07), "SkillRx" "Skill Rex"; ranges "2–3"
  "2 to 3" (a chain such as "1-2-3" or a date is left as written); units and signs (°C, mg/dL, mg/kg/day, mmol/L,
  ×10⁹/L, ≥, <, +, "->" and "→" "leads to"); "e.g." and "E.g." "for example"; acronyms a voice would read as a word, spelled
  ("F U O", "A K I"). Only the spoken text changes: `text` and `range` keep the note's own words. A file with an
  issue (two entries for one word, a bad pattern, no whole-number `version`) refuses to load. Every edit raises the
  file's `version` by one (a unit test pins its hash to the version): live notes' stored scripts are rebuilt only when
  it rises.
- **Questions and phrases.** Each question a check asks has its own small script: `stem` ("<stem> Option A, <text>.
  Option B, …", the letters on screen), `confirm.<key>` ("B, colonoscopy?") and `wrong.<key>` for each wrong option
  ("The answer is C, <text>." then the first sentence of why that pick felt right, else of why the answer is right).
  The fixed lines (`LISTEN_PHRASES`, keyed: "Right.", "Added to Watch later.", "This part isn't recorded yet.", …) are
  one phrases file per voice; the video prompt is not one (it carries each video's length).
- **Hashes.** A section variant's hash is sha256 of its recorded items (kind, id, spoken text) and
  `LISTEN_RECORDING_VERSION`: checks and media are not recorded, and the lexicon counts only through the words it
  changes, so a republish or a lexicon edit re-records only the sections whose spoken words changed (tested on a
  pilot). Questions and phrases are hashed the same way. `LISTEN_RULES_VERSION` versions the script's rules.
  Known cost (review L10): "Section N." is spoken, so adding or removing a level-1 heading changes the number, and so
  the hash, of every later section, and re-records them. Accepted for R1-25: sections are few per note and this is rare.
- **Admin.** `GET /v1/admin/content/topics/:slug/listen-script?segment=` (`ListenScriptService`): the live
  version's script at one depth (`depthIn`), each section's variant with its hash, the depths sharing it and how many
  variants it has, the questions' and phrases' scripts, the characters to record for the whole note, the lexicon's
  hash, and `rxSaid` (every item where the note writes "Rx", "RX" or "rx", including a lesson title our line says,
  for the content head to check before recording). Built on each read, nothing stored, no voice called;
  `NOT_FOUND` when the note is not live. Connector tool `listen_script`.
- **Contract.** `packages/contracts/src/listen.ts`: `ListenItem`, the admin response, and `ListenManifest` (plan
  §3.3 as changed by v2.5: per-section `ready`, voice states `ready · partial · recording · none · unavailable`,
  optional check clips with `keys`, ranges only on verbatim sentences), `listenFilePath`, `ListenStatus` and the record
  body.

### Recording (R1-25 P2a, ADR-0028)

- **Tables** (`packages/db/src/schema/content-listen.ts`, migration 0055; no doctor data, erasure fate `none`).
  `content.listen_scripts`: one row per published version the recorder has seen: `script` (the `ListenScript` plus the
  segments served), `chars`, its build stamp `rules_version`, `recording_version`, `lexicon_version` (plus
  `lexicon_hash`), `built_at`; when the pure build threw, `script` null with
  `failed_code` and `failures` (after 3 the version waits for `record_listen`); `voice_key` and `keys`: the Standard
  voice its files were queued under and their recording keys. `content.listen_recordings`: one row per recording key
  (sha256 of `['listen-recording', kind, content hash, voice key]`): `kind` (`section · question · phrases`), `voice`,
  `voice_key`, `input` (the sentences or segments to say, so a retry needs no rebuild), `input_chars`, `status`
  (`pending · recording · ready · failed`; checks: ready has its object, bytes, duration and timings; recording has its
  lease), `priority` (0 a republished note's new files, 1 a note signed off in the last hour, 2 backfill), `attempts`,
  `next_try_at`, `claimed_until` and `lease_token`, `last_error` (a typed code only) and `last_error_item`,
  `object_key` (`listen/<key>/<lease token>.mp3`: the file of the claim that finished), `bytes`, `duration_ms`,
  `timings` (sentence or segment id → [startMs, endMs]), `chars_billed`, `recorded_at`. Content-addressed: one row
  serves every version, variant and note that says the same words. `content.listen_spend`: append-only, one row per
  billed vendor call (`voice`, the recording `key`, the `chunk_key` it wrote, `chars`, `at`); the budget sums it, and
  rows past 35 days are pruned by the sweep.
- **The publish path is not touched** beyond `this.recorder.nudge()` after the commit (beside the indexer's); `nudge`
  is synchronous and never throws. The recorder is the only writer of `listen_scripts`, so a publish never fails
  because of Listen (tested with the recordings table refusing every insert: the note goes live, and its files come once
  the fault is gone). The manifest is 404 for the seconds between a publish and the first tick.
- **`ListenRecorder`** (in process, `LISTEN_RECORDER_ENABLED`, on by default; every minute, first after 15 s, and on a
  nudge; one tick at a time per process). Each tick: (1) builds the script of up to 5 live versions without one, newest
  sign-off first, then those whose script was built under an older stamp (rules, recording or lexicon version, compared
  in that order: never rebuilt by a replica running older code; three tries each, the stale script serving meanwhile;
  only the sections whose spoken words changed get new keys, at backfill priority), and in one short transaction under lock `(1203, 2)` writes it and its files' rows (`on conflict` a
  key keeps its row, the lower priority wins; a version new to Listen gives its failed rows one more try, v2 L3; a file
  over `LISTEN_MAX_SECTION_CHARS`, 20,000, is failed at once, `LISTEN_SECTION_TOO_LONG`); one note that cannot be built
  or written is logged and passed over; (2) queues live scripts built with no voice, under another voice key, or with a
  planned file that has no row, in the voice bound now (up to 20); (3) on the 1st of the month (UTC), under lock
  `(1203, 2)`, sweeps rows that no topic's live version, latest version with queued files (so a live version not yet
  scripted keeps its predecessor's) or, withdrawn, last published one uses, made over a day ago and not under a lease,
  and deletes their files (`ObjectStore.delete`), with the chunks of spend over a day old that no newer call shares
  (left by rows that failed or lost their lease); (4) records rows one at a time until nothing is claimable or 4 minutes have passed.
- **Claim and lease (v2 H2).** One row (priority, then age: phrases, sections in note order, questions) is claimed in a
  short transaction under `pg_advisory_xact_lock(1203, 1)`: `status = 'recording'`, a 10-minute lease and a fresh
  token, `attempts + 1`; `pending` rows whose `next_try_at` has come and `recording` rows whose lease has lapsed are
  claimable, with `for update skip locked`; a lapsed lease on a row already tried 8 times is failed instead
  (`LISTEN_LEASE_EXPIRED`), so a row that kills its process is not re-billed for ever. Before claiming, today's billed
  characters (UTC, from `listen_spend`: every call, whatever became of its row) plus the estimates of rows under a lease
  plus this row's must stay within the voice's budget (`LISTEN_DAILY_CHARS_STANDARD`, 1,000,000), else the tick stops
  (`LISTEN_BUDGET_REACHED`, once a day). The voice and the bucket are called outside any transaction, under an 8-minute
  cap per row; the finish (and any failure) is written only `where status = 'recording' and lease_token = <ours>`, so a
  result that comes back after its lease was reclaimed is dropped (`LISTEN_LEASE_LOST`). Each claim writes its own
  file, `listen/<key>/<lease token>.mp3`, after re-checking its lease, and deletes it when the finish loses, so a late
  writer never overwrites the file whose sizes and times the row holds; a finish that replaces an earlier file deletes
  it. Tested on Postgres: two recorders never hold one file; a crashed recorder's row is recorded
  once by another after the lease, and its late finish writes nothing.
- **Recording a row.** The sentences are cut into the voice's calls at sentence boundaries (`chunkSentences`, the
  voice's `maxChunk` characters and bytes, each sentence measured by the voice's `inputBytes` when it has one, else its
  UTF-8 bytes), each told the words before and after it; each call's MP3 and marks
  are kept in the bucket (`listen/chunks/<hash>.mp3` and `.json`), and its billed characters written to `listen_spend`
  as the call returns, so a retry after a later call fails pays only for
  what is missing, and deleted once the file is whole. The calls are joined frame by frame (`domain/mp3.ts`: every
  frame measured by its own header, MPEG-1/2/2.5, Layers I–III, ID3v2, Xing/Info/VBRI, ID3v1 and APE left out; 576
  samples a frame for MPEG-2 Layer III, 1152 for MPEG-1; chunks of different formats refused, `LISTEN_MP3_MIXED`), and
  each call's marks shift by the exact length of the calls before it. Every sentence must have a mark
  (`LISTEN_MARKS_MISSING`). Failures: `VOICE_UNAVAILABLE`, `VOICE_RATE_LIMITED`, `STORAGE_*`, `LISTEN_MP3_INVALID` and
  anything unexpected go back to pending after 1, 2, 4 … 60 minutes, and fail after 8 attempts; `VOICE_TEXT_REFUSED`
  (with the sentence the vendor named), `LISTEN_MP3_MIXED`, `LISTEN_MARKS_MISSING` and `LISTEN_SECTION_TOO_LONG` fail
  at once; `VOICE_REJECTED` (key, quota, billing) gives the row back untouched and pauses the voice for an hour.
- **Voices** (`service/voice-ports.ts`, `VOICES`; bound in `adapters/voice.provider.ts`). **The Standard voice is
  Google Cloud Text-to-Speech** (`adapters/google-tts/google-tts.adapter.ts`, P2b; fetch, no SDK) when
  `GOOGLE_TTS_API_KEY` and `GOOGLE_TTS_VOICE` are both set (one without the other stops boot; a `REPLACE_ME`
  placeholder counts as unset); it wins over the dev voice. One `POST
  https://texttospeech.googleapis.com/v1beta1/text:synthesize` per chunk, the key in the `x-goog-api-key` header: SSML
  with `<mark name="s<i>"/>` before each sentence and `<mark name="end"/>` after the last (the note's `&`, `<`, `>`
  and quotes escaped, so its text can never add a mark or break the markup, and the characters XML 1.0 forbids, such as
  a PDF's U+0002 or U+001F and lone surrogates, dropped, so pasted text never fails a section as invalid SSML; PR 190 L1), `enableTimePointing: ["SSML_MARK"]`, MP3
  at 24 kHz (MPEG-2 Layer III) and `GOOGLE_TTS_SPEAKING_RATE`. A sentence runs from its mark to the next (the last to
  `end`); the first mark with no `timeSeconds` is 0 (JSON leaves the zero out), and any later mark with none is a
  missing mark (PR 190 L5). Google takes at most 5,000 bytes of input a
  call: chunks are cut at 4,500 bytes counted as escaped SSML plus a mark per sentence, so the wrapper always fits
  (tested on the chunker with escape-heavy and plain text). `charsBilled` is Google's own count: every input
  character, SSML tags included, `<mark>` excluded. Errors: 429 `VOICE_RATE_LIMITED`; 5xx, 408, a network error, a
  timeout (60 s a call, and the row's cap) and an answer missing its audio or a mark `VOICE_UNAVAILABLE`; 401, 403,
  404, and a 400 about the key, project, billing or voice (a bad key is 400 `API_KEY_INVALID`) `VOICE_REJECTED` (the
  voice pauses an hour); any other 400 `VOICE_TEXT_REFUSED`, naming the call's longest sentence when Google says one is
  too long. A 400 is judged by Google's machine reason (`details[].reason`) and status first; its message is read only
  when there is no reason, and then only for an API key, billing, a voice name or "does not exist" (PR 190 L3), so a
  text error that mentions "voice" fails its file instead of pausing the voice. **A 200 that lost a mark was still
  billed** (v1beta1 has been seen to stop its marks at the first period): its `VoiceFailure` carries `charsBilled`, the
  recorder writes the `listen_spend` row for that chunk before the row is retried, and each paid retry is counted again,
  so the budget and `listen_status` match Google's invoice (PR 190 M1). `LISTEN_VOICE_PAUSED` logs the vendor's HTTP
  `status` and machine `reason`, never the key, the text or Google's message (PR 190 L2), so a key restricted to the
  wrong API, billing off and a voice that does not exist can be told apart. Fixtures (`adapters/google-tts/fixtures/`) are shaped like Google's answers (base64 MPEG-2 frames at 24 kHz
  after an Info frame, mark times with the first one's zero left out); the adapter test joins two of them and checks
  the join's length and that chunk 2's marks land after chunk 1 ends. **The key is pinned (review L1):** the voice key
  is `google:<voice>:<rate, 2 places>:mp3-24000`, so changing `GOOGLE_TTS_VOICE` or `GOOGLE_TTS_SPEAKING_RATE` records
  every note again and hides its audio until it is. The voice has no default and must be a Neural2, Wavenet or Standard
  name (Chirp voices take no marks and are refused); choose voice and pace by ear on staging, before the first paid run
  in production, and then leave both alone. The rest of the voice settings: `LISTEN_DAILY_CHARS_STANDARD` (1,000,000
  characters a UTC day, the cost guard; Neural2 lists at about US$16 a million characters, check before the first
  full run) and `LISTEN_MAX_SECTION_CHARS`. The **dev voice** (`adapters/dev/dev-voice.adapter.ts`, `DEV_VOICE=true` with `APP_ENV=local`; `env.ts` refuses it elsewhere):
  silent MPEG-2 Layer III frames, 24 kHz, 32 kbps, about 60 ms a character, marks back to back. Its key names its
  process, so after a restart (the in-memory bucket is lost) every note is recorded again instead of serving files that
  are gone. Two local processes on one database (`pnpm dev` and a script) therefore have two keys and re-queue each
  other's notes on every tick: free and harmless, but noisy; run one recorder per local database
  (`LISTEN_RECORDER_ENABLED=false` on the other). With no bucket (`OBJECT_STORE` unbound) no voice is used. A voice-key
  change (P2b tuning the Google voice or its rate) hides every note's audio until it is recorded again: P2b pins the key
  before the first paid run (review L1).
- **Manifest.** `GET /v1/topics/:slug/listen` (any signed-in doctor; `ListenService`, `domain/listen-manifest.ts`):
  the doctor's depth (`DOCTOR_STUDY` → `depthIn` over the segments the note serves) picks each section's variant.
  Per section: `ready.standard`, and only when ready its `audio` (`listenFilePath(key)`, bytes), `durationMs` and each
  sentence's `at`; a section with nothing to say is ready with no file. Cues: a check or media cue's `at` is where the
  sentence before it ends; a check's `clip` (the question file with its segment times) only when that file is recorded,
  so a missing one never blocks the voice. The voice is `ready` (phrases and every section), `partial` (phrases and at
  least one section), `recording`, or `unavailable` (no voice bound); the teacher's is `unavailable` until P3.
  `scriptVersion` is `v<version>.r<rules>.<lexicon hash, 12>`. 404 when the note is not live or its script not built.
- **Outline for learning** (R1-25 P5). `ListenOutlineService.outline(doctorId, slug)` (exported; `domain/listen-outline.ts`):
  the live script at the doctor's depth, as each section's id, title and the ids of what is said in order (sentences and
  our lines, with their blocks), plus every question asked as a check in any variant; null when the note is not live or
  its script not built. Learning keeps listen places and checks spoken answers by it (`learning.md`, Listening); no
  recording state, no audio. Its ids and order are the manifest's (tested on a pilot note at two depths).
- **Audio files.** `GET /media/listen/<key>.mp3?p=<media pass>` (`http/listen-files.controller.ts`): 401 without a
  good pass, 404 for a file that is not recorded, else a 302 (`cache-control: private, no-store`) to the row's own
  file. With a real bucket (P2b) the 302 goes to a **presigned GET link** the bucket honours for an hour
  (`ObjectStore.signedGetUrl`, `LISTEN_LINK_SECONDS` 3,600; S3Store signs it with SigV4 in the query, only `host`
  signed, `UNSIGNED-PAYLOAD`, no call to the store; tested against AWS's published example), so the bytes and Range
  requests go to the bucket, never through the API, and the media pass never leaves the API. The in-memory bucket cannot
  sign: locally the 302 points at its byte route, `GET /media/listen-local/<key>/<lease token>.mp3?p=` (`audio/mpeg`,
  404 outside `APP_ENV=local`). No bucket: 503 `DEPENDENCY_UNAVAILABLE`. Both paths are static, so they never reach the
  pictures' `/media/:sha256/:file` (tested; the 302 to a signed link and the 503 are tested on a staging-shaped app).
  **The link expires; the player asks again (PR 190 L4).** A signed link lives `LISTEN_LINK_SECONDS` (an hour) and
  the 302 is `no-store`, but some players (AVPlayer, ExoPlayer, a web `<audio>` after a long pause) keep the redirected
  link and send later `Range` requests to it, which the bucket answers 403 once it has expired. The server does not
  change for this: **the player part must, on a 403 or 401 from a media request, request
  `/media/listen/<key>.mp3?p=<pass>` again (with a fresh pass if the pass has expired too) and resume at the same
  position.** The manifest keeps serving the stable `/media/listen/<key>.mp3` path, never a signed link.
- **Admin.** `GET /v1/admin/content/listen/status?topic=` (`ListenStatus`): the Standard voice (bound, its key, today's
  characters against the budget, paused until) and, per live note, its script (`built · waiting · failed` with its
  code), characters, the voice key it was queued under and its files `ready · recording · pending · failed · stale`
  (a lapsed lease; a planned file with no row counts as pending) with the last error codes. `spentToday` is the spend
  record's sum. `POST /v1/admin/content/topics/:slug/listen/record` `{ voice?, failedOnly? }`:
  `failedOnly` (default) puts failed and lapsed rows back to pending (attempts 0) and lets a failed script build again;
  `failedOnly: false` re-records every file of the note (each section unplayable until its file is recorded; paid
  again). 503 `DEPENDENCY_UNAVAILABLE` when the voice is not bound, 404 when the note is not live. Connector tools
  `listen_status` and `record_listen` (`ops.md`).
- **Log codes.** `LISTEN_SCRIPT_BUILT`, `LISTEN_SCRIPT_FAILED`, `LISTEN_SCRIPT_WRITE_FAILED`, `LISTEN_RECORDED`,
  `LISTEN_RECORD_RETRY`, `LISTEN_RECORD_FAILED`, `LISTEN_LEASE_LOST`, `LISTEN_VOICE_PAUSED`, `LISTEN_BUDGET_REACHED`,
  `LISTEN_SWEEP_DONE`, `LISTEN_SWEEP_DELETE_FAILED`, `LISTEN_TICK_FAILED`, `LISTEN_RECORD_ASKED`. Row codes:
  `LISTEN_SECTION_TOO_LONG`, `LISTEN_MP3_MIXED`, `LISTEN_MP3_INVALID`, `LISTEN_MARKS_MISSING`, `LISTEN_LEASE_EXPIRED`, `LISTEN_RECORD_ERROR`
  and the voice's and store's typed codes.
- **The bucket's CORS rule and the seek check (R1-182, ADR-0028 addendum).** With a real bucket bound,
  `STORAGE_CORS_ENSURE` on (default) and `APP_ENV` not `local`, `BucketCheckService` runs 3 s after boot in the background: it keeps the bucket's
  CORS configuration as one rule for this environment's https origins in `CORS_ORIGINS` and `LEARNER_WEB_URL`
  (`GET`, `HEAD`; `Range` in; `Content-Range`, `Accept-Ranges`, `Content-Length`, `Content-Type`, `ETag` out; 3600 s),
  written only when it differs (GetBucketCors, then PutBucketCors with `Content-MD5`), then GETs bytes 0-1 of the newest
  ready recording by a presigned link with that origin. Logs `STORAGE_CORS_SET` (with `replaced`, the number of rules
  it overwrote) / `STORAGE_CORS_OK` / `STORAGE_CORS_SKIPPED` (no https origin) / `STORAGE_CORS_FAILED` (`reason`
  `STORAGE_CORS_UNSUPPORTED` when the store lacks the calls), `STORAGE_RANGE_OK` (206 and `bytes 0-1/<size>`, with
  `corsAllowed: true` when an origin was sent) / `STORAGE_RANGE_NO_CORS` (warn: 206 but the origin not echoed) /
  `STORAGE_RANGE_FAILED` (with the status, or the store's code as `reason`) / `STORAGE_RANGE_SKIPPED` (nothing ready),
  and `STORAGE_CHECK_FAILED`. Never fails boot; never logs a secret or a link. **Core manages the bucket's whole CORS
  configuration**, instead of Railway's dashboard setting (the bucket's Settings → Browser access (CORS)) or the CLI:
  do not set a rule there, because core replaces it at its next start (and `replaced` on `STORAGE_CORS_SET` shows it).
  The current web player (`new Audio()`, no `crossOrigin`) seeks without CORS; the rule is there for a future
  `crossOrigin`, fetch or MSE player.
- **Gates before production (P2b, PR 190 review M2).** No `GOOGLE_TTS_API_KEY` is set in production, and the R1-25
  P2b part does not move to `done`, until owner actions 4 (the staging bucket accepts the query-presigned link and
  answers `Range` with 206) and 5 (a real two-chunk Google answer saved as the fixtures in place of the shaped ones,
  the adapter tests green on it, and the listening walk: section 1 on the web, seeking, times on the right blocks) are
  complete. If action 4 fails, the audio route's streaming fallback through the API is built before production. Until
  both pass, these are assumed, not seen: that Google's 24 kHz MP3 is MPEG-2 Layer III with an Info frame, that the
  first mark omits `timeSeconds`, and that a Tigris presign with region `auto` is accepted. Merging P2b is safe
  meanwhile: nothing binds without the key.
- **Owner actions before the first paid run (P2b; none done by the build).**
  1. Google Cloud: enable the Cloud Text-to-Speech API in the project, create an API key restricted to that API (not
     `GEMINI_API_KEY`), and set `GOOGLE_TTS_API_KEY` in Railway (staging first). Keep the project's billing on.
  2. Choose the voice and pace by ear on staging (`GOOGLE_TTS_VOICE`, for example `en-IN-Neural2-A`;
     `GOOGLE_TTS_SPEAKING_RATE`, 1), then set the same two in production and leave them: they are the pinned voice key.
  3. The bucket's CORS: allow `GET` and `HEAD` from the learner web origins with the `Range` request header, and expose
     `Content-Range`, `Accept-Ranges` and `Content-Length`, so the web player can stream and seek. **Done by core at
     each boot since R1-182** (above), not in Railway's dashboard (core replaces a dashboard rule): check the deploy's
     log for `STORAGE_CORS_SET` or `STORAGE_CORS_OK`, then `STORAGE_RANGE_OK` with `corsAllowed: true`, which is the
     proof the bucket honours the rule (`STORAGE_RANGE_NO_CORS` means it was written but not honoured).
  4. On staging, with one pilot note recorded: check that the Railway bucket accepts the query-presigned link and
     answers `Range` with 206 (**core checks at each boot since R1-182: `STORAGE_RANGE_OK` in the deploy's log**), and
     note its egress price here (plan v2 M6). If either fails, the audio route must stream
     through the API for that store (not built); production audio is stated as needing R2 (no egress).
  5. Save one real Google answer (two chunks) as fixtures in place of the shaped ones, once a key exists, and listen to
     section 1 on the web, seeking, with the sentence times on the right blocks (P2b's flow).

## The import format (authoring spec)

One JSON document per topic version, `schemaVersion: 2`. The pipeline writes it; an editor replaces it; the doctor
signs off its hash; the reader is served it. Check a document with `POST /v1/admin/content/validate` before importing.
How to draft one is `docs/agents/content-drafting.md`; how to plan and source its media is `docs/agents/content-media.md`.

```jsonc
{
  "schemaVersion": 2,
  "topic": {
    "slug": "fever-of-unknown-origin",          // the topic's id for good: lowercase, digits, dashes
    "title": "Fever of unknown origin",
    "book": "harrisons-21e",                    // a book slug (PUT the book first)
    "chapter": 20,                              // a chapter number in that book (PUT it first)
    "order": 1,                                 // position in the chapter
    "highYield": true,
    "segments": [{ "segment": "resident", "minutes": 15 }, { "segment": "pg", "minutes": 10 }],
    "aliases": ["FUO", "PUO"],                  // optional: other names a doctor types in the Library's Find (rule 10)
    "alsoCovers": [21]                          // optional: other chapters of the book this note covers (rule 12)
  },
  "source": { "pages": { "from": 134, "to": 140 }, "guidelines": ["ICMR 2024", "NTEP 2025"] },
  "drafting": { "model": "gemini-2.5-pro", "draftedAt": "2026-12-10T09:00:00Z", "reviewModel": "gemini-2.5-pro" },
  "warmup": ["q-fuo-duration"],                 // up to 3 question ids
  "blocks": [ /* typed blocks, in reading order */ ],
  "questions": [ /* see Questions */ ],
  "cards": [ /* see Cards */ ]
}
```

A complete, valid example using every text block type (fictional, not medical content) is
`services/core/test/fixtures/sample-topic.json`; the media blocks are exemplified in
`packages/contracts/src/content-media.test.ts` and `docs/agents/content-media.md`.

### Rich text

Wherever a block says *rich*, give either a plain string or a list of spans:
`[{ "text": "Fever above " }, { "text": "38.3 °C", "bold": true }, { "text": "adult Still's", "concept": "adult-onset-stills", "italic": true }]`.
`bold` and `italic` are `true` or left out. `concept` links a concept by its slug (the peek card, R1-20; see
"Concepts" below); link sparingly, only what is worth a detour. Two more links (v2): `go` is a place in this note
(`{ "block": "b-duke", "part": "r-major-1" }`: "see the Duke table"), and `play` is a range of a video block in this
note (`{ "block": "b-murmur", "chapter": "c-early" }` or `{ "block": "b-murmur", "from": 40, "to": 70 }`, seconds). A
span has at most one of `concept`, `go` and `play`; both must resolve in the document. No HTML or Markdown.

### Blocks

Every block has `type`, an `id` and optionally `page` (`{ "from": 134 }` or `{ "from": 134, "to": 135 }`: shown as
"H21 p.134", the book's `shortLabel` from the trust line) and `segments` (the depths that show it; left out, every
segment the topic serves; a doctor of a segment the topic does not serve is shown every block, tagged or not: "Depth, one rule"). These are the 17 block types of schema version 2.

**Parts have ids** (ADR-0008 §2): table rows, list items, summary points, case steps, image labels and video chapters,
like algorithm nodes. A part id is unique within its block and should be kept across versions, as block ids are:
recall cards (`sourcePart`), search, listen mode, ink and Rx will point at `block#part`. Sign-off does not enforce part-id
stability yet (`acceptRemovedPartIds`, ADR-0008 §2); it will with the first feature that anchors to a part. The five
pilots keep the positional ids their live v1 versions are read with (`r1…`, `i1…`, `p1…`, `s1…`).

| `type` | Fields | Use |
| --- | --- | --- |
| `heading` | `level` 1 or 2, `text`, `minutes`? (1–120, level 1 only) | Level 1 starts a numbered section ("1 · What counts as FUO") and may carry its reading time; level 2 is a sub-heading. |
| `text` | `content` (rich) | Teaching prose: a concept. |
| `pearl` | `content` (rich) | A high-yield pearl. Becomes a card. |
| `trap` | `title`?, `content` (rich) | "Where people go wrong": why the wrong answer felt right. |
| `india` | `content` (rich), `sources` (1–10) | "India vs the textbook": where Indian practice differs (NTEP, ICMR, cost). |
| `table` | `caption`?, `rowHeaders`? (default false), `columns` (1–8), `rows` (1–60, each `{ id, cells }`: rich cells, one per column) | `rowHeaders: true` says the first column names its row, so a phone may draw each row as a card titled by it; leave it off for independent columns (major vs minor criteria), which stay a grid that scrolls sideways (R4-01). A one-column table cannot have row headers. |
| `list` | `style` (`bullet` · `number`), `items` (1–40, each `{ id, text }`, rich) | |
| `mnemonic` | `mnemonic`, `expansion` (rich) | Becomes a card. |
| `case` | `title`?, `presentation` (rich), `steps` (1–12: `id`, `prompt` rich, `questionId`?, `reveal` rich) | A case walked as a patient (case mode). |
| `question` | `questionId` | An in-note question: shows that question here. |
| `summary` | `points` (1–20, each `{ id, text }`, rich) | |
| `algorithm` | `title`?, `nodes` (1–30: `id`, `text`, `branches` 1–6 of `{label, to}` or `{label, outcome}`) | A small decision tree the reader steps through, starting at the first node. |
| `image` | `kind` (`photo` · `scan` · `micrograph` · `diagram` · `flowchart`), `asset` (`sha256`, `width`, `height` of our stored copy), `alt` (≤ 500), `longDescription`? (rich; required for a diagram or flowchart), `caption`? (rich), `source`, `zoom`? (default true: "Tap to zoom" opens the full-screen viewer), `listen`? | A picture, publishable once the library holds it (R1-28/29). |
| `labelled-image` | an `image`'s fields + `title`? (≤ 80, the line above the picture) + `labels` (1–30: `id`, `x`, `y` as shares 0–1 of width and height, `text` ≤ 120, `detail`? rich, `card`? default true), `selfTest`? (default true) | Labels a doctor hides and reveals to test themselves; each can become a card. |
| `video` | `title`, `video` (`{ id, sha256 }`: our media library entry and its manifest hash), `durationSec` (5–1800), `chapters` (≤ 20: `id`, `from`, `to`, `title`), `part`? (`{ from, to, sourceSec }`), `source`, `audioStandsAlone`? , `listen`? | A hosted video (Stream, Vimeo or YouTube; the library entry says which). Never a URL. `part`: the pinned entry is a part of a lecture (ADR-0027); sign-off wants it exactly as the library holds it, and refuses it on a whole video; a YouTube part has no chapters. Open: unpinned Stream cuts are never deleted; a YouTube availability check must mark a lecture's parts with it. |
| `active-lesson` | `title`, `minutes`, `reason` (why a lesson and not text; never shown), `intro`, `case` (rich, optional), `steps` (each `sort` · `pick` · `order` · `reveal` with `id`, `prompt`, `why`, optional `hint` and `adds`), `fallback` (rich) | Our own lesson, drawn by the app (ADR-0012). Every step, box, option and item id is a part (`block#part`). `fallback` is "Read as text" and all an older app shows for a step kind it does not know. How many and how long: `content/tuning.json`. |
| `media-slot` | `wants` (`image` · `labelled-image` · `video` · `active-lesson`), `brief` (≤ 600), `teaches` (≤ 200) | Drafts only: where media will go. Publish refuses it. |

Every media block's `source`: `origin` (`licensed-book` · `open-licence` · `own` · `redrawn` · `generated` (a simulated teaching image from an image model: licence `own`, credit says "Simulated") · `commissioned` · `partner` ·
`youtube`), `title`, `author`?, `from`? (https, where it came from), `licence` (`agreement` · `cc-by-4.0` · `cc-by-sa-4.0`
· `cc0` · `public-domain` · `own` · `youtube-embed`), `agreement`? (required for `agreement`), `redrawnFrom`? (required
for `redrawn`), `page`?, `credit` (the line learners see), `retrievedAt` (a date). Also `cc-by-3.0`,
`cc-by-sa-3.0` and the non-commercial and no-derivatives licences (`cc-by-nc`, `-nc-sa`, `-nd`, `-nc-nd`, 3.0 and 4.0):
Benson obtains the rights holder's permission for each (ADR-0011); a no-derivatives source cannot be `redrawn` or
`generated`. `stated`? (≤ 120): the licence in the source's own words, kept when it is not one of these names. Such a
picture is not refused (ADR-0024): it is recorded as `agreement` with the agreement `LEGAL-PENDING`, which the image
register and `list_media` show as "needs clearance" until the legal team clears it. The admin connector's
`import_image` and `import_video` take the licence in words and record it this way (`recordedSource`,
`packages/contracts/src/media-licence.ts`); the routes and a note's block take the recorded form.

An `active-lesson` block's steps (ADR-0012). Every step has `kind`, `id`, `prompt` (≤ 300), `why` (rich, shown once it
is answered), and optional `hint` (≤ 300) and `adds` (rich: a line the case gains when the step opens). Then, per kind:

| Kind | Fields | Rules (`documentIssues`) |
| --- | --- | --- |
| `sort` | `bins` 2–4 `{id, label}`; `items` 2–8 `{id, text, bin, why}` (`why` said when it lands in the wrong box) | every item names a box in the step; every box gets an item |
| `pick` | `options` 2–5 `{id, text, right, why?}` | exactly one `right`; every wrong option has a `why` |
| `order` | `items` 3–7 `{id, text}`, written in the right order (the app shuffles) | |
| `reveal` | `answer` (rich) | |

Across the block, every part id is unique and no two boxes, options or items in a step read the same. The lesson
follows reading: it never directly follows a heading, and only questions sit between it and the next level-1 heading,
the summary or the end. Fictional example:

```jsonc
{
  "type": "active-lesson", "id": "b-shapes", "title": "Sort the shapes", "minutes": 4,
  "reason": "Applying the rule to findings teaches it better than reading it.",
  "intro": "Sort, then pick.", "case": "A box of shapes.",
  "steps": [
    { "kind": "sort", "id": "st-sort", "prompt": "Which box?", "why": "Corners decide it.",
      "bins": [{ "id": "bin-round", "label": "Round" }, { "id": "bin-corner", "label": "Corners" }],
      "items": [{ "id": "it-circle", "text": "Circle", "bin": "bin-round", "why": "No corners." },
                { "id": "it-square", "text": "Square", "bin": "bin-corner", "why": "Four corners." }] },
    { "kind": "pick", "id": "st-pick", "prompt": "Three sides?", "hint": "Count them.", "why": "Tri means three.",
      "options": [{ "id": "op-tri", "text": "Triangle", "right": true }, { "id": "op-sq", "text": "Square", "why": "Four sides." }] }
  ],
  "fallback": "Round things are circles; things with corners are polygons."
}
```

An `algorithm` block, for example (fictional):

```jsonc
{
  "type": "algorithm", "id": "b-fuo-workup", "title": "First steps",
  "nodes": [
    { "id": "n-duration", "text": "Fever above 38.3 °C for 3 weeks or more?",
      "branches": [{ "label": "Yes", "to": "n-workup" }, { "label": "No", "outcome": "Not FUO: look for the usual causes." }] },
    { "id": "n-workup", "text": "Cause found after the first work-up?",
      "branches": [{ "label": "Yes", "outcome": "Treat the cause." }, { "label": "No", "outcome": "Classic FUO: go on to the next tier." }] }
  ]
}
```

Node ids are unique within the block; a branch has exactly one of `to` (a node of the same block) or `outcome` (the
end of that path); the tree has no loops and every node can be reached from the first.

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

A question may name the concepts it tests: `"concepts": ["slug", …]` (optional, 1 to 5, each once). A doctor's record
on a concept (R1-20b) is read from her counted answers to the questions of live notes that name it.

### Concepts (R1-20, ADR-0025)

A concept is declared by the note that teaches it, in the optional top-level list
`"concepts": [{ "slug": "adult-onset-stills", "name": "Adult-onset Still's disease", "definition": rich, "block": "b-stills" }]`
(1 to 30; leave the key out when there are none). The doctor who signs the note off signs its definitions with it.
`definition`: words with `bold` and `italic` only, at most 200 characters, read whole in the peek. `block`: the block of
this note that teaches it ("Open in note" lands there), one every depth reads (no `segments`), not a media slot.

Any note links a declared concept by a span's `concept`, only inside its blocks (a question names concepts in its
`concepts`; a card shows no links). Links are sparse: at most two concept spans in one part (a paragraph, a table row,
a list item) and a concept once per section as one doctor reads it (two links in blocks no depth shows together do
not count against each other).

A concept has one live home. Sign-off refuses a note that declares a concept another live note teaches
(`VALIDATION_FAILED` at `concepts.N.slug`, "already taught in …"), checked before the lock and again by the key of
`concept_homes` inside the publish transaction, so two sign-offs at once cannot both win (`CONTENT_CONCEPT_TAKEN`).
A link to a concept that no live note teaches is allowed: it reads as plain text until its home goes live (validate
and the draft list it as "not yet defined"). A draft that stops declaring a concept its live version teaches is shown
with how many other live notes link it ("Concepts given up"): their links turn to plain text at its sign-off. The admin
connector shows all of this on `validate_topic`, `get_topic_draft` and the `publish_topic` card, which refuses a taken
concept before the card is made (`MCP_CONCEPT_TAKEN`); `get_topic_live` shows what the live note teaches and the
concepts it links that are taught elsewhere. The rows are derived once, at sign-off: a change to how they are derived
needs the rows written again from the live documents: `POST /v1/admin/content/concepts/rebuild` `{topic?}` (admin;
the connector's `rebuild_concepts`, a draft-tier write: the model confirms it after the admin's yes in chat) rewrites
one live note's rows or every live note's, each under the topic's row lock as a sign-off takes it, and answers
`{ notes, homes, links, questions, refused, failed }`. A note whose concept another live note teaches keeps its old
rows and is listed in `refused` (`CONTENT_CONCEPT_TAKEN`; refused notes get one more try after the others, since a
note rewritten later may have given the concept up); a note whose rewrite fails otherwise keeps its old rows, is listed
in `failed` with its code (`CONTENT_CONCEPTS_REBUILD_FAILED`, logged with the Postgres code, never the message) and the
others go on. Logged `CONTENT_CONCEPTS_REBUILT` with the admin. `GET /v1/admin/content/concepts` `?topic=` (admin; the
connector's `check_concepts`, shown on `rebuild_concepts`' Done card) counts the live rows against the documents:
`{ liveNotes, teaching, homes, links, questions, behind }`, `behind` the notes that teach fewer concepts than their
document declares. All notes are rewritten in one request (about 11 short statements a note): page it before a book of
hundreds of notes teaches concepts.

The rows are written from the signed document inside the publish transaction (`CONTENT_CONCEPTS_WRITTEN`), replaced
at the next sign-off and deleted at withdrawal, so a withdrawn home's concept reads as plain text everywhere. The note
read `GET /v1/topics/:slug` carries `concepts`: every concept the note links or declares that has a live home, with its
name, definition and home (`topic`, `title`, `section`: the level-1 heading above the block, `block`) and `here` (its
home is this note). It is the same for every doctor; her standing on each comes with her topic state (R1-20b).
Learning reads concepts through `ConceptReadService` (exported): `ofNote(slug)` (the note read's concepts with live
homes, each with the live questions naming it, from `concept_questions`) and `homes(slugs)` (name, definition, block,
the home note and its book's specialty). The card material a note offers recall carries the concepts it declares.

**Release order (review M5):** a learner build before the one that draws links underlines a `concept` span in teal.
Spans go into live notes only once the build that draws links is the one doctors run (staging: once the main build's
link work is live there). Declarations and `Question.concepts` change nothing on screen and may go in first.

### Cards

`{ "id": "c-…", "front": rich, "back": rich, "sourceBlockId": "b-…", "sourcePart"?: "r-…", "kind": "auto" | "manual" }`.
`sourcePart` names the part of the source block the card comes from (a table row, a label), when it is one. `auto`: made by the
pipeline from a pearl, a mnemonic or a block learners miss; `manual`: written by an editor.

### Rules the importer enforces

1. Ids (`topic.slug`, block, question, card ids) are 1–64 lowercase letters, digits or dashes, unique within their
   kind in the topic.
2. **Keep block ids across versions.** Ink, saves and progress anchor to block ids. When you revise a block, keep its
   id; give a new block a new id. The validate and import responses list ids kept, added and removed against the last
   published version: a removed id orphans whatever learners anchored to it, so publish needs it listed in
   `acceptRemovedBlockIds`. A kept block id keeps its type; a kept question id keeps its answer and option keys.
3. Every `question` block, `case` step `questionId` and `warmup` id names a question in the document; every `teaches`
   and card `sourceBlockId` names a block.
4. **Retention, not recognition:** an in-note question sits after the block that teaches it, and never directly
   under it (aim for one or two blocks later).
5. Every wrong option has a *why it felt right*; every option has an *all options* line; `correct` is an option.
6. A table row has exactly one cell per column. Part ids are unique within their block; `go`, `play` and a card's
   `sourcePart` resolve; a span has one link at most.
6b. Media (ADR-0008 §3, §5, §9): an `agreement` licence names its agreement; `youtube-embed` is exactly the licence of
   a `video` whose origin is `youtube`; a redraw names what it was redrawn from; a diagram or flowchart has a long
   description; chapters are in order, at least 5 s, inside the video; a topic has at most 16 pictures, 3 videos and
   40 minutes of video.
7. Only a level-1 heading has `minutes`, and a level-1 heading (a section) has no `segments`: every doctor sees the
   same sections, so "In this note" and the first win's "5 sections read" count alike at every depth. An algorithm is a
   tree (see above).
8. A block's `segments` are among the topic's; a segment is listed once in `topic.segments`.
9. `source.pages` lie within the chapter's pages. Unknown fields anywhere are refused.
10. `topic.aliases` (optional, R1-95): up to 12 other names for the note, each 1 to 60 characters: abbreviations
    ("AKI"), eponyms, old names. They are what the Library's Find matches besides the title and the printed chapter
    name, so they are judged as Find reads them (`foldForFind`: case, accents and punctuation set aside): no stray
    spaces, a letter or digit in each, no two that read the same, and none that is only the title again. Leave the key
    out when there are none (an empty list is refused, so one meaning has one hash). And none that is the printed name
    of the note's chapter again: Find reads that name already and words the row "In Ch 130 · Infectious Arthritis",
    which another name would turn into "Also called …". Only content knows the chapter, so this one is checked where
    the pages are (rule 9), when the note is validated, imported or replaced and again at sign-off (`placement.ts`).
    So a draft written before a contents import renamed its chapter can be refused at sign-off with a message that
    names the alias to take out. A note already live is not looked at again (the contents import does not warn of
    it): its row reads "Also called …" until it is next imported. They are part
    of the document, so the doctor signs them off with the note. A document without the key is unchanged (no hash
    moves, no schema version): the field is additive, and the reader's `TopicRead` does not carry it.
11. Concepts (R1-20): see "Concepts" above (declared block, definition, links only in blocks and sparse, a concept named
    once per question). A concept another live note teaches is refused at sign-off, not at import.
12. `topic.alsoCovers` (optional, R1-215, Benson 18 Dec 2026): other chapters of the same book that this note covers,
    by number, 1 to 12 of them: one note for short related chapters (Harrison's 21e has 81 such chapters,
    `content/chapter-maps/book-run/grouped-chapters.md` in the project files). The document rules refuse the note's
    own chapter and a number listed twice. Content checks the rest when the note is validated, imported, replaced and
    signed off (`placement.ts`, `Catalogue.coverage`): each chapter is in the book, and no OTHER note's live version or
    draft covers it already (one chapter, one covering note). A chapter that later gets a note of its own is simply
    shown with it: the cover is not refused, and the Library prefers the chapter's own notes. Like aliases, the field is
    additive (no hash moves without it) and stored in the version's summary `meta`, so lists read it without opening
    the document: `BookMap` topics carry `alsoCovers` (the planner's `tocOfBook` and the reader's `BookToc` drop it),
    and `GET /v1/admin/content/books/:slug/contents` lists each chapter's `coveredBy` (slug and live/draft), which the
    connector's `get_book_contents` shows in its Notes column ("Covered in <slug>").

### Additive fields

**Read schemas tolerate additive fields; authoring schemas are strict; core deploys before content using a new field
is imported.** The block, question, card and segment schemas are defined once (`packages/contracts`,
`content-blocks.ts` and `content-document.ts`) and built twice: strict for authoring (import, replace, validate,
`content:validate`), where an unknown key is a mistake and is refused; and as the `Read*` variants for what a learner
build parses (`TopicRead`, `BookToc` pages, recall card spans), where an unknown key is dropped. So an older app that
meets a field it does not know (a table's `rowHeaders`) still renders the note, without it, instead of failing the
whole response as `BAD_RESPONSE`. The order of a release that adds a field: the contract and core deploy first, then
content using the field is imported and published, then the app that draws it ships. Removing or changing a field, or
adding a block type, is not additive: it needs a new `CONTENT_SCHEMA_VERSION`.

## Clients

- The reader (R1-04) renders `blocks` in order, shows a `question` block's question from `questions`, keeps the
  explanation tabs in `explanation`, and shows `trust` as the trust line (book, edition, `shortLabel`, chapter, pages,
  guidelines, reviewer, date: all from the version's provenance, one source). A block's `page` shows as
  `${trust.book.shortLabel} p.${page.from}`.
- **The topic payload carries answers for offline reading; grading, attempts and access stay server-side.** Questions
  arrive with `correct` and the explanation so the reader works offline; attempts, Sure/Guess, results and the meter
  are recorded and decided by the server (`learning`, R1-04; the meter, R1-08).
- The planner (path, R1-06) reads the live topic map through `TopicMapService.liveMaps(specialtyId)` (content's index):
  the TOC of each of that specialty's books with live topics, in the order the books were added (ADR-0040); empty when
  none is live.
- The Library at full-book scale (path, R1-95) reads the same books WHOLE through `TopicMapService.liveBooks(specialtyId)`:
  a `BookMap` each (`packages/contracts/src/book-map.ts`), the book's numbered parts and their sections, EVERY chapter with
  the part and section it sits in (null: in none) and its pages, and each chapter's live notes with their other names
  (`aliases`). `tocOfBook(map)` is exactly what `liveMaps` answers for it, so one read serves the Library and the planner.
  A fixed number of queries whatever the size of the book: six for one book, five more for each other (the books, then `Catalogue.toc`'s four, which now
  also read each chapter's part and section number, then `Catalogue.parts`), seven while old versions' summaries are
  still being filled. A chapter saved without a last page (the admin's route allows it) is answered as ending where
  the next chapter begins (`lastPage`), the rule a contents file is read by, so only the book's last chapter is ever
  open-ended.
- The learning context grades answers and anchors positions through `AnswerKeyService.liveKey(slug)` (content's index):
  the live, signed-off version's number, block ids, warm-up ids and each question's options, answer and `teaches`;
  null when the topic is not live; also each block's type and the ids of the in-note checks (for a finished topic's
  summary), and `endBlockIds`, the blocks that end the note (the last two overall and the last two at each depth),
  which learning's proof of reading checks before a first Finish, and `checkBlockIds`, the block showing each in-note
  check (where the meter places an answer). Billing's meter reads the same key for the note's block order. Neither
  reads content's tables (`learning.md`, `billing.md`).
- Learning's Saved (R1-22) reads through `SavedReadService` (content's index), two reads and no more:
  `anchorFor(slug, { block } | { questionId })` for a save (the section that holds the block, by its level-1 heading,
  `''` for the note's opening; or the question; with the title or stem as one line of plain text cut at 300, the
  note's title and live version; `none` when the topic is not live, `absent` when the live note has no such block or
  question) and `savedFacts(asks)` for the list (one query worked out in the database, as `noteFacts`: for each note
  that is live and signed off, whether the section's heading or the question is still there and its words now; a
  note that is not live is left out). Titles and stems only: no note text crosses this seam, and never a draft.
- Learning's Watch later (R1-25 P6) reads through `WatchMediaReadService` (content's index): `mediaAt(slug, blockId)`
  for an add (`found` with the block's kind, `video` or `lesson`, its library ref (a video's media id, a lesson's block
  id), title and length in seconds (a video part's own length, a lesson's minutes) and the live version; `none` when the
  topic is not live, `absent` when the live note has no such block, `notMedia` when it is neither) and
  `liveMedia(slug)` for her list (every video and lesson of the live note in reading order; null when not live).
  Titles only, never a draft, no depth (`domain/watch-media.ts`, pure).
- Learning's cards (R1-07) read a live topic's title, blocks, questions and written cards through
  `CardMaterialService.material(slug)` (content's index; null when the topic is not live), never content's tables
  (with `{ segment }` it is the note as that doctor's reader shows it: only the blocks of her depth and the written
  cards made from them, which is what a finished note's cards are made from, R1-53), and
  which of a doctor's card topics are live through `CardMaterialService.liveSlugs(slugs)` (one query, the same rule:
  live, published and signed off), so recall filters held-back cards in SQL. A written card's `sourceBlockId` tells
  learning which pearl, mnemonic or trap block it already covers (`learning.md`).
- **Rule L9 (canon 07 part 4) is part of the import contract.** `documentIssues` (so `TopicDocument`, the server's
  import and `pnpm content:validate` alike) requires each warm-up question to be asked again in the note, by a question
  block or a case step, after the LAST block it `teaches`; the problem is reported at `warmup.<i>`. The one definition
  is `warmupPlaces` / `warmupReturnIssues` in `packages/contracts/src/warmup.ts`, and the live answer key carries
  `warmupPlaces` (`{ questionId, returnAfterBlockId, inNoteBlockId }`, `inNoteBlockId` the question block or the case
  block) for learning, so the validator, the importer and the learner's state never disagree.
