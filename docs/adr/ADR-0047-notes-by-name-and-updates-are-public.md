# ADR-0047 — Every note's name and every daily update can be read without signing in

- **Status:** Accepted (Benson, 26 Dec 2026, 1:01 am IST: "Build it as shown", on the card that said "All note titles and
  full daily updates become readable without signing in")
- **Date:** 2026-12-26
- **Deciders:** Benson (product owner); claude (architecture)
- **Related:** ADR-0020 (the website), ADR-0038 (daily updates), LEDGER R1-306 and R1-307, drawing
  https://claude.ai/artifact/1A3xCngPTkUSVTn2cbuMHk (private until Benson sets its sharing)

## Context

A doctor who meets SkillRx on the web wants to know one thing first: is my topic in it? The site showed one sample note.
Daily updates, which are free and never metered, could be read only after signing up, so nobody could send one to a
colleague.

## Decision

1. **`GET /v1/public/notes`** lists every live note by subject and part: its title, its minutes at a resident's depth and
   the other names it is found by. Never its text, and never the book, chapter or page it was written from.
2. **`GET /v1/public/updates` and `/v1/public/updates/:slug`** answer signed-off, live updates whole, for all subjects,
   newest first. A draft, a withdrawn update and an unknown name are the same 404.
3. **Nothing about a doctor leaves.** No saves, no questions, not what a doctor opened, and not the name of the doctor who
   checked an update: the site names no doctor (ADR-0020 §3). It says that a doctor checked it, and when.
4. **Corrections stay visible**, with the words that changed, as in the app (ADR-0043).
5. Both may sit in a shared cache for five minutes, so a withdrawn update can be read there that much longer.

## Consequences

- Notes themselves stay behind sign-in and the daily meter.
- The list shows a competitor what we cover. Accepted: a doctor deciding needs it more.
- An update withdrawn as unsafe is off the site within ten minutes (the API's five and the site's own five).
