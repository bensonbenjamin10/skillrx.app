# Open notes: the opening, the pickers, Change my goal and Me (R1-278 to R1-281)

- Decision: ADR-0042. Boards: https://claude.ai/artifact/MRaPQU2n5fTsSSoPmecrk8 (private until Benson sets its
  sharing). Benson chose the Open notes look and approved everything on 25 Dec 2026, 5:12 pm IST.
- Order of work: server and decision (R1-281), the opening (R1-278), the pickers and Change my goal (R1-279), Me
  (R1-280). See each LEDGER row for its state.
- The mock-up's source is in the project's shared files, `skillrx/design/opening-road/`; its notes are
  `skillrx/notes/opening-road.md`.
- Not in this work: the shorter consent line (R1-262, waits on the lawyer); progress by subject for students and
  aspirants (the catalogue has no subjects yet).

## State

- R1-281 merged (PR 278); R1-278 and R1-279 merged (PR 282); R1-280 (Me) and R1-296 (the first note finished, and
  the reminder) merged (PR 287).
- Not yet run on a device. The native splash changes with the next store build. A reload in the opening keeps the
  answers (R1-282, PR 295). The app keeps its own tab bar and island: the dark floating bar in the mock-up is not built.

## Paper and ink (R1-297, ADR-0044, PR 288)

- Benson, 25 Dec 2026, 9:49 pm IST: "too much green, or teal". Chose "A. Paper and ink" at 10:09 pm. Pictures: skillrx/screens/less-teal/.
- Teal is only for what is tapped or chosen, and the Rx mark. Offered, not answered: a livelier Today with tonight's note as an open page.
- Livelier Today drawn 25 Dec, 10:25 pm IST, waiting for Benson: https://claude.ai/artifact/6rRucCU83Bo6XJL6WzLoij (private until Benson sets its sharing). Source: skillrx/screens/today-open-note/. Nothing built.

## Today, the open note (R1-298, ADR-0045)

- Benson tapped "Build it" on 25 Dec 2026, 11:01 pm IST. Drawing: https://claude.ai/artifact/6rRucCU83Bo6XJL6WzLoij
  (private until Benson sets its sharing).
- The note's button leads and recall is the outlined second one (before, recall led). The fever chart is only on the FUO
  note; others show their own opening words and next section.
- Not yet run on a device.
- Merged as PR 290.

## The other screens, and Plans with her own dates (R1-301)

- Benson asked what else needs work, "suggest only if it is creating value". Library, Recall, the settings pages and
  Search stay as they are. A reload in the opening keeps the answers: R1-282, merged as PR 295.
- Plans: Benson tapped "Build it" on 26 Dec 2026, 12:50 am IST. Drawing: https://claude.ai/artifact/Bpvg9Twi8CsuF4Xmouk1Nh
  (private until Benson sets its sharing); source in the shared files, `skillrx/screens/plans-her-dates/`.
- Built: `GET /v1/path/finishes` (`path/domain/plan-finishes.ts`), the page's top (`apps/learner/src/meter/dates`), the
  daily time saved once the plan opens (`checkout/useSubscribe.ts`). Walked at 390, 834 and 1440 with a mocked purchase.
- Next: a separate review, its fixes, green checks, merge, then the LEDGER row to `done`. Launch prices are Benson's;
  the page shows the configured ones. Not yet run on a device.
