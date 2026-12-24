# ADR-0017 — The web uses the tab island too, in one shell

- **Status:** Accepted (Benson, 13 Dec 2026, Decision Log D-43: "choose the better design, but uniform UI gives better
  UX"; boards *WebIsland*, canvas version 1797108109-e669, after two rounds of separate design review)
- **Superseded in part:** §2 and §3 for the Library and the reader by [ADR-0035](ADR-0035-the-library-and-reader-use-the-whole-screen.md), 23 Dec 2026.
- **Superseded in part:** the Path tab and "g" then "p" by [ADR-0036](ADR-0036-the-week-lives-on-today-and-the-path-tab-goes.md), 24 Dec 2026.
- **Date:** 2026-12-13
- **Deciders:** Benson (product owner); claude (architecture)
- **Supersedes:** ADR-0013 §1, the web's clause only ("the web keeps the left sidebar from 1,200 wide"), and its
  alternative "one island everywhere", which is now the decision. The rest of ADR-0013 stands.
- **Related:** CLAUDE.md §3 rule 9, canon 05 (design gate), design review
  `/mnt/project-files/skillrx/design/reviews/web-island-design-review.md`

## Context

ADR-0013 gave tablets the floating island and left the web its 200-point sidebar from 1,200 wide. A doctor who uses a
tablet and a laptop then learned two navigations for four destinations, and every tab's page started at a different
left edge on the web, because each centred its own width beside the sidebar. Benson asked for one navigation model
unless the web's was clearly better. The design review found the island sound for four destinations, at a cost: it
takes height (82 points), which laptops lack, where the sidebar took width, which desktops have spare. Its
conditions are the rules below.

## Decision

1. **One navigation.** A browser window from 600 wide gets the island, as a tablet does; under 600 the phone's bar.
   The sidebar and its wordmark go: the browser tab's title and icon carry the brand, as the app's icon does on a
   tablet.
2. **One shell from 1,200 wide.** Every tab's page is at most 1,200 wide and centred, never closer than 48 to the
   window's edge, with its head 28 from the top (`APP_WEB_SHELL` in the layout seam). A title does not move sideways or
   down between tabs. Narrower browser windows keep the tablet's measures.
3. **The page scrolls as one; the island keeps its own strip.** The strip is opaque, 82 tall, and the last block of the
   page's scroller, held at its foot (`position: sticky`): the page passes behind it unseen and fades out over the 12
   points above it, so a line is never cut hard at its edge; the scroller counts the strip's room as out of view
   (`scroll-padding`), so a control the keyboard reaches and a page of Page Down both stop above it; the wheel scrolls
   the page from over it; the scrollbar runs the window's height.
   Under 520 tall (a short window, or one zoomed to 200%) the strip is not held: it ends the page and scrolls with it,
   at the window's foot when the page is shorter than the window.
4. **A keyboard reaches the tabs first.** The navigation comes first in the page's source, after "Skip to content",
   though it is drawn at the foot. Each tab has a two-key shortcut, "g" then "t", "p", "l" or "m", off while the doctor
   is typing and while a sheet is open; Shift changes nothing, and a keyboard that types no Latin letter is read by the
   key's place. Tabs stay real links with a page title each; the current one is announced.
5. **The focus follows the doctor to the page.** "Skip to content" and opening a tab (a click, a shortcut, Back from a
   note) move the keyboard's focus to the page itself, a `main` landmark inside the scroller, so Space, Page Down and
   the arrows scroll at once and the next Tab is the page's first control. The page keeps its place when it takes the
   focus. Not on the page a browser first loads: there the first Tab is "Skip to content".
6. **The island's states** (board WebIslandStates): a grey pill under the mouse, darker while pressed; a 2-point teal
   ring from the keyboard, the current tab too; where the system forces its colours, the current tab keeps an outline.

## Consequences

- `AppNav` is `bar` or `island`; `navWidth` and `APP_SIDEBAR_WIDTH` go. `AppLayout` gains `top` and `navPinned`, so
  `AppScreen` reads the page's top padding and whether the island is pinned from the seam, never its own numbers.
- Search's door (the header's far right on every tab, "/" to focus) and the Library's Notes and Saved switch in the
  header row arrive with Search and Saved; nothing is drawn for them before they exist.
- Not as the design review worded it: the review asked for the document itself to scroll, with the strip pinned by
  `position: sticky`. The app's pages are layers of one stack (each fills the window, so Back returns to a page as it
  was), and a layer cannot grow the document. Each page's own scroller therefore fills the window and holds the strip
  the same way: the wheel scrolls it from anywhere, the island included; the pane beside a list still sticks, under the
  room the strip takes; and Back returns to the page where it was scrolled.
- Known, and recorded in LEDGER R1-38. On the page a browser first loads, the scroll keys do nothing until the doctor
  clicks the page or tabs into it (the focus is on the document, which does not scroll; the same is true of every page
  of the stack and is older than this decision). The shortcuts are letter keys with no switch to turn them off and no
  hint on screen that they exist (WCAG 2.1.4): a switch in Me and a hint need boards, and are the product seat's call.
  `aria-keyshortcuts` is not set, because it cannot say a sequence. Where scrollbars take room (Windows, Linux) a
  page that scrolls sits about 7 points left of one that does not; not measured, older than this decision. In a window under 520 tall, tabbing from "Skip to
  content" through the tabs scrolls to the page's end, where they are drawn, and back.

## Alternatives considered

- **Keep the sidebar on the web.** Two navigations to learn, and five different left edges for five pages.
- **The island floating over the page.** Content scrolls under it and lines are cut by it; the strip costs the same
  height without either. (What is built holds an opaque strip, not a floating pill: nothing shows beside or through
  the island, and the page fades out above the strip.)
