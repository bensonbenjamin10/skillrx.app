# ADR-0021 — The website's Ask Rx demo spends model calls for visitors, under a daily cap

- **Status:** Accepted (Benson, 13 Dec 2026, 22:22 IST, on a decision card: "Allow, up to 500 answers a day" to "Allow
  website visitors to ask Rx their own questions, which costs money per answer?"; Decision Log D-66).
- **Changed by:** ADR-0049: when Gemini gives no reply, one question may cost a second call, to Claude, at about 4 US cents (an estimate)
- **Not called by the site since 26 Dec 2026** ([ADR-0047](ADR-0047-notes-by-name-and-updates-are-public.md) §6): the new home page shows one
  stored, reviewed answer, and nobody can type a question there. The route and its caps stay as they are, unused.
- **Date:** 2026-12-13
- **Deciders:** Benson (product), claude (server stream)
- **Amends:** ADR-0020 §2, its "no credential" clause only: the website holds one secret, for this route alone.
- **Related:** ADR-0014 §6 (what Rx may answer from), ADR-0015 (model calls for an admin), D-45 (a doctor's 30 a day)

## Context

The approved home page (D-60) shows Rx answering on one real paragraph of one real note, and lets a visitor ask a
question of their own. That visitor has no account. Until now every model call was spent for a signed-in doctor,
counted against that doctor's day (30 answers, D-45), or for an admin (ADR-0015, which says the next new way of
spending model calls is asked of Benson again). And ADR-0020 §2 says the website holds no credential and only reads
cached GETs. A typed question is neither: it is a POST that costs money each time, from anyone on the internet.

The plan and its separate review are `public-site-endpoints-plan-v2.md` and `public-site-endpoints-plan-v1-review.md`
(project files, design/reviews).

## Decision

1. **One public route spends model calls: `POST /v1/public/ask-demo`.** It answers a typed question about one fixed
   selection of one fixed note (`ASK_DEMO` in `packages/contracts`: Fever of unknown origin, the Still's paragraph,
   resident depth). The visitor chooses nothing but the words of the question: no topic, no block, no earlier turns.
   The site shows that paragraph from its own stored copy, so while the live note's line does not read as `ASK_DEMO`
   says, the route answers nothing (503) and counts nothing. The note is read once a minute, so for up to a minute
   after a republish the reading already held still answers.
2. **The day's total is the cost ceiling, and it counts calls made.** `ASK_DEMO_PER_DAY` (500, Benson's choice; an
   env value, so it can be raised without a release) is the most model calls the demo makes in an India day. It is
   counted before the call and never given back, whatever the call's outcome: a timeout and a refused answer are
   billed too. Past it the route answers `DEMO_LIMIT` and the site shows its stored example.
3. **Fairness under the ceiling:** 3 answers a day for a visitor (the site's cookie id) and 30 a day for a network
   address (an IPv4 address, or an IPv6 /48). A model failure gives back the visitor's count only. No address, no
   call. At most 3 demo calls are in flight in one instance, so the demo cannot use up the model quota doctors' own
   questions need, and an address is let through to the counts at most 6 times a minute.
4. **One model call a question, and one note read.** The demo reads the open note only: no search of other notes and
   no embedding call. The answer is made, checked for grounding and shaped exactly as a doctor's is.
5. **Nothing a visitor types is kept.** No question, answer, address or visitor id is stored or logged. The counts
   are kept under keyed hashes whose key changes every day (derived from `JWT_SECRET`, the label `ask-demo` and the
   day), so one day's rows cannot be linked to the next, and a day's rows are deleted once that day is over (each hour a
   clock deletes the rows of days gone by; the privacy text promises 2 days at the most). Under the DPDP Act
   such a hash is still personal data: the privacy text names it, the cookie and the AI service.
6. **The website holds one secret, for this route alone** (this amends ADR-0020 §2). `WEBSITE_API_KEY` (32
   characters or more; two accepted at once so it can be changed without an outage) is read only on the site's
   server and sent as `x-website-key`. It exists because the visitor id and the address are the site's word. If it
   leaks, the worst case is the day's ceiling. With the key unset on the API the route is off (`503`).
7. **The site answers its own suggestions.** The first question and the suggested ones are stored on the site with
   answers reviewed by an admin (`try_ask_rx`), cost nothing and are not counted. Only a typed question reaches the
   route.
8. **A new public way of spending model calls is asked of Benson again**, as ADR-0015 says of admin tools.

## Release conditions

The key is set on an environment (which switches the route on) only when: this ADR's review is done; the privacy
text covers the demo; the site sends the address its trusted proxy hop wrote, checked by a probe after deploy; the
site's cookie lives 2 days at the most and its key goes only on this route's calls; and real questions on that
environment fit the reply's limit (the `AI_CALL` lines of purpose `ask.demo` show no `AI_BAD_OUTPUT` from a cut-off
reply).

Staging was switched on 14 Dec 2026 (website thread, at Benson's direction to settle blocked items itself). The
address condition was checked this way: Railway's http logs for the `website` service showed real visitor addresses
as `srcIp` on requests to skillrx.app (no Cloudflare or other proxy in front), so Railway's edge writes the visitor's
address into `x-real-ip`, the site's default `SKILLRX_CLIENT_IP_HEADER`. Production sits behind a different edge:
repeat the check there before setting its key. The reply-limit condition is read from the first real questions'
`AI_CALL` lines (server thread).

## Consequences

- The most the demo can cost in a day is `ASK_DEMO_PER_DAY` calls of one note's length: at Google's listed price for
  `gemini-3.8-flash` from 1 Jan 2027 (USD 1.50 per million tokens in, 7.50 out), about 1.5 US cents an answer, so
  about USD 7.50 a day at 500. An estimate, not a bill: check the vendor's console after launch. The ceiling counts
  calls, not tokens, so the demo's reply has a limit of its own (1,024 output tokens, thinking included, against a
  doctor's 4,096): with the note's length that keeps the worst call near the estimate. A reply cut short by the
  limit is a failed call. Whether real answers fit is checked on staging before the key is set (a release
  condition below); raising the limit raises the worst day's cost and is Benson's to allow.
- On a busy day late visitors see the stored example. The log says when 80% of the day is used and when it is all
  used (`ASK_DEMO_LIMIT`).
- A visitor who clears the cookie gets 3 more, inside the address's 30 and the day's 500.
- The table `learning.rx_demo_counts` is the only state. It holds no doctor, so account deletion does not touch it.
