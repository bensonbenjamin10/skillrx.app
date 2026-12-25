# ADR-0032 — Search is the island's fifth button

- **Status:** Accepted (Benson, 20 Dec 2026, 8:32 pm IST: shell boards SH5, SH6 and SH8 of the premium pass, approved
  after a separate design review, a separate product review and a fresh review that passed)
- **Superseded in part:** §2 and §5 on phones (Search is a tab there) and the "p" shortcut by [ADR-0036](ADR-0036-the-week-lives-on-today-and-the-path-tab-goes.md), 24 Dec 2026.
- **Date:** 2026-12-20
- **Deciders:** Benson (product owner); claude (architecture)
- **Supersedes:** ADR-0017's consequence that puts Search's door "in the header's far right on every tab, '/' to
  focus" (never built), ADR-0013 §1's island "as wide as its tabs" (it now also holds a divider and Search), and extends ADR-0017 §4's
  shortcut list with "s". The rest of both stands, ADR-0013 §4 (where the island shows) included.
- **Related:** ADR-0013, ADR-0017, LEDGER R1-250..279, canvas https://claude.ai/artifact/1xAFxjuxKb6k8ZprA6r7Fp
  (private until Benson sets its sharing)

## Context

The premium pass found Search hard to reach: on the phone it is reached through the Library's Find ("See all", "Ask
Rx"), and the header door ADR-0017 planned was never drawn or built. On tablets and the web the island is the one
place a doctor's eye and thumb already go for the four destinations.

## Decision

1. **Wherever the island shows (ADR-0013 §4, ADR-0017 §1), it ends with Search.** A thin divider, then a fifth button
   with a magnifier and the word "Search", the same size and states as a tab. Its label is "Search".
2. **It is a door, not a tab.** It opens Search as its own page, which has no island (as today), so it never shows a
   current state. Back returns to the tab it was opened from.
3. **On a keyboard it is "g" then "s"**, beside "g" then "t", "p", "l" and "m", with the same rules (ADR-0017 §4): off
   while the doctor types and while a sheet is open, and only where the shortcuts switch is offered.
4. **"/" stays Find inside the Library** (and its Part and Saved pages). Nothing else takes "/".
5. **The phone is unchanged.** Its four-tab bar stays; Search is reached through the Library's Find.

## Consequences

- `AppNav` draws the fifth button in `island` mode only; its measures come from `ISLAND` in the layout seam, which
  gains the divider's measures (the pill still sizes to its content).
- `useTabShortcuts` learns "s"; its tests cover it.

## Alternatives considered

- **Search in every tab's header, "/" to focus** (ADR-0017's plan): two doors for one thing on the Library, and "/"
  would clash with Find there. Not chosen.
- **Search as a fifth tab with its own page in the island**: it would make Search a destination with a kept state,
  which nothing needs. Not chosen.
