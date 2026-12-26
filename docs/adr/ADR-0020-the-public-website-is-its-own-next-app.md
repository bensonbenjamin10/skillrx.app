# ADR-0020 — The public website is its own server-rendered app, at skillrx.app

- **Status:** Accepted (Benson, 13 Dec 2026: the website plan v2, "liked the plan", 18:01 IST; domain option A, the site
  at skillrx.app and the app at app.skillrx.app; the home page boards and the identity, "approved as per your
  suggestions", 21:19 IST)
- **Amended in part:** §2's "no credential" by [ADR-0021](ADR-0021-the-website-demo-spends-model-calls-under-a-daily-cap.md),
  13 Dec 2026: the site's server holds one secret, sent only to the Ask Rx demo route.
- **Amended in part:** §3's live demo and the home page by [ADR-0047](ADR-0047-notes-by-name-and-updates-are-public.md) §6, 26 Dec 2026.
- **Date:** 2026-12-13
- **Deciders:** Benson (product owner); claude (architecture)
- **Related:** [`docs/website/website-plan-v2.md`](../website/website-plan-v2.md) §7 and §8 (checked in 14 Dec 2026); canvas "SkillRx website mockup"
  (version 1797173737-18ad); canon 01 (shape), 05 (design gate); ADR-0001 §8 (ports)

## Context

SkillRx needs a public face that a search engine can read and a doctor can open from a link: what it is, what it costs,
a plan they can see before signing in, and Rx answering a real note. The learner app is an Expo bundle for the web,
built for signed-in work: one bundle, client-rendered, so its pages say nothing to a crawler and its first paint waits
for the bundle. Stores also forbid the native app from linking to web prices.

## Decision

1. **A fourth app, `apps/website`: Next.js, rendered on the server.** It is not a set of screens inside the learner
   app, and the learner app does not change for it. Pages compose sections; each section is one component (the size
   and one-component budgets apply to it as to the console).
2. **No credential, no database, one seam.** The site reads only the API's public routes (`/v1/public/*`), only on its
   own server, only through `@skillrx/api-client`, only cached when it is a GET, behind one port (`PublicSource`, `apps/website/src/data`) so a page
   never calls `fetch` itself and a test hands it a fake. A public read may be cached for five minutes. A read that
   fails renders that section's own fallback, never an error page. One part of a page changes in the browser, the
   plan card (R1-110, 13 Dec 2026): it calls only the site's own `/plan-preview/...` route, through one client
   adapter (`src/data/preview-client.ts`); that route checks the choice against the preview's own options and reads
   the API through the same port. The browser never calls the API.
3. **The site claims only what is live.** Prices and plan benefits come from `GET /v1/public/plans`; a button that
   cannot work (checkout closed) is not shown. Until the public plan preview and the capped Ask Rx demo routes exist,
   the hero shows a stored real plan titled "Example plan" (the planner's output for one doctor on 13 Dec 2026) and
   the demo shows the stored real answer; a test checks the sample note word for word against the published note. The live demo (R1-112, ADR-0021) is on only where the site has `WEBSITE_API_KEY`: the browser posts a question to the site's own `/ask-demo` route; the site's server adds the key on a client of its own (never on the cached reads), the visitor's address from the trusted proxy header (`SKILLRX_CLIENT_IP_HEADER`, Railway's `x-real-ip` by default) and its own random visitor cookie (`skillrx_demo`, made at the first question, path `/ask-demo`, 2 days); the question is never logged.
   A section that reads the API waits at most 2.5 s, then shows the last good answer or its fallback. No doctor's name, photo or faculty branding appears anywhere
   (Benson, 13 Dec 2026).
4. **Domains (option A).** The site answers at `skillrx.app`; the learner app moves to `app.skillrx.app`. The move is
   settings, not a rebuild: the site's `SKILLRX_APP_URL`, the API's `CORS_ORIGINS` and `LEARNER_WEB_URL` (also the
   `/connect-ai` link), redirects for the app's old paths (the legal pages keep their fixed addresses), `noindex` on
   the app, and the app deployed first so no link breaks. Until the move the site runs on staging only and links into
   the app at `skillrx.app`.
5. **Only production is indexed.** `SKILLRX_SITE_INDEXABLE=true` is set on production alone; every other deploy sends
   `noindex` (in the page and as an `X-Robots-Tag` header) and a `robots.txt` that disallows all. Once indexable, the
   site is built to be found by search and AI answer engines (Benson, 13 Dec 2026; R1-111): a sitemap, a canonical
   link and a description on each page, schema.org JSON-LD (the organisation, the site, and each page's questions word
   for word; no prices while they are placeholders, no person), `/llms.txt` written only from live claims and the
   server's numbers, and a `robots.txt` that names the search and AI crawlers it lets in. `SKILLRX_SITE_URL` is the
   site's own origin for these (default `https://skillrx.app`). Ad and analytics tags are not part of this: they wait
   for their own plan, consent and privacy text.
6. **Tokens and identity.** The site's colours and breakpoints live in `@skillrx/tokens` (`site.ts`) and reach CSS as
   variables; shadows too; a stylesheet holds no raw colour and no media query width but the boards' breakpoints (a test
   checks both). The Rx
   mark is the approved circle (option 1, letters at 0.42 of the diameter); the wordmark is B, the circle leading
   "SkillRx", and "Rx" inside the name is teal (mint on ink) in running text.

## Consequences

- CI builds the site (`next build`) like the console, and its UX pass runs at 390, 834, 1194 and 1440 wide.
- The server thread owns the public routes; the site adds a method to `PublicSource` when one lands on main.
- Pages not yet designed (Plans, Contact, the legal template, 404, the phone menu) are not linked until built.
- W1b (How it works, How notes are made, the explainer film and the try-it block; website plan v2, "W1b, the full
  story" and "The explainer film") is deferred to after launch and parked, not scrapped (Decision Log D-73; LEDGER R1-115).

## Alternatives considered

- **Website pages inside the learner app (Expo web).** One deploy, but client-rendered pages a crawler reads poorly,
  the whole app bundle on a marketing page, and store rules against price links in the same codebase's screens.
- **A static export.** Cheapest to serve, but prices and the plan preview would be stale until a rebuild; server
  rendering with a five-minute cache keeps them current with no client fetch.
