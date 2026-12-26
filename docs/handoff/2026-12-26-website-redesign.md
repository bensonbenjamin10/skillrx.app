# The new public website: where it stands (26 Dec 2026)

- **What:** skillrx.app rebuilt on paper and ink, the note first: a new home page, every live note by name (`/notes`) and
  every signed-off daily update in full (`/updates`). LEDGER R1-306 (server) and R1-307 (site), ADR-0047.
- **Design:** https://claude.ai/artifact/1A3xCngPTkUSVTn2cbuMHk, approved by Benson 26 Dec 2026, 1:01 am IST ("Build it as
  shown"). Private: Benson must set its sharing before anyone else can open it. Its source, pictures and the pen film are in
  the shared files folder, `skillrx/design/website-2026-12-26-paper/`; the longer note is `skillrx/notes/website-redesign.md`.
- **The pen section is shown** (`SKILLRX_PEN=on`) since Benson tested the pen and switched it on, 26 Dec 2026 (R1-171).

## Done

1. R1-306, the API's public routes (PR #301).
2. R1-307, the site, swapped in one pull request, so the live site is never half old and half new.

## What a fresh session needs to know

- Pages: `/`, `/notes`, `/updates`, `/updates/<slug>`; `/plans`, `/contact`, `/get-the-app`, the legal pages and 404 wear the
  same paper and ink. Code: `apps/website/src/components/{home,notes,updates}`; colours in `packages/tokens/src/site.ts`.
- The passages, questions and decision steps quoted on the home page are copies held to the real notes by tests
  (`src/data/examples.test.ts`, `note-cases.test.ts`); the X-ray's caption and the NETG list are not, so check them by eye. A note republished with other words fails the test: change both together.
- The film's movement is the app's own, copied to `src/film/pose.ts`; a test holds the two equal.
- Walk the built site with `tools/ux/website-probe.cjs` (390, 834, 1194, 1440).
- The home page's typed "Ask Rx" demo is gone; one stored answer stands in its place (ADR-0047 §6).
- An update's pictures from the media library are for signed-in doctors: the site shows the caption and credit only.

- **The opening was made lighter on 26 Dec 2026** (Benson asked if it was too texty): shorter lead and foot, and shorter
  passages in three of the four notes. To bring the old one back, revert the pull request "Website opening: fewer words".

## Next, all Benson's

1. A new store build: writing with the pen reaches a tablet only with an app built after 26 Dec 2026.
2. Decide launch prices: the site shows whatever `/v1/public/plans` says.
3. www.skillrx.app shows a certificate error; skillrx.app itself is fine.
4. The privacy text still describes the typed demo and its cookie (true of the API route, unused by the site): settle it when
   the lawyer reads it.
