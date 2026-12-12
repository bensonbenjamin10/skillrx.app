# ADR-0017 — The web uses the tab island too, in one shell

- **Status:** Accepted (Benson, 13 Dec 2026, Decision Log D-43: "choose the better design, but uniform UI gives better
  UX"; boards *WebIsland*, canvas version 1797108109-e669, after two rounds of separate design review)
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
takes height (about 82 points), which laptops lack, where the sidebar took width, which desktops have spare. Its
conditions are the rules below.

## Decision

1. **One navigation.** A browser window from 600 wide gets the island, as a tablet does; under 600 the phone's bar.
   The sidebar and its wordmark go: the browser tab's title and icon carry the brand, as the app's icon does on a
   tablet.
2. **One shell from 1,200 wide.** Every tab's page is at most 1,200 wide and centred, never closer than 48 to the
   window's edge, with its head 28 from the top (`APP_WEB_SHELL` in the layout seam). A title does not move sideways or
   down between tabs. Narrower browser windows keep the tablet's measures.
3. **The page scrolls as one; the island keeps its own strip.** The strip sits under the page's scroller, so nothing
   is drawn under the island and no line is cut by it. Under 520 tall (a short window, or one zoomed to 200%) the strip
   is not pinned: it ends the page and scrolls with it.
4. **A keyboard reaches the tabs first.** The navigation comes first in the page's source, after "Skip to content",
   though it is drawn at the foot. Each tab has a two-key shortcut, "g" then "t", "p", "l" or "m", off while the doctor
   is typing and while a sheet is open. Tabs stay real links with a page title each; the current one is announced.
5. **The island's states** (board WebIslandStates): a grey pill under the mouse, darker while pressed; a 2-point teal
   ring from the keyboard, the current tab too; where the system forces its colours, the current tab keeps an outline.

## Consequences

- `AppNav` is `bar` or `island`; `navWidth` and `APP_SIDEBAR_WIDTH` go. `AppLayout` gains `top` and `navPinned`, so
  `AppScreen` reads the page's top padding and whether the island is pinned from the seam, never its own numbers.
- Search's door (the header's far right on every tab, "/" to focus) and the Library's Notes and Saved switch in the
  header row arrive with Search and Saved; nothing is drawn for them before they exist.
- Not as the design review worded it: the review asked for the document itself to scroll, with the strip pinned by
  `position: sticky`. The app's pages are layers of one stack (each fills the window, so Back returns to a page as it
  was), and a layer cannot grow the document. The page's one scroller is therefore the whole area above the strip: the
  wheel and the keys scroll it from anywhere on the page, the pane beside a list still sticks, and Back returns to the
  page where it was scrolled. What is lost is the browser's own outer scrollbar running the window's full height.

## Alternatives considered

- **Keep the sidebar on the web.** Two navigations to learn, and five different left edges for five pages.
- **The island floating over the page.** Content scrolls under it and lines are cut by it; the strip costs the same
  height without either.
