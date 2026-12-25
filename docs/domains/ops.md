# ops

Owns: operational endpoints, the admin connector (MCP, ADR-0004), audit log, jobs, reports.

## Endpoints

| Route | Contract | Behaviour |
| --- | --- | --- |
| `GET /v1/health` | `routes.ops.health` → `HealthResponse` | `ok` + `database: up` when `select 1` answers within 2 s; otherwise `degraded` + `down` (HTTP 200: the process is alive and says what is wrong). `version` is the first 7 characters of `RAILWAY_GIT_COMMIT_SHA`, or `dev`. |

### Admin connector (ADR-0004)

All return 404 unless `ADMIN_MCP_ENABLED=true`.

| Route | Behaviour |
| --- | --- |
| `GET /.well-known/oauth-protected-resource` (and `/mcp` suffix) | RFC 9728: resource `<PUBLIC_API_URL>/mcp`, authorization server `<PUBLIC_API_URL>`. |
| `GET /.well-known/oauth-authorization-server` | RFC 8414: endpoints below, `code_challenge_methods_supported: [S256]`, public clients only. |
| `POST /oauth/register` | Dynamic client registration. Every `redirect_uri` must be on the exact allowlist (`domain/mcp-policy.ts`): `https://claude.ai/api/mcp/auth_callback`, `https://claude.com/api/mcp/auth_callback`, `https://chatgpt.com/connector_platform_oauth_redirect`, `https://chatgpt.com/connector/oauth/{id}`; `http://localhost`/`127.0.0.1` only when `APP_ENV=local`. |
| `GET /oauth/authorize` | Checks client, redirect, `S256` challenge, `resource` (if sent, must be `<PUBLIC_API_URL>/mcp`, else `invalid_target`); at most 5 unanswered requests per client (else 429 `temporarily_unavailable`); stores a **2-minute** request with the browser's user-agent summary ("Chrome on macOS") and masked IP; 302 to `<LEARNER_WEB_URL>/connect-ai?request=<id>`. |
| `POST /oauth/token` | `authorization_code` (+ `code_verifier`; a code works once, consumed before any check; **a used code presented again revokes the grant it minted**) or `refresh_token` (rotates; bound to the client that got it; **a rotated-out refresh token presented again revokes the whole grant**). `resource` checked as above. Form or JSON. |
| `POST /oauth/revoke` | Revokes the grant a token belongs to. Always 200. |
| `POST /mcp` | Streamable HTTP, stateless, JSON responses. Bearer access token → grant → the doctor's role re-read every call (not admin → **every grant of that doctor revoked**, then 401 with `WWW-Authenticate: Bearer resource_metadata=…`). 120 calls/min/grant. `GET`/`DELETE /mcp` → 405 (no server stream, no sessions). |
| `GET /v1/ops/mcp/requests/:id` | Admin. The consent card: app (from the redirect host), client name (shown as "it calls itself … (unverified)"), full callback URL, abilities, `writesEnabled`, `startedAt`, `startedSecondsAgo` (server clock), `startedFrom` `{browser, ip, sameAsThisBrowser}` (compared with the browser reading the card; the page warns when it differs). Not found, answered or expired → 404 with words ("requests last 5 minutes"). |
| `POST /v1/ops/mcp/authorize` | Admin. `{requestId, decision}` → `{redirectTo}` with `code`, `state` and `iss` (or `error=access_denied`). A request is decided once. |
| `GET /v1/ops/mcp/connections` | Admin. The caller's live grants (app, client, created, last used). |
| `POST /v1/ops/mcp/connections/:id/disconnect` | Admin. Revokes that grant; its tokens stop at once. |

OAuth endpoints are limited to 30/min per IP. Limits are per process (one Core instance today).

## Tables (`ops` schema, migration 0008)

