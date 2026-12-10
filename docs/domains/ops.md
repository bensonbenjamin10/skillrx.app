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
| `POST /oauth/register` | Dynamic client registration. Every `redirect_uri` must be on the exact allowlist (`domain/mcp-policy.ts`): `https://claude.ai/api/mcp/auth_callback`, `https://claude.com/api/mcp/auth_callback`, `https://chatgpt.com/connector_platform_oauth_redirect`, `https://chatgpt.com/connector/oauth/{id}`; `http://localhost`/`127.0.0.1` only outside production. |
| `GET /oauth/authorize` | Checks client, redirect, `S256` challenge, stores a 10-minute request, 302 to `<LEARNER_WEB_URL>/connect-ai?request=<id>`. |
| `POST /oauth/token` | `authorization_code` (+ `code_verifier`; a code works once, consumed before any check) or `refresh_token` (rotates; bound to the client that got it). Form or JSON. |
| `POST /oauth/revoke` | Revokes the grant a token belongs to. Always 200. |
| `POST /mcp` | Streamable HTTP, stateless, JSON responses. Bearer access token → grant → the doctor's role re-read every call (not admin → 401 with `WWW-Authenticate: Bearer resource_metadata=…`). 120 calls/min/grant. `GET`/`DELETE /mcp` → 405 (no server stream, no sessions). |
| `GET /v1/ops/mcp/requests/:id` | Admin. The consent card: app (from the redirect host), client name, full callback URL, abilities, `writesEnabled`. Ended or expired → 404. |
| `POST /v1/ops/mcp/authorize` | Admin. `{requestId, decision}` → `{redirectTo}` with `code`, `state` and `iss` (or `error=access_denied`). A request is decided once. |
| `GET /v1/ops/mcp/connections` | Admin. The caller's live grants (app, client, created, last used). |
| `POST /v1/ops/mcp/connections/:id/disconnect` | Admin. Revokes that grant; its tokens stop at once. |

OAuth endpoints are limited to 30/min per IP. Limits are per process (one Core instance today).

## Tables (`ops` schema, migration 0008)

`mcp_clients` (registered apps and their redirect URIs) · `mcp_authorizations` (consent requests; `code_hash` once
allowed) · `mcp_grants` (`access_hash`, `refresh_hash`, expiry, revoked) · `mcp_confirmations` (pending changes:
`token_hash`, the route steps, summary, `typed_code_hash` for irreversible ones, `used_at`, outcome) ·
`mcp_tool_calls` (one row per tool call: doctor, grant, client, tool, tier, phase read/preview/commit, outcome,
`args_hash`, error code, duration, trace id). Codes, tokens and confirmation tokens are stored only as SHA-256
hashes; tool arguments only as a hash. `doctor_id` has no foreign key (identity's table, another context).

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
| `upsert_book`, `upsert_chapter` | draft | `PUT` book / chapter |
| `import_topic_draft`, `replace_topic_draft`, `discard_topic_draft` | draft | draft routes (learners see nothing) |
| `set_doctor_credentials` | draft | `PUT /v1/admin/doctors/:id/credentials` |
| `publish_topic` | live | sign-off: reviewer is the connected doctor, by the draft's content hash |
| `withdraw_topic` | irreversible | withdraw; needs a 4-digit code |
| `confirm_change` | — | runs a previewed change |

With `ADMIN_MCP_WRITES_ENABLED=false` the write tools and `confirm_change` are not listed and are refused if called.

**Preview → confirm.** A write tool never writes. It returns a preview card and a confirmation token (10 minutes,
single use, stored hashed, bound to the doctor). `confirm_change` with that token runs the stored route calls, so
what runs is what was previewed, not what the model re-sends. A replayed token returns the stored outcome
(`replayed: true`) and writes nothing. `withdraw_topic` also shows a 4-digit code in the card (`_meta` only, never in
text the model reads); the owner types it back; a wrong code cancels the preview.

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
   "create this book and its chapters" (`upsert_book`, `upsert_chapter` → confirm). Then for each topic file:
   "validate this topic" (`validate_topic`, fix any issues), "import it as a draft" (`import_topic_draft` → confirm).
   Learners see nothing yet.
4. **Sign-off.** "Show me the draft of <slug>" (`get_topic_draft`: blocks, questions, cards and the content hash).
   Read it. "Publish it" (`publish_topic`): the card names you as reviewer and the hash you are signing; confirm.
   The topic is live with the trust line "Reviewed by <your public name>". Set that name once with
   `set_doctor_credentials`.
5. "Show the audit" (`list_audit`) lists every change with who and when; ops also keeps its own call log.

## Ports

`DatabaseProbe` (`repository/database-probe.ts`), implemented by `DrizzleDatabaseProbe`. `McpOAuthStore` and
`McpChangeStore` (`repository/mcp-store.ts`), implemented by Drizzle repositories. `McpEndpoint`
(`service/mcp-endpoint.ts`), implemented by `SdkMcpEndpoint` in `adapters/mcp` (the only place the MCP SDK appears).

## Invariants

- Every response carries `x-trace-id`; a caller's id is kept only if it matches `[A-Za-z0-9-]{8,64}`.
- Every failure is an `ApiError` with a typed `code` and the same trace id, and is logged as one JSON line with both.
- Admin audit: until ops has its platform audit log, each context records its own admin writes in its own schema and
  serves them on its own admin route (`content.audit`, `GET /v1/admin/content/audit`). Ops will gather them through
  those services, never by reading their tables.
- Connector: a write happens only through `confirm_change` with an unexpired, unused token issued to the same
  doctor; the role is re-read on every MCP call and every in-process route call; codes and tokens are never stored in
  the clear; every tool call is logged with its trace id.
