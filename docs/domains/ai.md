# ai

Owns Rx's model calls (canon 01: drafting, review, explanation). No tables and no routes: other contexts call its
services, and the routes that use them (Ask Rx, Rx in recall) belong to the contexts that own those screens. Built as
scaffolding (R0-012) for R1-21 *Ask about this* and Rx in recall (Recall revision 2); neither flow is built until its
boards are checked.

## Port and adapter

- `AiPort.generate({purpose, system, prompt, jsonSchema, maxOutputTokens, temperature})` → `{ok, text, model, usage}`
  or `{ok: false, code}` (`service/port.ts`). The adapter returns text; parsing and checking it is ours, so a vendor swap
  changes one adapter.
- Gemini adapter `adapters/gemini/gemini.adapter.ts`: REST `POST /v1beta/models/{model}:generateContent` by fetch (no
  SDK), key in the `x-goog-api-key` header (never the URL), `responseMimeType: application/json` + `responseJsonSchema`,
  25 s timeout, thought parts dropped. Chosen at the composition root (`adapters/ai.provider.ts`): Gemini when
  `GEMINI_API_KEY` is set, else none. Model from `GEMINI_MODEL` (default `gemini-3.8-flash`; a model code only).

## Services

- `AiService.structured({purpose, system, prompt, schema})`: the one way to ask. The zod schema goes to the model as
  JSON Schema (`$schema` dropped) and the reply is parsed and checked against it. Logs `AI_CALL` (purpose, model,
  latency, tokens) or the failure code; never the prompt or the reply. No retry: the caller decides.
- `GroundedAnswerService.answer(question, passages)`: answers from passages the caller chose (the note's live blocks;
  the caller owns what the doctor may read). Passages carry `blockId`, text and page. Question 1–500 characters;
  passages in order up to 60k characters. Kept only: citations of passages actually given (once each, at most 12),
  and an answer only when the model says it is answerable, the text is not blank and at least one real passage is
  cited; otherwise `notInNote`. Answers are capped at 1,200 characters.

## Typed failures

`AI_NOT_CONFIGURED` (no key) · `AI_UNAVAILABLE` (network, timeout, 5xx) · `AI_RATE_LIMITED` (429) · `AI_REFUSED`
(prompt blocked or reply withheld: safety, recitation) · `AI_BAD_OUTPUT` (cut off, empty, not JSON, not the schema) ·
`AI_REJECTED` (the vendor refused our request: key, model, body) · `AI_QUESTION_INVALID`, `AI_NO_PASSAGES` (grounded
answers, checked before any call). Vendor detail is logged as `GEMINI_*` codes.

## Not built

Routes, a per-doctor AI meter, caching, streaming, the screens. These come with R1-21 and Rx in recall, from their boards.
