# ADR-0004 — Phase 1 admin runs through an MCP connector that reuses the admin routes

- **Status:** Accepted (Benson chose "100% MCP-managed admin" for phase 1; claude, product seat, 2026-12-11)
- **Date:** 2026-12-11
- **Deciders:** Benson (product owner); claude (architecture)
- **Prior art:** Medico ADR-0092, *The admin connector for Claude and ChatGPT reuses the console's routes*

## Context

Phase 1 has no admin console UI. The owner wants to run every admin job (books, chapters, importing a topic's note,
the doctor's sign-off that publishes it, withdrawals) from Claude or ChatGPT. R1-02 built complete admin routes under
`/v1/admin/*`, guarded by `AdminGuard` and audited in their own context, for exactly this caller.

Two risks shape the design, as at Medico. **Collateral damage**: a second write path beside the admin routes would
re-derive every guard, check and audit row and drift from them. **A model acting for a person**: a model can call any
tool it is shown, so nothing should change on its word alone, and the step learners cannot get back (a withdrawal)
must need something the model never sees.

## Decision

1. **The connector lives in `services/core`, in the `ops` context**, behind two switches that default off:
   `ADMIN_MCP_ENABLED` (every connector route is `NOT_FOUND` when off) and `ADMIN_MCP_WRITES_ENABLED` (write tools are
   neither listed nor callable when off). It owns five `ops.mcp_*` tables and nothing in any other context.
2. **Tools act through the existing /v1 routes, in process.** Each MCP request mints a 15-minute access JWT for the
   connected admin (`TokenService.signAccess`) and calls the route with `fastify.inject`, carrying the MCP request's
   trace id. No tool touches another context's tables or services, so every guard, validation, row lock and
   `content.audit` row is the route's own. Paths must match `^/v1/[A-Za-z0-9/_-]+$`; slugs are checked before they
   are put in a path.
3. **The protocol is the official MCP SDK, in an adapter.** `@modelcontextprotocol/sdk` (stateless Streamable HTTP,
   JSON responses) is allowed only under `services/core/src/adapters/mcp` (added to the vendor list in
   `tools/src/rules.ts`). `ops` defines the `McpEndpoint` port and decides every tool, resource and answer; the
   adapter only speaks the protocol. `POST /mcp` serves it; `GET` and `DELETE /mcp` are 405 (no server stream, no
   session), as the transport allows.
4. **Sign-in is OAuth 2.1** with PKCE S256 only, dynamic client registration (RFC 7591), RFC 8414 and RFC 9728
   metadata, and `iss` on the redirect (RFC 9207) when `PUBLIC_API_URL` fixes the issuer. Redirects must be one of
   the exact callbacks of Claude (`https://claude.ai|claude.com/api/mcp/auth_callback`) or ChatGPT
   (`https://chatgpt.com/connector_platform_oauth_redirect`, `https://chatgpt.com/connector/oauth/{id}`); `http://localhost`
   only when `APP_ENV=local`. A `resource` (RFC 8707), when sent, must be `<PUBLIC_API_URL>/mcp`. A consent request
   lasts 5 minutes and a client may hold at most 5 unanswered. Codes last 5 minutes; a code presented a second time is
   refused and revokes the grant it minted. Access tokens last 1 hour, refresh tokens 30 days and rotate, bound to
   their client; rotated-out refresh hashes are kept, and presenting one again revokes the whole grant (reuse
   detection). Every secret is opaque and stored only as its SHA-256.
5. **There is no console, so consent is a page in the learner web app**: `/connect-ai`. The admin signs in with the
   usual WhatsApp code (and comes back to the page), sees which app is asking (named from its callback; the name the
   app registered is shown as "it calls itself … (unverified)"), when the request started ("N seconds ago") and from
   which browser (a user-agent summary and a masked IP, with a warning when that is not the browser reading the card),
   what it will be able to do and the full callback URL, and allows or denies. An expired request is refused in words. The page calls `GET /v1/ops/mcp/requests/:id`
   and `POST /v1/ops/mcp/authorize`, both behind `AdminGuard`; a doctor who is not an admin sees "This account isn't
   an admin". Opened without a request, the page lists the admin's connections with Disconnect.
6. **The role is re-read on every MCP call** (`RolesService`, AdminGuard semantics): taking a phone off
   `ADMIN_PHONES` stops the connection on its next call, and that call revokes every grant the doctor holds, so
   restoring the role needs a fresh consent. (Identity has no "sign out of all sessions" today; when it gains one, it
   should revoke the doctor's connector grants too.)
7. **Every write is previewed, then confirmed.** A write tool reads what it needs, fixes the exact route calls, and
   returns a preview card; nothing changes until `confirm_change` claims the single-use confirmation (10 minutes,
   stored hashed, only for the admin and the connection that saw the preview). What a confirm needs depends on the
   tier:
   - *draft* (nobody sees it yet): the confirmation id. The model may confirm after the admin's "yes" in chat.
   - *learners will see this* (`publish_topic`: the card names the reviewer exactly as the trust line will and shows
     the content hash): also a second secret that reaches the card only in the result's `_meta` (which hosts keep out
     of the model's context): a card key, which the card's Publish button sends with no typing, or, where the card
     cannot call back, the 4-digit code the card shows, typed by the admin. The model's confirm alone is refused.
   - *cannot be undone* (`withdraw_topic`): the 4-digit code from the card, always typed.

   A wrong key or code cancels the preview, so neither can be guessed; a missing one is refused without cancelling,
   so a model that jumps ahead does not spoil the admin's card.
8. **A call log** (`ops.mcp_tool_calls`) records every read, preview and commit: admin, connection, tool, tier,
   phase, outcome, a hash of the arguments (never the arguments: a note body has no place in a log), error code,
   duration and trace id. The change itself is audited where it lands.
9. **Cards are one MCP Apps resource**, `ui://skillrx-admin/card-v1.html` (`text/html;profile=mcp-app`), drawn in
   SkillRx tokens with the `window.openai` bridge as ChatGPT's fallback. It loads nothing from the network and draws
   data with `textContent` only. Every result also carries its rows as text for the model, because hosts keep
   `structuredContent` for the card.

## Consequences

- A change to an admin route's guard or audit is inherited by the connector for free; a route that does not exist
  cannot be called. New tools are compositions of existing routes, not new write paths.
- For draft changes the model sees the confirmation id, so a model could confirm one without the admin's yes. This
  is bounded by the tool annotations (`confirm_change` is `destructiveHint`), the server instructions, host approval
  prompts and the call log, and a draft reaches no learner. A publish and a withdrawal rely on none of these: they
  need a secret only the card holds (security review round 1, M1).
- Housekeeping runs in process, opportunistically: on `register`/`authorize` (OAuth state) and on a preview
  (confirmations), at most every 10 minutes per process. It deletes requests and confirmations a day past their life,
  clients with no grant a day after registering, and retired refresh hashes past 30 days. No timer, no cron.
- The consent page lives on the learner web, so the learner web must refuse framing: its static server sends
  `Content-Security-Policy: frame-ancestors 'none'` and `X-Frame-Options: DENY` (clickjacking the Allow button).
- Rate limits are per process (30 a minute per IP on the open OAuth endpoints, 120 MCP calls a minute per
  connection). Core runs one replica today; a shared limiter replaces this when it scales out.
- The design gate (CLAUDE.md §3 rule 10): `/connect-ai` is an admin scaffolding page with no approved board. It
  reuses the sign-in frame's approved look (card on tablet, dark side panel on web); a board should follow.
- `GET /v1/me` gains `publicName`, so the publish preview shows the trust line's name from identity's own rule.

## Alternatives considered

- **A console UI first:** rejected by the owner for phase 1.
- **Tools calling services directly:** rejected; it would bypass guards and audit and couple ops to every context.
- **Hand-written JSON-RPC (as Medico did):** workable, but the official SDK installs cleanly and keeps protocol
  negotiation and framing current; it sits behind a port, so it can be swapped.
- **Consent on the API itself (server-rendered page):** rejected; the admin should sign in the way they already do,
  and the API would then need its own session.
