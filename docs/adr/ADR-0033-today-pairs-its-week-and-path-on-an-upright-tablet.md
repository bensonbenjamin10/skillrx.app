# ADR-0033 — Today pairs its week and path on an upright tablet

- **Status:** Accepted (Benson, 20 Dec 2026, 8:32 pm IST: shell board SH5 of the premium pass, approved after a
  separate design review, a separate product review and a fresh review that passed)
- **Superseded in part:** §3 for the Library by [ADR-0035](ADR-0035-the-library-and-reader-use-the-whole-screen.md), 23 Dec 2026.
- **Superseded in part:** §1 and §2 (Today is one column upright again) by [ADR-0036](ADR-0036-the-week-lives-on-today-and-the-path-tab-goes.md), 24 Dec 2026.
- **Date:** 2026-12-20
- **Deciders:** Benson (product owner); claude (architecture)
- **Supersedes:** ADR-0013 §3 for Today alone ("Upright, every tab is one column"). Path, Library and Me keep one
  column upright.
- **Related:** ADR-0013, CLAUDE.md §3 rule 9, LEDGER R1-250..279, canvas https://claude.ai/artifact/1xAFxjuxKb6k8ZprA6r7Fp
  (private until Benson sets its sharing)

## Context

Held upright, a tablet's Today is one 760-wide column: the session card, then a short week card and a short path card,
each stretched across the column with most of it empty. The audit read it as a phone made large.

## Decision

1. **Upright, Today's session card spans the column; under it the week and the path sit side by side**, two equal
   columns with Today's own gap between its cards (`space.xxl`), both as tall as the taller one.
2. **It is decided in the layout seam**, not on the screen: the seam says whether Today's pair is side by side (an
   upright, non-phone window whose content width fits two cards of at least 310 and the gap), and Today reads it. No screen
   measures the window.
3. **Everything else upright stays one column**, as ADR-0013 §3 says.

## Consequences

- `packages/ui`'s layout seam gains one value for Today's pair, with size tests at 744, 834 and 1024 × 1366 (pair) and
  375 and 600 × 960 (none).
- On its side the tablet keeps Today's two columns as today.

## Alternatives considered

- **Two columns for every tab upright**: Path and Library lists would be cramped at 760. Not chosen.
- **Leave Today one column**: the empty halves of two short cards are what the audit marked. Not chosen.
