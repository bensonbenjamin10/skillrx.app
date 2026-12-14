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

1. **Two routes, for the website's server only.** `POST /v1/public/waitlist` (`{phone, specialtyId, consent: true,
   consentVersion, ip}`)
   and `POST /v1/public/waitlist/leave` (`{phone, ip}`), behind the website's key (`WebsiteKeyGuard`, now in
   `platform/` and shared with the demo). Every answer is the same whether the number was new, already listed or (to
   leave) never listed, so the routes never say whose number is on a list. The engagement context owns them.
2. **What is kept, and nothing more.** One row per number and specialty in `engagement.waitlist`: a keyed hash of the
   number (to find it again: joining twice keeps one row, leaving removes all), the number itself encrypted
   (AES-256-GCM, a fresh nonce each time, bound to its own hash so it cannot be moved to another row), the specialty,
   the date of the consent wording the visitor ticked (`consentVersion`, so what they agreed to can be shown later),
   when it was last asked for (joining again renews the row), and when its message went. No name, no
   address, no cookie, no visitor id. The secret for both is `WAITLIST_KEY` (32 random bytes), separate from every
   other secret; it lives behind a small port (`PhoneSealer`) so the cipher can change without touching the context.
   The key is fixed: changing it loses every number already listed.
3. **Only Indian mobiles, only with the visitor's own tick.** `+91` and ten digits from 6 to 9; `consent` must be the
   literal `true`, which the site sends only when the visitor ticked the line saying SkillRx will send one WhatsApp
   message when the specialty opens. The specialty must be one the catalogue offers (the site shows the form only for
   one with no live notes; the send, when built, skips a specialty that was already open).
4. **A flood is held by counts in the database, as for the demo.** Per India day: 10 joins per network address
   (IPv4, or an IPv6 /48; `platform/ip-key.ts`) and `WAITLIST_PER_DAY` (1,000) joins in all; leaves have their own
   share of 30 per address and no day total, so a flood of joins never stops anyone leaving. The address is counted
   under a hash keyed by the server's JWT_SECRET and the day (as the demo's), and a day's counts are deleted when it
   ends. Without the address the site's trusted proxy hop wrote, nothing is kept. Over a share: RATE_LIMITED with
   `cap` in the demo's words (`visitor` for the address, `shared` for the day). The log warns at four fifths of the
   day's joins and when they are used up (`WAITLIST_FILLING`). With the list off, a malformed body still answers
   VALIDATION_FAILED (the body is read before the switch).
5. **Kept only as long as needed.** A number is deleted a week after its message went, and about 18 months (548 days)
   after it was listed whether or not its specialty opened. An hourly clock deletes them (`WAITLIST_PURGE_ENABLED`).
   A visitor can take their number off at any time from the site.
6. **The message is a later item.** When a specialty opens, each listed number gets one WhatsApp message through
   messaging's port, with a template Benson has approved; then `notified_at` is set. That send is not built here: no
   template exists yet, and the route stays off until it does or Benson decides the list may fill first.
7. **The site's side (LEDGER R1-120).** The plan card's "not open yet" state offers "Tell me when it opens", and
   `/take-my-number-off` is its own page, both from the boards in the row "Tell me when it opens" (canvas "SkillRx
   website mockup"). The browser posts only to the site's `/waitlist` and `/waitlist/leave`; the site adds the key, the
   consent wording's date (`WAITLIST_CONSENT_VERSION` in `apps/website/src/waitlist/reply.ts`; a new wording gets a
   new date) and the trusted address, and answers the same for every number. All of it is behind the site's own
   setting `SKILLRX_WAITLIST=on` (with `WEBSITE_API_KEY`): off, the card shows only the open specialty and the page
   and routes answer 404. Both settings, the site's and the API's `WAITLIST_ENABLED`, are switched on together, only
   once the release conditions above hold, and these three as well: (i) if Benson confirms double opt-in (open
   question 3, answer b), the consent line and the "You're on the list" panel say two messages, not one (content
   review M1's wording), `WAITLIST_CONSENT_VERSION` gets the new date and the changed boards are approved again;
   (ii) the privacy paragraph that links `/take-my-number-off` is live, so the page can be found after the visit;
   (iii) after switching on, one test join and one leave from the live site succeed (a missing trusted address shows
   "That didn't go through." and logs `website.waitlist_join_failed code=NO_ADDRESS`, never a cap).

## Open for Benson

On 14 Dec 2026 Benson asked the website thread to settle these itself and bring them to him on one list for his
yes. The thread's answers, which this ADR adopts once he says yes (until then it stays Proposed and the route stays
off): **1. yes, 2. yes, 3. (b) double opt-in.**


- May the website collect numbers before the opening message's template is approved (the list fills, nothing is sent
  until it is)? Recommended: yes, once the privacy policy covers it.
- Is one message, then deletion, the right promise? (Recommended: yes; the number is never used for anything else.)
- Nothing checks that a number is the visitor's own: anyone can list a stranger's number (within the shares above,
  up to 1,000 a day). Before the opening message is built, choose one: (a) the opening message asks for nothing and
  says how to stop, accepting a few unwanted messages; (b) double opt-in: a first message asks the person to reply
  YES, and only they get the opening message; (c) a WhatsApp code on the form (a Twilio Verify charge per visitor).
  Recommended: (b), since the reminder and sign-in sender's standing with WhatsApp is at stake.

## Consequences

- The privacy policy must name the list (what is kept, why, for how long, how to leave) before the route is on.
- The website's form needs its own board (phone field, consent line, done state, leave link) and Benson's approval
  before it is built (CLAUDE.md rule 10). Until then the site keeps "Plan Medicine instead".
- Numbers are not doctors, and the list is not linked to accounts: leaving from the site removes a number. Account
  deletion also takes the doctor's phone off the list (built 14 Dec 2026: identity hands the phone to engagement
  through `PHONE_ERASERS` as the erasure begins), so a doctor who deletes everything never gets the opening message. A
  number listed again after the deletion is a new request and stays.
