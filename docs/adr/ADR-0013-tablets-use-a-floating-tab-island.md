# ADR-0013 — Tablets use a floating tab island; the window's shape decides the layout

- **Status:** Accepted (Benson, 12 Dec 2026, 23:28 IST: boards TodayIsland*, ReaderPortrait*, Path*, Library*, canvas rev 10)
- **Superseded in part:** the Path tab by [ADR-0036](ADR-0036-the-week-lives-on-today-and-the-path-tab-goes.md), 24 Dec 2026.
- **Date:** 2026-12-12
- **Deciders:** Benson (product owner); claude (architecture)
- **Superseded in part:** §1's web clause (the sidebar from 1,200 wide) by [ADR-0017](ADR-0017-the-web-uses-the-island-too.md), 13 Dec 2026: the web uses the island too.
  §3 and §5 for the Library and the reader by [ADR-0035](ADR-0035-the-library-and-reader-use-the-whole-screen.md), 23 Dec 2026.
- **Related:** CLAUDE.md §3 rule 9 (device shape is inherited), canon 05 (design gate), Medico ADR-0033 (the island by
  form factor), device test 12 Dec (`/mnt/project-files/skillrx/design/reviews/device-test-2026-12-12.md`)

## Context

The signed-in app put a 96-point side rail on tablets and a 200-point sidebar on the web (`appLayoutFor`). Width alone
chose the class: from 600 a tablet, from 1200 the desktop. The reader showed its section list from 1,000 wide, whichever
way the tablet was held.

On Benson's Galaxy Tab S9 Ultra (about 1,056 × 1,690 points upright) that meant:
- Upright, the reader's section list took about a fifth of the screen beside a 600-point column.
- On its side, at about 1,690 wide, the app treated the tablet as a desktop and gave it the web's sidebar.

Benson: "the floating island model of Medico is much better; the side bar is cannibalising the reading page width".
Medico moved to a content-sized island on tablets for the same reason (its ADR-0033): a rail or a stretched bar leaves
most of its area empty and takes width from the page.

## Decision

1. **Navigation by form factor.**
   - Phones keep the full-width bottom bar.
   - Tablets, in both orientations, get the island: a pill as wide as its tabs, centred in its own strip of the frame's
     colour *below* the page. Nothing scrolls under it.
   - The web keeps the left sidebar from 1,200 wide; a browser window from 600 to 1,199 wide gets the island.
   - The island's measures (`ISLAND` in the layout seam) are owned by `packages/ui`; the nav reads them, never its own
     numbers. The strip sits below the page, so nothing has to be padded to clear it.
2. **What makes a tablet.** A window at least 600 wide *and* at least 600 tall. A phone on its side stays a phone, and
   split view follows the window. Only a device can be a phone on its side: a browser window is judged by its width
   alone, so a short laptop window stays a desktop. On phones and tablets (not the web) the sidebar never appears, whatever the width.
3. **The window's shape decides the columns.** Two columns only when the window is wider than tall. Upright, every tab
   is one column, 760 wide at most.
4. **Where the island shows.** On Today, Path, Library and Me only. Never in the reader, recall or onboarding. It hides
   while the keyboard is open, and sheets cover it.
5. **The reader held upright keeps its column.**
   - No side lists when the window is taller than wide: Contents opens from the header as a drawer from the right, and
     explanations open as the centred sheet.
   - Wider than tall, unchanged: the section list from 1,000 wide, and the panel beside the note only where the note
     keeps its full measure.

## Consequences

- The rail (`AppNav` `rail`) and its 96-point offset go. `appLayoutFor` and `readerLayoutFor` take the window's height.
- Size tests cover 375, 678, 744, 834, 1024 × 768, 1024 × 1366, 1194 × 834, 852 × 393 and 1690 × 1056.
- Boards drawn for tablets before rev 10 that show the rail are read with the island in its place.

## Alternatives considered

- **Keep the rail and only hide it in the reader.** It still costs Today, Path and Library a fifth of an upright
  screen, and two navigations to learn.
- **One island everywhere, the web included.** On a desktop a sidebar uses spare width well and suits a mouse; Benson
  may still ask for the island there.

## Amended in review, before merge (12 Dec 2026)

Two clauses changed after the first review of PR 48, before this ADR merged: §1 (the island's measures live in the
layout seam and the strip sits below the page, replacing one strip-height number) and §2 (a browser window is judged by
its width alone). The approved boards did not change.
