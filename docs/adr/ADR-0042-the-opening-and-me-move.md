# ADR-0042 — The opening moves, long choices open a list, and Me is a page

- **Status:** Accepted (Benson, 25 Dec 2026, 5:12 pm IST: the *Open notes* boards for splash, sign-in, sign-up,
  onboarding, the pickers, Change my goal and Me, on phone, tablet and web, third round)
- **Amended by:** ADR-0044 (the colours: paper and ink in place of teal)
- **Date:** 2026-12-25
- **Deciders:** Benson (product owner); claude (architecture)
- **Amends:** ADR-0034 points 1 and 2 (the steps and how they look; what is asked, stored and sent does not change),
  canon 03 steps 1 to 6. Replaces the pickers row of R1-261.
- **Related:** ADR-0038 and ADR-0041 (the updates' moving drawings, whose spirit this follows), LEDGER R1-278..281,
  boards https://claude.ai/artifact/MRaPQU2n5fTsSSoPmecrk8 (private until Benson sets its sharing)

## Context

The opening asks the right things in the right order (ADR-0034) but it stands still, and nothing in it shows what
SkillRx is: notes that teach. Benson asked for the liveliness of the updates' films in the splash, sign-in, sign-up and
onboarding. He also asked how the pickers hold up once there are 20 or more subjects, and for a better Me screen. Me
is a menu in a sheet today: it says nothing about the doctor.

## Decision

1. **One moving scene behind the opening.** Real pages of notes pass by, and the one in front is read: its key lines are
   highlighted, its figure draws itself. It is one scene over every step, from the splash to the code, drawn from one
   clock, so moving between steps never restarts it. The questions sit on a panel over it: a sheet on a phone, a card on
   a tablet, the right side on the web. The scene warms as the plan takes shape, and its pace follows the daily time.
2. **It never holds a doctor up.** The first question is there about a second after the app opens. The scene takes no
   touches and is hidden from screen readers. With reduced motion it is a still picture. It runs on views and vectors
   the app already has (no film, no new native library).
3. **Time is its own step.** Stage, then exam (with specialty and year), then time, then the plan. The time step shows
   where each of the four daily times finishes, from the server (`finishes` in the public preview). It starts at 45
   minutes, in the opening only; the server's own suggestion elsewhere stays 30.
4. **A resident or a practising doctor chooses the specialty.** Nothing is chosen for them, and Continue waits for it.
5. **A long choice is one line that opens a list.** The specialty is one line on every screen. It opens a full list with
   search (also by the names doctors use: OBG, radiotherapy), three shelves (medical, surgical, diagnostic and basic),
   and the ones with notes ready first. Exams show as chips up to four, then as two and "All 6 exams", grouped by
   country. The shelves, names, counts and countries come from the server, so a new specialty needs no app release.
6. **Me is a page** at `/me`, a tab like the others, in place of the sheet. It opens with where the plan stands (on
   track, behind, or starting soon, in the server's words), then this week, what the doctor kept (saved, marks, cards
   due, questions they got wrong), progress by part, and settings with their current values.
7. **What a doctor kept is one read**: `GET /v1/learning/kept` counts and names the live notes that hold the doctor's marks and
   wrong answers.
8. **Change my goal is a full screen** in the same look, from Me and from Today's stage chip. What it saves and
   previews is unchanged (path.md, "Switching stage or goal").

## Consequences

- The consent paragraph at the save step stays as approved until the lawyer agrees to the shorter one (R1-262).
- Students and aspirants still learn on Medicine, so their progress is shown by part. By subject waits for subjects in
  the catalogue.
- The native splash picture changes to the scene's teal, which reaches phones with the next store build; until then an
  installed build shows the old one for a moment first.
- The public preview lays up to four daily times for each choice instead of one. They are held for the minute the map
  is held, by day, stage and time, as before.

## Alternatives considered

- **A recorded film as the splash** (as the updates have): it cannot follow the answers, needs a download before the
  first screen, and holds the doctor up.
- **Three other looks** ("Ward round", "Night to dawn", "Pulse"), shown beside this one: Benson chose Open notes.
- **Chips for every specialty**: they fill the screen past eight.
- **Keeping Me a sheet**: it has no room for progress, and no address on the web.
