# ADR-0035 — The Library and the reader use the whole screen

- **Status:** Accepted (Benson, 23 Dec 2026, 1:12 am IST: "approved, proceed", on the canvas "SkillRx Library and
  reader: full-page redesign", after two separate reviews of the boards and a recheck)
- **Date:** 2026-12-23
- **Deciders:** Benson (product owner); claude (architecture)
- **Supersedes in part, for the Library and the reader only:** ADR-0013 §3 and ADR-0033 §3 (upright, one 760 column),
  ADR-0013 §5 (how the reader held upright shows its lists), ADR-0017 §2 and §3 (the web's 1,200 shell and one page
  scroll). Today, Path, Search and Me keep them. ADR-0026 stands; §5 below fixes the frame its ink is written in.
- **Related:** CLAUDE.md §3 rule 9, canon 05 and 07, LEDGER R1-263 to R1-268, boards
  https://claude.ai/artifact/XEsYWaBCU9ay1JxATzegdx (private until Benson sets its sharing)

## Context

The app is a reader, but its Library was cards inside a capped column: on a tablet a third of the screen was margin, and
every row, card and head had the same weight. In the reader a bar and a strip stayed on screen all the time, and a
question's explanation opened over the page it was about.

## Decision

1. **The Library is edge to edge.** Rows and rules, not cards. The note to carry on with leads, and folds to one Resume
   bar once the list scrolls. A tablet upright has two panes (parts, notes); a tablet on its side and the web have three
   (parts, notes, the open page). Panes fill the window and scroll apart. On the web that replaces the 1,200 shell for
   the Library alone; the island floats over the panes, and each pane's list ends clear of it.
2. **The seam decides the panes** (`packages/ui`), from the window's size and shape. No screen measures the window.
3. **"Up to 15 min"** joins High yield as a filter, and both combine with All, To read and Read. A note counts by the time
   left in it when it is begun, else by its length. The server sends the counts.
4. **The reader's bar hides as she reads down** and returns on a 12-point scroll up or a tap. A thin line stays, cut into
   the note's sections by their minutes. The bar never hides at the daily limit, while the keyboard is in it, or for a
   screen reader. Nor does it hide while the contents or a panel stand beside the note: its buttons work them, and hiding
   it would leave them under an empty strip. **Reading to the end finishes the note**, with no button: its last words stay
   in view a second, and at least a fifth of the note's minutes has been spent on it, over every visit. Reached sooner, the end offers
   "Mark as read", so a note thrown to its end is not counted as read.
5. **One measure on tablets and the web.** Text is 672 wide at 20/32 in both orientations, so turning a tablet moves no
   line and ink stays on its words. Where there is room beside the column, the margin holds mnemonics, a question's
   further explanation, Ask Rx and pen notes. **A question, and the pearl before it, stay in the text** (canon 07).
   The pen has not been released, so no released ink is in an older frame; ink from test devices shows as a card, as
   ADR-0026 §3 already says. With the pen on, the bar holds its tools and nothing floats over the page.
6. **Minutes left has one rule** (`shareAhead`, contracts): the share ahead, weighted by the sections' own minutes over the
   blocks her depth shows. The Library, the Path and the reader all use it; the Library used to count blocks.
7. **A question is answered in place.** The reason shows under the options, not on a sheet.

## Consequences

- The Library's rows gain `stoppedAt`, its counts gain the four `short…` numbers, and Home's `continue` gains `progress`.
  All default, so an app and a server a version apart still work together.
- The reader's minutes can still differ from the Library's for a doctor whose measured pace is not 1: the reader has the
  note's own estimate, the Library the one at her pace. The share is the same. Follow-up on R1-263.
- The open page beside the notes shows the note's own opening lines. It is a preview of one screen, sends no reading
  time, and is not shown at the daily limit.

- The margin comes before the section list (R1-268). A tablet on its side therefore opens with the contents closed, as
  board ReaderSide draws it; the list is beside the note from 1308 wide on. The margin is
  224 to 440 wide, from 1052. Ask Rx is a panel from 1072, else the docked card or the sheet.
- The pen's bar over the page, the ruled lines in the margins and the hint under the bar are gone. On a tablet where no
  pen has been seen, the bar's Pen button opens the tools for a finger.

## Alternatives considered

- **Questions in the margin on tablets**: cleaner text, but a doctor can skip them. Not chosen.
- **Wider text on its side**: more words on a screen, but every line moves on a turn, and ink with it. Not chosen.
- **"Under 10 min"**: one note of 545 qualifies for a resident. Not chosen.
