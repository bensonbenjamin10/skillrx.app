# The new public website: where it stands (26 Dec 2026)

- **What:** skillrx.app rebuilt on paper and ink, the note first: a new home page, every live note by name (`/notes`) and
  every signed-off daily update in full (`/updates`). LEDGER R1-306 (server) and R1-307 (site), ADR-0047.
- **Design:** https://claude.ai/artifact/1A3xCngPTkUSVTn2cbuMHk, approved by Benson 26 Dec 2026, 1:01 am IST ("Build it as
  shown"). Private: Benson must set its sharing before anyone else can open it. Its source, pictures and the pen film are in
  the shared files folder, `skillrx/design/website-2026-12-26-paper/`; the longer note is `skillrx/notes/website-redesign.md`.
- **The pen section is built but hidden** until the pen is on for doctors (R1-171, Benson's test on a tablet).

## Order of work

1. R1-306: the API's public routes. Merged on its own; the live site does not read them yet.
2. R1-307: the site, swapped in one pull request, so the live site is never half old and half new.
3. Benson: test the pen, then switch the pen section on; decide launch prices.
