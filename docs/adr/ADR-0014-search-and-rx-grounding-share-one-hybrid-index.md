# ADR-0014 — Search and Rx's grounding share one hybrid index of the live notes

- **Status:** Proposed (claude, 12 Dec 2026). Decision 1 (embeddings through `AiPort`) is in use from PR 49; Benson
  approves the rest before the index (the pgvector migration) merges.
- **Date:** 2026-12-12
- **Deciders:** Benson (product owner); claude (architecture)
- **Related:** canon 07 (Search, Ask about this), ADR-0001 (`AiPort`, Neon), ADR-0006 (in-process ticks), ADR-0008
  (anchors), ADR-0009 (Rx's replies carry actions). Plan and its independent review:
  Drive/project files `skillrx/design/reviews/ask-rx-search-server-plan.md` and `…-review.md`.

## Context

Canon 07 asks for one search screen (a quick keyword pass while typing, then keyword plus meaning) and for Ask about
this, whose answers are grounded only in our notes and cite block and page. Both need to find the passages of the live
notes that bear on a doctor's words, including passages in other notes ("compare with lymphoma"). Medico's student
search (CAT-034) and tutor retrieval (AI-009, AI-010) solved this and paid for the lessons; Benson asked that SkillRx
follow that model, written fresh for typed blocks, with no Medico code.

## Decision

1. **Embeddings go through the one AI port.** `AiPort` gains `embed({purpose, texts, task: document | query})`. The
   Gemini adapter calls `batchEmbedContents` by fetch with `gemini-embedding-001` (env `GEMINI_EMBED_MODEL`),
   task-typed (RETRIEVAL_DOCUMENT / RETRIEVAL_QUERY), cut to **768** numbers. Every stored vector records its model; a
   change of model re-embeds the index and queries compare only vectors of the current model. No key: search runs on
   keywords and says so (`degraded`).
2. **One index, owned by content, of live signed-off versions only.** `content.search_passages` holds one row per
   passage cut by block type (a table by row, a list by item groups, an algorithm by node, a case without its
   reveals; questions by stem only, never options, answers or explanations). Rows are written in the publish
   transaction (keyword search is right at once), with embeddings copied from the previous version where the text is
   unchanged; an in-process tick embeds the rest. A withdraw removes the rows, and every read joins the topic's live
   version, so a stale row is never served.
3. **pgvector in Neon.** The extension is created by one non-generated migration whose whole content is
   `CREATE EXTENSION IF NOT EXISTS vector;`; the migration rule allows exactly that file content and nothing else.
   Everything else stays generated. Release 1 scans the scoped rows exactly (no HNSW: Medico found that an index-ordered
   scan with filters silently returns too few rows); HNSW with iterative scan comes when a measured query needs it.
4. **Hybrid ranking, keyword first.** Keyword search uses `simple` (exact words: DKA, IgA, HbA1c) above `english`
   (stems). Strong keyword hits come first, then meaning hits by distance, then weak keyword hits; one hit per block.
   A meaning hit counts only within a relevance floor (cosine distance ≤ 0.75 to start, tuned on a recorded query set):
   a doctor asking about something no note covers gets nothing, never the nearest unrelated block.
5. **Scope before ranking.** The doctor's learning specialty's books, their depth (segments), live versions. The
   scope is a required argument of content's read; there is no unscoped query. Search meters nothing and shows a short
   excerpt; opening a result goes through the reader and its meter.
6. **Rx answers only from passages the server retrieved.** The client sends anchors, never note text; the server cuts
   the selection from its own live block. Passages reach the model under per-request keys (`p1…pN`), mapped back on
   the server to topic, anchor, page and book; block ids never reach the model. An answer is kept only when every citation is a passage it was given and every
   number it writes appears in a cited passage; otherwise "not in your notes".

## Consequences

- One retrieval path for Search, Ask about this and later Rx features (Teach me, Plan with Rx).
- A new extension in Neon; CI's Postgres image becomes `pgvector/pgvector:pg16`.
- A per-doctor daily Rx budget and rate limits on search are needed (cost); they live with the routes (learning).
- Indexing a whole textbook is a few thousand embeddings, a few cents; the tick keeps it out of the publish path.

## Alternatives considered

- **Keyword search only.** Fails paraphrases ("why do they get rashes with fever spikes") that doctors type.
- **A separate vector database.** One more vendor and a second copy of access rules; Postgres holds our scale.
- **A second embedding port.** One AI port is simpler; a vendor without embeddings would be a new adapter anyway.
- **HNSW from the start.** Exact scans are milliseconds at a book's size and never drop rows to filters.
- **Search across every book.** Any doctor may open any live note, but the brief is the doctor's own specialty
  textbook; widening it later is a one-line scope change.
