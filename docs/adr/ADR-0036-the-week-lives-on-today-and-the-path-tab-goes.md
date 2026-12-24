# ADR-0036 — The week lives on Today, and the Path tab goes

- **Status:** Accepted (Benson, 24 Dec 2026: direction 12:13 pm IST, boards 12:19 pm IST)
- **Date:** 2026-12-24
- **Deciders:** Benson (product owner); claude (architecture)
- **Supersedes:** ADR-0032 §2 and §5 on phones (there Search is a tab, not reached only through the Library's Find) and
  the "p" of its §3; the Path tab in ADR-0013 and ADR-0017; ADR-0033 §1 and §2 (Today's upright pair).
- **Related:** ADR-0018 (Plan with Rx), LEDGER R1-269, boards https://claude.ai/artifact/MjK1h7xfJkz7NLdykS5cEK (private
  until Benson sets its sharing)

## Context

The Path tab listed the whole plan by week. With 512 live Medicine notes at 30 minutes a day that was 39 weeks and 7,395
points on a phone, about nine screens, and it grows with the book. Benson: it is "too much and can always confuse
everyone". What a doctor acts on is today and the next days; the rest of the year is one date.

## Decision

1. **There is no Path tab.** `/path` still opens, and goes to Today with Plan with Rx's query kept.
2. **Today has one card for the plan, "This week"**, in place of its week and path cards: the seven days; what is left
   today after the session's note; the next day that holds something, even when it falls next week; the rest of the week
   behind one row that opens in place; and one sentence on the pace and the finish, with "Change this" and, while days are
   set, "Clear". Past weeks, the weeks after this one and the first mock's milestone are not shown. Progress by part of
   the book is the Library's.
3. **The server does the counting.** `GET /v1/today` carries `thisWeek`; the app words the days and draws them.
4. **Plan with Rx opens over Today**: beside it, in a sheet over it, or as its own screen on a phone, as it did on the
   Path. It lists what would move itself at every size.
5. **On a phone Search is a tab**: Today, Library, Search, Me. As a tab it has no back arrow, its field waits for a tap,
   and the bar hides while the keyboard is up. Opened by the Library's Find, Back returns to the Library.
   Where the island shows, nothing changes but the missing Path: Today, Library, Me, then Search as a door (ADR-0032).
6. **Upright on a tablet Today is one column again**: the session, then the week.

## Consequences

- `GET /v1/path/plan` stays: Plan with Rx counts its weeks by it, and installed apps that still have the tab read it.
- The layout seam loses `todayPair`. "g" then "p" is no longer a shortcut.
- The pace word leaves Today's header, and the run of days in a row leaves the week card (`Today.week.streak` is still sent).

## Alternatives considered

- **Keep the tab, showing this week only**: a second screen for what one card holds. Not chosen.
- **Hide it behind a link**: the same long list, one tap further away. Not chosen.
