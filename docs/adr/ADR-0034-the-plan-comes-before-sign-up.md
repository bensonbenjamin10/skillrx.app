# ADR-0034 — The plan comes before sign-up

- **Status:** Accepted (Benson, 20 Dec 2026, 10:48 pm IST: opening and sign-in boards OP1-OP19 and OP4b of the premium
  pass, approved after three rounds with a separate design reviewer and a separate product reviewer and a fresh design
  review that passed round 4)
- **Date:** 2026-12-20
- **Deciders:** Benson (product owner); claude (architecture)
- **Supersedes:** the order of spine steps 1 to 7 in `docs/canon/03_SPINE.md` (sign-up, then name, then segment and goal)
- **Related:** ADR-0020 (the public plan preview), canon 03 and 07, LEDGER R1-257..262, canvas
  https://claude.ai/artifact/MhCNxGBJHz6fZ911ddKBmh (private until Benson sets its sharing)

## Context

The app opens on a welcome and asks for a phone number before a doctor has seen anything of her own. The audit read
the opening as the weakest screen in the app: a form first, value later. The website already shows a visitor her plan
without sign-in, from the same planner (`GET /v1/public/path-preview/...`), so the app can do the same.

## Decision

1. **Value first.** A new doctor answers three short steps (who she is; her exam, or her specialty and year; her time
   a day) and sees her plan: days to her exam, the date she finishes all the notes, and tonight's free note. Only then
   is she asked to save it.
2. **The plan she sees is the public preview.** No account and nothing stored on the server before the code is
   right. Her answers stay on the device.
3. **Saving asks for her name and WhatsApp number together**, then the code. When the code is right the app saves her
   answers (`PUT /v1/path/profile`) and her name (`PATCH /v1/me`) in one go and opens tonight's note. The name moves
   from its own step to the save step; it may be left empty and set later in Me.
4. **A number that already has a plan keeps it.** Today opens with "Welcome back. This is your saved plan." and a
   choice: keep it, or use the new answers through Change my goal (spine step 14), so her history stays.
5. **"I have an account" stays one tap away** on the first screen: number, code, Today.
6. **The server writes every sentence**, as for the website: the finish sentence (always with its year) and, when she
   would finish after her exam, the sentence and the daily time that fits.

## Consequences

- Canon 03's steps 1 to 7 are reordered (this PR). Steps 8 onward stand.
- The public preview gains the finish sentence and the time that fits (R1-258). The app reads the public route, so
  the server, not the app, decides what the plan says (rule 7).
- The legal line under the send button stays the approved paragraph (D-68, D-70) until the lawyer agrees to the
  one-line version (OP19).
- The pickers for specialty, year and exam date need their own boards before code.

## Alternatives considered

- **Page first** (a story page, then sign-up): more to read, the same form after it. Not chosen (Benson, 7:14 pm).
- **Polish the current order**: keeps the form first, which is what the audit marked. Not chosen.
