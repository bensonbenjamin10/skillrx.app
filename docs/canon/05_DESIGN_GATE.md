# 05 — Design gate

1. Every screen is designed in Claude Design for **phone, tablet and web** on the SkillRx design system.
2. Benson approves the frames. Approval is recorded on the LEDGER row with the design link.
3. Only then is it coded. The build is checked against the frames on all three surfaces.
4. Every screen has loading, empty, error-with-retry and offline states, and exit guards where work can be lost.
5. The note reader is the most important screen: full viewport, a comfortable line length, margin marks,
   in-note questions, a margin for explanations and mnemonics on tablet and web, position synced across devices.
6. **Moving between screens is seamless.** A step never blanks, never reloads the page, and never passes through a
   screen the doctor didn't ask for (such as Welcome after sign-in). The next screen opens with its data already loaded
   where the app knows it, or with its own skeleton; buttons show progress in place ("Checking…", "Starting…") instead
   of the screen going away. The web ships as one bundle for this reason (`apps/learner/src/appConfig.test.ts`).
7. **Every learner change gets a UX pass in review**, separate from the code review: walk the changed flow on the
   built web app at 390, 1194 and 1440 wide with `tools/ux/transition-probe.cjs`, which reports every blank frame,
   page reload and detour between steps. Any blank frame, reload or detour fails the review. The reviewer also looks at
   the frames for jumps, layout shift, stray focus, unreadable states and copy that does not match the board.
8. **Every new board is reviewed twice before Benson sees it:** once by a separate reviewer and once by a separate
   design (UI/UX) reviewer, over the rendered frames, with tablet upright frames included. Boards borrow patterns that
   already work in our other apps (themedico, plan-alpha) rather than invent new ones (Benson, 11 and 12 Dec 2026).
9. **One identity everywhere.** The Rx mark is a flat teal circle with white "Rx" set in Space Grotesk 700, the same
   mark in the app and on the website. The mark itself is never a rounded square (D-58); the app icon is a teal tile
   that carries the circle (D-60). How Rx is written and spoken: canon 07.
