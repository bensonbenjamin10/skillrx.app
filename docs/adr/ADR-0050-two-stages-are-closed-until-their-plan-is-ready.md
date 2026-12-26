# ADR-0050 — MBBS student and PG aspirant are closed until their plan is ready

- **Status:** Accepted (Benson, 26 Dec 2026: "lets please turn off untill our complete plan for them is ready, giving same is not
  appropriate")
- **Date:** 2026-12-26
- **Deciders:** Benson
- **Related:** ADR-0001 §2 (the four stages) and §6 (what varies is configuration), ADR-0034 (the plan before sign-up)

## Context

SkillRx offered four stages, but an MBBS student or a PG aspirant got what a resident gets: the same notes, no order by
exam weight, no question bank or mocks, and no pre-clinical or para-clinical subjects.

## Decision

1. `STAGES_OPEN` (env) lists the stages a doctor can choose. Unset: `resident,practice`. The other stages are **closed**, not
   removed: the catalogue, the notes' depths and the planner keep all four.
2. A closed stage, and an exam only closed stages aim for (MBBS university exam, NEET PG, INI-CET, USMLE Step 1 and 2 CK, PLAB 1,
   AMC MCQ), is not offered in the opening, in Change my goal, on the website's planner or in its answers. The server refuses
   a sign-up, a switch or a public plan for it.
3. A doctor who finished setting up on a closed stage keeps the account, plan and reading, sees their stage in Change my goal
   and can change its exam, date and time. Once they move to an open stage they cannot go back,
   and the app says so before they save. One who had not finished is
   asked for a stage again.
4. The website and `llms.txt` say SkillRx is for residents and practising doctors.

## Consequences

- To open a stage: set `STAGES_OPEN` on the API service to every open stage (`resident,practice,pg`; the list replaces the
  default), and put it back in the words of `Hero.tsx` and `llms.ts`.
- The terms and the privacy page still name all four groups: doctors in the closed ones hold accounts, and new terms ask
  everyone to accept again. They change with the next terms version, if Benson wants it.

## Alternatives considered

- **Take the stages out of the catalogue.** Their doctors' goals would be unset at once and their plans lost.
- **Hide them in the app only.** The server is the authority (CLAUDE.md §3.7); an open tab or the API would still let them in.
