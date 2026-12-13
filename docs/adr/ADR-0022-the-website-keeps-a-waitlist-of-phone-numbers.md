# ADR-0022 — The website keeps a "Tell me when it opens" list of phone numbers

- **Status:** Proposed. The route is built switched off (`WAITLIST_ENABLED=false`); it is switched on only after Benson
  answers this ADR and the privacy policy says what the list keeps.
- **Date:** 2026-12-14
- **Deciders:** Benson (product), claude (website stream, with the server stream's agreement)
- **Amends:** ADR-0020 §2 once more, as ADR-0021 did: the website's one secret (`WEBSITE_API_KEY`) also carries this
  route. Nothing else about the site changes: it still keeps no database.
- **Related:** ADR-0021 (the website demo: the same key, the same address rule, the same per-day counts), the website
  plan v2 (the "not open yet" state), content review H4 of the launch pages (the board's "Tell me when it opens" needs
  a build item, a consent line and a template before it can be shown).

## Context

Only Medicine has live notes. On the home page's plan card a visitor who picks another specialty sees "not open yet";
the approved board had a "Tell me when it opens" button, which was taken off the build because nothing could keep a
number or send the message (review H4). A number typed by a visitor with no account is personal data the product has
not kept before: it is not a doctor's row, it arrives from anyone on the internet, and the one message it asks for is a
WhatsApp message that needs an approved template.

## Decision

1. **Two routes, for the website's server only.** `POST /v1/public/waitlist` (`{phone, specialtyId, consent: true, ip}`)
   and `POST /v1/public/waitlist/leave` (`{phone, ip}`), behind the website's key (`WebsiteKeyGuard`, now in
   `platform/` and shared with the demo). Every answer is the same whether the number was new, already listed or (to
   leave) never listed, so the routes never say whose number is on a list. The engagement context owns them.
2. **What is kept, and nothing more.** One row per number and specialty in `engagement.waitlist`: a keyed hash of the
   number (to find it again: joining twice keeps one row, leaving removes all), the number itself encrypted
   (AES-256-GCM, a fresh nonce each time), the specialty, when it was listed, and when its message went. No name, no
   address, no cookie, no visitor id. The secret for both is `WAITLIST_KEY` (32 random bytes), separate from every
   other secret; it lives behind a small port (`PhoneSealer`) so the cipher can change without touching the context.
   The key is fixed: changing it loses every number already listed.
3. **Only Indian mobiles, only with the visitor's own tick.** `+91` and ten digits from 6 to 9; `consent` must be the
   literal `true`, which the site sends only when the visitor ticked the line saying SkillRx will send one WhatsApp
   message when the specialty opens. The specialty must be one the catalogue offers.
4. **A flood is held by counts in the database, as for the demo.** Per India day: 10 requests per network address
   (IPv4, or an IPv6 /48; `platform/ip-key.ts`), and `WAITLIST_PER_DAY` (1,000) in all, joins and leaves together.
   The address is counted under a keyed hash whose key is the day's own, and a day's counts are deleted when it ends.
   Without the address the site's trusted proxy hop wrote, nothing is kept (RATE_LIMITED).
5. **Kept only as long as needed.** A number is deleted a week after its message went, and about 18 months (548 days)
   after it was listed whether or not its specialty opened. An hourly clock deletes them (`WAITLIST_PURGE_ENABLED`).
   A visitor can take their number off at any time from the site.
6. **The message is a later item.** When a specialty opens, each listed number gets one WhatsApp message through
   messaging's port, with a template Benson has approved; then `notified_at` is set. That send is not built here: no
   template exists yet, and the route stays off until it does or Benson decides the list may fill first.

## Open for Benson

- May the website collect numbers before the opening message's template is approved (the list fills, nothing is sent
  until it is)? Recommended: yes, once the privacy policy covers it.
- Is one message, then deletion, the right promise? (Recommended: yes; the number is never used for anything else.)
- Should the number be confirmed by a WhatsApp code first, so nobody can list someone else's? Recommended: not for
  one message: the code costs a Twilio Verify charge per visitor, and a wrongly listed number gets one message it can
  ignore. Revisit if abuse shows.

## Consequences

- The privacy policy must name the list (what is kept, why, for how long, how to leave) before the route is on.
- The website's form needs its own board (phone field, consent line, done state, leave link) and Benson's approval
  before it is built (CLAUDE.md rule 10). Until then the site keeps "Plan Medicine instead".
- Numbers are not doctors: account deletion does not touch the list; leaving does.
