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
4. **Corrections stay visible**, with the date and the words that changed (ADR-0043). The signing doctor's own line on what
   was wrong stays in the app: it is free text and may name someone.
5. **An answer is held in the API's memory for a minute** (`platform/hold.ts`), so anonymous visitors cost one read, and
   may sit in a shared cache for five.
6. **The home page no longer takes a visitor's own question** (R1-307). The approved page shows Rx answering on one line of
   one note, from a stored answer an admin reviewed, so the site spends no model call and sets no demo cookie. ADR-0021's
   route stays in the API, live but called by nobody; a later page may use it under the same caps.
7. **The pen is shown only when doctors have it.** The section that shows writing on a note is behind `SKILLRX_PEN=on` on the
   website, set once the pen is on for doctors (ADR-0020 §3: the site claims only what is live).

## Consequences

- Notes themselves stay behind sign-in and the daily meter.
- The list shows a competitor what we cover. Accepted: a doctor deciding needs it more.
- **A withdrawn update must leave the site.** Next's cached reads keep a stale answer when the new one is a 404, so the
  site reads updates without that cache and holds them itself for five minutes, dropping one the API no longer has, and
  never serves its last good copy of an update (R1-307). It is then off the site within six minutes.