`mcp_clients` (registered apps and their redirect URIs) · `mcp_authorizations` (consent requests; `code_hash` once
allowed; `user_agent` summary and masked `ip_hint` of the browser that started it) · `mcp_grants` (`access_hash`,
`refresh_hash`, expiry, revoked, `authorization_id` of the request whose code minted it) · `mcp_retired_refresh`
(rotated-out refresh hashes → grant, for reuse detection; migration 0009) · `mcp_confirmations` (pending changes:
`token_hash`, `grant_id`, the route steps, summary, `typed_code_hash` for live and irreversible ones, `card_key_hash`
for live ones, `used_at`, outcome) ·
`mcp_tool_calls` (one row per tool call: doctor, grant, client, tool, tier, phase read/preview/commit, outcome,
`args_hash`, error code, duration, trace id). Codes, tokens and confirmation tokens are stored only as SHA-256
hashes; tool arguments only as a **keyed** hash (HMAC-SHA-256 under a key derived from `JWT_SECRET`, `argsKeyFrom`
in `service/mcp-crypto.ts`), so a row cannot be tested against a guessed phone number or id by someone who reads
the table. Rows written before R1-43 part 3 hold the older plain SHA-256; the two are not comparable, and nothing
compares them. `doctor_id` has no foreign key (identity's table, another context).

## The connector's tools

Every tool calls an existing `/v1/...` route in-process (`fastify.inject`) with a 60-second access token signed for
the connected doctor through identity's `TokenService`, so the route's own guard, validation, audit and trace id
apply. Tools build paths only from fixed route templates and URL-encoded segments, and `API_PATH` in
`service/mcp-api.ts` refuses anything that is not a plain `/v1/...` path (no `..`, `//`, query or host).

| Tool | Tier | Route |
| --- | --- | --- |
| `who_am_i` | read | `GET /v1/me` |
| `list_onboarding_options` | read | `GET /v1/onboarding/options` |
| `check_health` | read | `GET /v1/health` |
| `list_books`, `list_topics` | read | content admin topic list (+ live book/TOC) |
| `get_topic_draft`, `get_topic_live` | read | draft / live document, with its content hash |
| `validate_topic` | read | dry-run validation (`issues` with paths) |
| `list_audit` | read | `GET /v1/admin/content/audit` |
| `list_card_reports` | read | `GET /v1/admin/card-reports` (reported recall cards grouped by topic, live version and source; names no doctor) |
| `list_note_reports` | read | `GET /v1/admin/note-reports` (errors doctors reported in a note, grouped by question or place, with the lines they picked and their words; names no doctor; R1-271) |
| `list_account_deletions` | read | `GET /v1/admin/account-deletions`: requests to delete an account that are waiting for their date, held (the account is an admin's now), being deleted, failing their final sweep, and those finished in the last 30 days. A doctor is named by display name and the last four digits of the number, and not at all once deleted |
| `list_rx_reports` | read | `GET /v1/admin/rx/reports` (answers of Rx that doctors reported: question, note, line, answer text, reason; names no doctor) |
| `try_search` | read | `POST /v1/search` as the connected admin (their own specialty's notes and depth): the passages and questions a doctor would get, and how each was found. Scope `saved` searches only inside what the admin saved in the app themselves |
| `probe_search` | read | `POST /v1/admin/search/probe` (the nearest passages by meaning with distances, keyword matches, and what the floor lets through; for tuning search) |
| `try_ask_rx` | read, `spends` (ADR-0015) | `POST /v1/rx/ask` as the connected admin, then `GET /v1/rx/asks/:id` about twice a second for the app's own wait (`RX_ANSWER_WAIT_MS`); if the wait runs out or a poll fails it stops the ask (`POST …/cancel`), so nothing is left running. Shows the answer's lines, marks, sources and time. A real ask with the real model: it uses one of the admin's own 30 answers for the day and stays in their own ask history; nothing a learner sees changes, so it has no preview, but it is listed as neither read-only nor repeatable and, like a write, is not listed or callable while writes are off |
| `try_plan_with_rx` | read, `spends` (ADR-0015, allowed with ADR-0018, D-57) | `POST /v1/path/weeks/say` as the connected admin: one typed request (and up to three earlier lines as `turns`), read by the real model against the admin's own plan. Shows what Rx read it as: the proposal with its preview's line, days, finish and count of topics that move; the question it asks with each chip's settings; the goal it points to; or why it cannot. It **spends one of the admin's own 20 plan readings for the day** and the minute's limit applies; nothing is applied to any plan (Rx only proposes) and nothing a learner sees changes. Listed as neither read-only nor repeatable and, like a write, not listed or callable while writes are off. An admin with no finished setup is told there is no plan to try it on, and nothing is counted |
| `try_library_find` | read | `GET /v1/library/subjects/:subject/contents` as the connected admin (`own`, or a specialty id), then `findInLibrary`, the app's own Find rule from `@skillrx/contracts`, over that answer: the rows the Library's Find box lists for what was typed, in the app's order, each with why it was found (another name, or the printed chapter it sits in), and the parts and sections matched by name. `part` looks inside one part. An admin with no plan of their own has no Library and is told so |
| `get_book_contents` | read | `GET /v1/admin/content/books/:slug/contents`: the book's parts with their sections and chapter counts and its last contents import; with `part`, that part's chapters |
| `check_concepts` | read | `GET /v1/admin/content/concepts` (`?topic=`): live notes, those teaching a concept, the live concept rows (concepts taught, links, questions naming one), and the notes that teach fewer concepts than their document declares (`content.md`, concept links) |
| `listen_script` | read | `GET /v1/admin/content/topics/:slug/listen-script` (`?segment=`): what Listen mode will say for a live note at one depth (R1-25 P1; `content.md`, "Listen mode"), every item in order after the pronunciation lexicon, with checks and media cues, the recordings a voice will need, the characters to record, and every place the note writes "Rx" (said "Rex"). Built from the live version on each read; nothing is recorded and no voice is called. A note that is not live is `NOT_FOUND` |
| `listen_status` | read | `GET /v1/admin/content/listen/status` (`?topic=`): Listen recording per voice (R1-25 P2a, ADR-0028; `content.md`, "Recording"): whether a voice is bound on this server, characters spent today against the day's budget, any pause, and each live note's files ready, pending, recording and failed, its scripted version and the last failure code. Without `topic` it lists only notes that are not complete (at most 50). Nothing is recorded |
| `record_listen` | draft | `POST /v1/admin/content/topics/:slug/listen/record` (`voice`, `failedOnly`): rebuilds the note's script if it failed, puts its failed files (or all, with `failedOnly: false`) back in the queue at the front, and wakes the recorder. Learners see nothing until a file is recorded. `DEPENDENCY_UNAVAILABLE` when no voice is bound on this server; a note that is not live is `NOT_FOUND`. Its Done card shows `listen_status` |
| `rebuild_concepts` | draft | `GET /v1/admin/content/concepts` (refuses a note that is not live before any card), then `POST /v1/admin/content/concepts/rebuild`: the concept rows of one live note or all written again from the signed documents. Its Done card shows `check_concepts` |
| `upsert_book`, `upsert_chapter` | draft | `PUT` book / chapter. `upsert_chapter` is refused before any card for a book whose contents were imported (`MCP_BOOK_IMPORTED`) |
| `import_book_contents` | live | `POST …/books/:slug/contents/preview`, then `PUT …/books/:slug/contents` with the preview's `hash` and `base` (`content.md`, "The contents import"). Takes the whole contents file and nothing else. The server refuses any file but the reviewed one its build records, and the tool passes that refusal on without a card (`MCP_CONTENTS_INVALID`), so a retyped file cannot be imported whatever the model sends. The card is built from the server's preview alone: the file's short hash, the counts, each renamed part, every chapter that has notes before and after, and the warnings; nothing the sender typed about the file's source or who checked it. Nothing to change: no card. A card made before the book or its notes moved fails at confirm with "Preview the file again" |
| `import_topic_draft`, `replace_topic_draft`, `discard_topic_draft` | draft | draft routes (learners see nothing) |
| `load_topic_drafts` | draft | `GET /v1/admin/content/pack`, then per note `GET …/pack/:slug` and one `POST …/pack/:slug/draft` step (R1-270, ADR-0037): up to 50 reviewed notes from the repository's `content/` folder, as this build ships it, loaded as drafts in book order (`book`, `slugs`, `except`, `limit`). In bulk it takes new notes and those where only concept links change; one whose wording differs from the live version, or that was withdrawn or discarded, is left out and named, and loads only when named in `slugs`. A note with another draft open, or whose file is behind the server, is never loaded; one named by slug is said so. Nothing to load: `MCP_NOTHING_TO_LOAD` |
| `list_updates`, `get_update`, `list_update_questions` | read | `GET /v1/admin/updates`, `…/:id`, `/v1/admin/update-questions` (R1-272, ADR-0038, `updates.md`): daily updates with their drafts, one draft with every line doctors would read, each claim beside the original's words, whether its second reading was made, and the hash a sign-off needs, and doctors' questions |
| `import_update_draft`, `send_back_update`, `run_update_engine` | draft | `POST /v1/admin/updates` with the whole `content/updates/<slug>.json`, `…/:id/send-back`, `/v1/admin/update-engine/run`. Learners see nothing |
| `publish_update` | live | `POST …/:id/publish` with the hash read and `seen`, the claims the admin says they read in the original, and over a live version `correction`: their line on what that one said wrong, or null (R1-293). Refused before any card: `MCP_SAY_IF_WRONG` (that was not asked), `MCP_HASH_CHANGED`, `MCP_STILL_CHECKING`, `MCP_NO_ORIGINAL`, `MCP_READ_FIRST`, `MCP_NO_REVIEWER_NAME` |
| `withdraw_update`, `answer_update_question`, `close_update_question` | live | `POST …/:id/withdraw`; `POST /v1/admin/update-questions/:id/answer`, in the admin's own words; `POST …/:id/close` |
| `set_doctor_credentials` | draft | `GET` then `PUT /v1/admin/doctors/:id/credentials`; the preview names the doctor and shows their current credentials |
| `keep_doctor_account` | live | `POST /v1/admin/account-deletions/preview` (the account behind the number), then `POST /v1/admin/doctors/:id/deletion/keep`: withdraws a request **an admin made** that is still waiting. Refused before any card when there is none (`MCP_NOT_ASKED`) or when the doctor made it themselves in the app (`MCP_DOCTORS_OWN_REQUEST`: only they keep the account). Confirmed only from the card, like the deletion |
| `delete_doctor_account` | live; irreversible when `ACCOUNT_DELETION_WINDOW_DAYS` is 0 | The same preview read, then `POST /v1/admin/doctors/:id/deletion`: the doctor's own ask, made for them and recorded as the admin's (`identity.md`, "Account deletion"). Takes the number as the admin has it (10 digits, or `+` or `00` and the country code); the card names the doctor, the date, their plan and what is kept, and warns that it is only for a doctor who asked from that number. Refused before any card for an admin's account (`MCP_ADMIN_ACCOUNT`), a request that already stands (`MCP_ALREADY_ASKED`), no account (`MCP_NO_ACCOUNT`) or a number that is not one (`MCP_BAD_PHONE`). Confirmed only from the card; with no wait, only by the card's typed code |
| `show_doctor_plan` | read | `POST /v1/admin/plan-grants/preview` (R1-185): the plan the account with this number has now (free, paid, or granted), its open grants, and whether this server allows grants. Names the account by display name and the number's last four digits |
| `nudge_report` | read | `GET /v1/admin/engagement/nudges` (`?days=`, 1 to 90, default 7; R1-211, `engagement.md`, "How we know it works"): per kind of nudge, sent, by push and by WhatsApp, opened from the message, studied within 6 hours of it, failed, and skipped with the reason. Nothing changes |
| `grant_plan` | live | The same preview read, then `POST /v1/admin/doctors/:id/plan-grants` (`billing.md`, "Admin plan grants"): a configured plan (`plan`: `yearly`, `monthly`) from the confirm until the date on the card (the plan's period counted from when the card is made, or `days` (1 to 731) or `until` (a date, the end of that day in India)), with a required `reason`. The card names the account (number ending NNNN), the plan before → after, the dates, the reason, and warns of a paid plan or a grant already held. Refused before any card where grants are off (`MCP_GRANTS_OFF`), for an account set to be deleted (`MCP_ACCOUNT_CLOSING`), an unknown plan (`MCP_UNKNOWN_PLAN`), a bad end (`MCP_BAD_END`), no account (`MCP_NO_ACCOUNT`: none is created) or a number that is not one (`MCP_BAD_PHONE`). Confirmed only from the card |
| `revoke_grant` | live | The same preview read, then `POST /v1/admin/doctors/:id/plan-grants/revoke` with a required `reason`: ends every open grant of the account now; paid plans go on. Refused before any card when there is none (`MCP_NO_GRANT`). Confirmed only from the card |
| `publish_topic` | live | sign-off: reviewer is the connected doctor, by the draft's content hash; confirmed only from the card (its key) or the card's code |
| `publish_topics` | live | bulk sign-off (R1-184): up to 50 waiting drafts in book order (`book`, `slugs`, `limit`, `except` to set aside a draft the route refused), one card, one `POST …/topics/:slug/publish` step per topic by the hash on the card; drafts that need their own decision (dropped blocks, concepts given up, media not live, a concept taken by a live note or by an earlier draft in the batch) are left out and named. Confirmed only from the card, like `publish_topic`. A step refused at confirm stops the batch: the card says "Stopped after N of M" and names the step (any change of many steps names its failed step) |
| `withdraw_topic` | irreversible | withdraw; needs the card's 4-digit code, typed |
| `confirm_change` | — | runs a previewed change |

With `ADMIN_MCP_WRITES_ENABLED=false` the write tools, `try_ask_rx` and `try_plan_with_rx` (ADR-0015) and `confirm_change` are not listed and are refused if called.

**Preview → confirm.** A write tool never writes. It returns a preview card and a confirmation token (10 minutes,
single use, stored hashed, bound to the doctor **and the grant**: another connection of the same doctor cannot use
it). `confirm_change` with that token runs the stored route calls, so what runs is what was previewed, not what the
model re-sends. A replayed token returns the stored outcome (`replayed: true`) and writes nothing.

What a confirm needs, by tier:

| Tier | Needs | Where the proof lives |
| --- | --- | --- |
| draft | the confirmation id | the model may confirm after the admin's "yes" in chat |
| live (`publish_topic`, `publish_topics`, `publish_update`, `withdraw_update`, `answer_update_question`, `close_update_question`, `delete_doctor_account` with a wait, `keep_doctor_account`, `grant_plan`, `revoke_grant`) | the id **and** `cardKey` or `typedCode` | `_meta['skillrx/cardKey']` (sent by the card's Publish button, no typing) and `_meta['skillrx/typedCode']` (shown on the card as a fallback, for hosts whose card cannot call tools; the admin types it to the chat). Neither is in `content` or `structuredContent`. Model-only confirm → `MCP_CONFIRM_ON_CARD`. |
| irreversible (`withdraw_topic`, `delete_doctor_account` with no wait) | the id **and** `typedCode` | `_meta['skillrx/typedCode']`, typed by the admin into the card. Missing → `MCP_TYPED_CODE_NEEDED`. |

A change may give the card its own line under the title (`PreparedChange.tierLabel`) in place of the tier's usual
one, which speaks of learners and notes: the account tools do. What the model is told about a live change says only
that the admin confirms it on the card.

A wrong key or code cancels the preview for good (`MCP_CARD_KEY_WRONG` / `MCP_TYPED_CODE_WRONG`), so neither can be
guessed by trying; a missing one is refused without cancelling. Key and code are stored only as
`SHA-256(token:card:key)` / `SHA-256(token:code)`.

**Card.** One widget, `ui://skillrx-admin/card-v1.html` (`text/html;profile=mcp-app`), inline CSS from
`@skillrx/tokens`, no network, rendered with `textContent`. It speaks MCP Apps `postMessage` and falls back to
`window.openai` in ChatGPT.

## How the owner connects and works

1. Set `ADMIN_MCP_ENABLED=true`, `PUBLIC_API_URL`, `LEARNER_WEB_URL` (and the learner web origin in `CORS_ORIGINS`).
   Writes stay off until `ADMIN_MCP_WRITES_ENABLED=true`.
2. Claude: Settings → Connectors → Add custom connector → `<PUBLIC_API_URL>/mcp`. ChatGPT: Settings → Connectors
   (developer mode) → same URL. The app opens `/connect-ai` on the learner web; sign in with the WhatsApp code; the
   card shows the app, what it may do and the exact callback URL; Allow. `/connect-ai` also lists connections with
   Disconnect.
3. **Importing a note pack** (`content/medicine/*.json`): attach or paste `content/medicine/book.json` and say
   "create this book and its chapters" (`upsert_book`, `upsert_chapter` → confirm; a book that has a contents
   file, `<book>.contents.json`, gets its chapters from that file instead: attach `<book>.contents.json` and say "import this book's contents"
   (`import_book_contents`; you confirm on the card; only the reviewed file the build records is accepted). Then for each topic file:
   "validate this topic" (`validate_topic`, fix any issues), "import it as a draft" (`import_topic_draft` → confirm).
   Learners see nothing yet.
4. **Sign-off.** "Show me the draft of <slug>" (`get_topic_draft`: blocks, questions, cards and the content hash).
   Read it. "Publish it" (`publish_topic`): the card names you as reviewer and the hash you are signing; confirm.
   The topic is live with the trust line "Reviewed by <your public name>". Set that name once with
   `set_doctor_credentials`.
5. "Show the audit" (`list_audit`) lists every change with who and when; ops also keeps its own call log.

## Housekeeping

No timer and no cron: dead rows are deleted opportunistically, at most every 10 minutes per process, on the open
write paths (`register` and `authorize` sweep OAuth state; a write preview sweeps confirmations), never in the
caller's way (a failed sweep logs `MCP_SWEEP_FAILED`). Deleted: consent requests created more than a day ago,
confirmations a day past expiry, clients with no grant a day after registering (their requests go with them), and
retired refresh hashes older than 30 days (a refresh token's life). Grants stay (revoked or expired ones are hidden
from the connections list); the call log is append-only.

## The consent page must not be framed

`/connect-ai` is served by the learner web's static server (`apps/learner/serve.mjs`). That server **must** send
`Content-Security-Policy: frame-ancestors 'none'` and `X-Frame-Options: DENY` on every response, so no other site can
frame the page and trick a signed-in admin into pressing Allow (clickjacking). The API cannot set these for a page it
does not serve.

## Ports

`DatabaseProbe` (`repository/database-probe.ts`), implemented by `DrizzleDatabaseProbe`. `McpOAuthStore` and
`McpChangeStore` (`repository/mcp-store.ts`), implemented by Drizzle repositories. `McpEndpoint`
(`service/mcp-endpoint.ts`), implemented by `SdkMcpEndpoint` in `adapters/mcp` (the only place the MCP SDK appears).

## Invariants

- **Account deletion.** `OpsEraser` (`platform/erasure.ts`) deletes what the connector holds for a doctor who once
  connected it: their confirmations, grants (the database deletes a grant's retired refresh tokens with it) and
  sign-in requests; and any admin's confirmation whose steps or result name the doctor (a `set_doctor_credentials`,
  `delete_doctor_account`, `keep_doctor_account`, `grant_plan` or `revoke_grant` preview holds their name and id, and the sweep below runs only
  when an admin previews something). A confirmation that is running at that moment (claimed, not finished) is
  emptied, not deleted: its steps lose their paths and bodies and its headline the name. With no wait, the confirm
  of `delete_doctor_account` is itself the one that started the erasure; emptied, it records its outcome, and the
  same confirm sent again answers "already applied" and not "not found" (PR 74 review, L2). The sweep removes it a
  day after its expiry. `mcp_tool_calls` is kept as the record of what an admin did; its `grant_id` is cleared by the
  database (`identity.md`, "Account deletion").

- Every response carries `x-trace-id`; a caller's id is kept only if it matches `[A-Za-z0-9-]{8,64}`.
- Every failure is an `ApiError` with a typed `code` and the same trace id, and is logged as one JSON line with both.
- A client that gets a response which breaks its contract (`BAD_RESPONSE` in `packages/api-client`) says which
  route and which fields: one warning, `BAD_RESPONSE` and a JSON report (method, the route's declared path, status,
  trace id, `json`, and up to ten `{ path, message }`). A path is the contract's own field names, with list
  positions as `[]` and any key the server sent (a record's key) as `{}`; a message is zod's code and what the
  contract wanted (`rows.[].id` / `invalid_type: expected string`, `at` / `invalid_format: datetime`); a fault
  inside a union is named by the member that came closest. The same list is on the thrown `ApiCallError.issues`.
  No value, no key the server chose and none of zod's own messages is copied, because a response can hold a
  doctor's own words. An error that is not ours is reported the same way: a page from the host in front of the API
  (`json: false`), or an error code this build does not know (`error.code` / `invalid_value`). A host can take the
  report itself with the client's `onBadResponse` option; if that throws, the warning is written and the caller
  still gets `BAD_RESPONSE`. The learner app does not send these anywhere yet: a release build on a phone keeps
  them on the device (R1-75).
- Admin audit: until ops has its platform audit log, each context records its own admin writes in its own schema and
  serves them on its own admin route (`content.audit`, `GET /v1/admin/content/audit`; billing's plan grants in
  `billing.grant_audit`, R1-185, not served on a route yet). Ops will gather them through
  those services, never by reading their tables.
- Connector: a write happens only through `confirm_change` with an unexpired, unused token issued to the same
  doctor on the same grant; a change learners will see or cannot get back also needs a secret only the card holds;
  the role is re-read on every MCP call and every in-process route call, and a doctor found not to be an admin loses
  every grant; a reused refresh token or authorization code revokes its grant; codes and tokens are never stored in
  the clear; every tool call is logged with its trace id.
- Identity has no "sign out of all sessions" today (sign-out ends one refresh family), so there is no hook to revoke
  connector grants from; when one is added, it should call ops to revoke the doctor's grants.
