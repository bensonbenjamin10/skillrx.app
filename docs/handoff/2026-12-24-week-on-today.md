# The week on Today, no Path tab (24 Dec 2026)

Benson chose the direction on 24 Dec 2026, 12:13 pm IST, and approved the boards at 12:19 pm IST ("Approve, build it").
Boards: https://claude.ai/artifact/MjK1h7xfJkz7NLdykS5cEK (private: Benson has to set its sharing before anyone else can open it).
Decision: ADR-0036. LEDGER: R1-269. Behaviour: `docs/domains/path.md`, "This week on Today".

- Phone tabs: Today, Library, Search, Me. Tablet and web: Today, Library, Me, then Search as before.
- One card, "This week", on Today; `Today.thisWeek` from the server (`services/core/src/modules/path/domain/this-week.ts`).
- Plan with Rx is hosted by Today (`apps/learner/src/today/usePlanOnToday.tsx`); its screens stay in `src/path/plan`.
- The sentence says "the book" from 100 notes on a path; a shorter one is counted ("all 5 notes"), so a subject still being
  written is never called a whole book.
- Not checked on a real phone or tablet: the bar hiding with the keyboard, Android's Back from Search, and the swipe back
  from Search to the Library.
