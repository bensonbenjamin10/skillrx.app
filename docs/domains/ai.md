# ai

Owns Rx's model calls (canon 01: drafting, review, explanation). No tables. Its one route is the admins' probe
(`GET /v1/admin/ai/probe`, the connector's `check_ai`): one tiny low-effort call plus one tiny embedding (`embed` in the reply; logged at boot as `AI_EMBED_PROBE_OK`/`AI_EMBED_PROBE_FAILED`), a success kept a minute and a failure 10 s, concurrent probes sharing one call. With a key set, each boot probes once and logs `AI_PROBE_OK` (model, latency) or
`AI_PROBE_FAILED` (code). Other
contexts call its services, and the routes that use them (Ask Rx, Rx in recall) belong to the contexts that own those screens. Built as
scaffolding (R0-012) for R1-21 *Ask about this* and Rx in recall (Recall revision 2); neither flow is built until its
boards are checked.

## Port and adapter

- `AiPort.generate({purpose, system, prompt, jsonSchema, maxOutputTokens, temperature})` → `{ok, text, model, usage}`
  or `{ok: false, code}` (`service/port.ts`). The adapter returns text; parsing and checking it is ours, so a vendor swap
  changes one adapter.
- Gemini adapter `adapters/gemini/gemini.adapter.ts`: REST `POST /v1beta/models/{model}:generateContent` by fetch (no
  SDK), key in the `x-goog-api-key` header (never the URL), `responseMimeType: application/json` + `responseJsonSchema`,
  25 s timeout, thought parts dropped, temperature sent only when a caller sets one (Gemini 3 advises its default),
  `maxOutputTokens` 4096 by default because thinking counts against it; thinking tokens logged as `thoughtTokens`.
  Withheld finish reasons (safety, recitation, `OTHER`, …) are `AI_REFUSED`; an unknown one is logged
  `GEMINI_UNKNOWN_FINISH`. A call may set `effort: low` (Gemini 3: `thinkingConfig.thinkingLevel: low`; a 2.5 model: `thinkingBudget: 512`) and its own
  `timeoutMs`. Chosen at the composition root (`adapters/ai.provider.ts`): Gemini when
  `GEMINI_API_KEY` is set, else none. Model from `GEMINI_MODEL` (default `gemini-3.8-flash`; a model code only).
  A call marked `careful` (today only a daily update's words, their mending and their check) goes to `GEMINI_CAREFUL_MODEL` where that
  is set. If that model gives nothing to use (plan, quota, name, a timeout, cut off) the usual one is asked, with the same time again, and
  `GEMINI_CAREFUL_UNAVAILABLE` is logged; only a reply withheld for safety is not asked again; `AI_CALL` names the model that answered.

- Claude adapter `adapters/anthropic/anthropic.adapter.ts` (Anthropic's SDK, ADR-0049): the backup behind Gemini
  (`adapters/ai.with-backup.ts`) for every written call, on when `ANTHROPIC_API_KEY` is set. Gemini is always asked first; when it gives no reply
  to use, `AI_BACKUP_ASKED` is logged and Claude is asked: a daily update's call with its whole time again, any other with what is left of it
  (under 2 s: not asked). The privacy page and the terms name both vendors; a third needs them changed first. The reply is streamed and held to the schema; a schema the vendor will not compile goes in the
  instruction instead (`ANTHROPIC_SCHEMA_REFUSED`). No embeddings.

- `AiPort.embed({purpose, texts, task: document | query})` → `{ok, vectors, model}` (ADR-0014): the Gemini adapter posts
  `batchEmbedContents` (`adapters/gemini/gemini-embed.ts`) with `gemini-embedding-001` (env `GEMINI_EMBED_MODEL`),
  RETRIEVAL_DOCUMENT or RETRIEVAL_QUERY, `outputDimensionality` 768, at most 100 texts a call; every vector is checked
  (count, 768 finite numbers) or the call is `AI_BAD_OUTPUT`. Generate and embed share one request helper
  (`gemini-http.ts`), so failures map to the same codes.

## Services

- `EmbeddingService.documents(purpose, texts)`: passages to index, in batches of 100, all or nothing; logs `AI_EMBED`
  (purpose, model, count, latency), never the text. `query(purpose, text)`: one doctor query, embedded as typed (case kept:
  IgA, ALL), only trimmed; 2 s at most; the vector is kept a minute (paging and the Rx answer reuse it) and identical
  queries in flight share one call; an outage (timeout, unavailable, rate limited) pauses query embedding for 30 s
  (`AI_UNAVAILABLE` meanwhile, no call), so search falls back to keywords without waiting.
- The probe embeds one passage and the same words as a query (10 s each): identical vectors mean the vendor ignored
  the task type (search would quietly be worse), reported as `AI_EMBED_TASK_IGNORED`. A result is kept a minute only
  when both models answered.

- `AiService.structured({purpose, system, prompt, schema})`: the one way to ask. The zod schema goes to the model as
  JSON Schema (`$schema` dropped) and the reply is parsed and checked against it. Logs `AI_CALL` (purpose, model,
  latency, tokens) or the failure code; never the prompt or the reply. No retry: the caller decides.
- `GroundedAnswerService.answer(question, passages)` (asked at low effort, like Ask Rx): answers from passages the caller chose (the note's live blocks;
  the caller owns what the doctor may read). Passages carry `blockId`, text and page. Question 1–500 characters;
  the caller orders passages by priority (the block being read and its neighbours first); they are kept in that order
  up to 60k characters and the result says how many were `omitted`. The question goes first as a JSON string and the
  passages follow in `<passage id>` tags, so a question cannot close a fence or pose as a passage. Kept only: citations of passages actually given (once each, at most 12),
  and an answer only when the model says it is answerable, the text is not blank and at least one real passage is
  cited; otherwise `notInNote`. Answers are capped at 1,200 characters.

- `GroundedAskService` (Ask Rx, R1-21): `ask(question, turns, passages, selectedLine?)` answers in typed pieces from
  passages the caller retrieved, each under a per-request key (`p1…pN`; the caller maps keys back to places and never
  sends a block id). The reply is a lead, 1–4 points each on one passage with an exact quote and a short label, an
  optional two-column comparison, an optional item to show (a picture's label, a video's chapter) and two follow-ups;
  or what the notes do not give. Kept (`domain/ask.ts`, `keepAsk`): only points on passages actually given; a quote
  only when it is in its passage word for word; an answer only with a lead and at least one point whose quote was
  found. Numbers (digits, or a word up to twelve in the passage): a point and its label against its own passage, a
  comparison cell against the passage it names, the lead against every passage the answer cites; never against the
  question. A comparison naming a passage that was not given is dropped. The sentence on what is missing may repeat
  only numbers from the question. Otherwise `ungrounded` (logged `RX_ANSWER_UNGROUNDED`). 8 s at most
  (`ASK_TIMEOUT_MS`), asked at low effort: on the model's default thinking even a refusal took 7 to 8 s on staging
  (eval of 13 Dec 2026), and the answer is checked here whatever the model's effort. When no passage is about the
  question's subject, the model is told to leave `says` empty (no source chip for an unrelated passage). `openers(passages, selectedLine?)`: two short questions about the selected passage (low effort,
  5 s; empty on any failure).

## Typed failures

`AI_NOT_CONFIGURED` (no key) · `AI_TIMEOUT` (no answer within the call's `timeoutMs`; default 25 s) · `AI_UNAVAILABLE` (network, 5xx) · `AI_RATE_LIMITED` (429) · `AI_REFUSED`
(prompt blocked or reply withheld: safety, recitation) · `AI_BAD_OUTPUT` (cut off, empty, not JSON, not the schema) ·
`AI_REJECTED` (the vendor refused our request: key, model, body) · `AI_QUESTION_INVALID`, `AI_NO_PASSAGES` (grounded
answers, checked before any call). Vendor detail is logged as `GEMINI_*` codes.

## Not built

Caching of answers, streaming, the screens. Ask Rx's routes and its per-doctor daily count are learning's (R1-21);
its answers' numbers are checked against the cited passages, `GroundedAnswerService`'s are not. A live smoke call against Gemini (the key is in Railway;
the first route that uses this context makes the first live call and must confirm `responseJsonSchema` and the model id). These come with R1-21 and Rx in recall, from their boards.
