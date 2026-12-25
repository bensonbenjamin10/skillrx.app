# ADR-0034 — The plan comes before sign-up

- **Status:** Accepted (Benson, 20 Dec 2026, 10:48 pm IST: opening and sign-in boards OP1-OP19 and OP4b of the premium
  pass, approved after three rounds with a separate design reviewer and a separate product reviewer and a fresh design
  review that passed round 4)
- **Date:** 2026-12-20
- **Deciders:** Benson (product owner); claude (architecture)
- **Amends:** canon 03 steps 1 to 7 (the order was sign-up, then name, then segment and goal). The Drive *SPEC Spine*
  still shows the old order and is updated to match (follow-up on R1-257).
- **Amended by:** ADR-0042 (the steps' look; time is its own step; the specialty is never pre-chosen)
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
3. **Saving asks for her name and WhatsApp number together**, then the code. When the code is right the server says
   whether the number already has a finished plan (the path profile's `step` is `done`). If it has none, the app saves
   her answers (`PUT /v1/path/profile`), then her name (`PATCH /v1/me`), and opens tonight's note. These are two
   requests: if the name fails, it is left empty and can be set in Me; if the answers fail, she is asked again with
   them still filled in. The name moves from its own step to the save step; it may be left empty.
4. **A number that already has a plan keeps it.** The app never sends the profile for it (that PUT would be a goal
   switch). Today opens with "Welcome back. This is your saved plan." and a choice: keep it, or use the new answers,
   which the device holds until then and sends through Change my goal (`POST /v1/path/switch/preview`, then the
   switch; spine step 14), so her history stays.
5. **"I have an account" stays one tap away** on the first screen: number, code, Today.
6. **The server writes every sentence**, as for the website: the finish sentence (always with its year) and, when she
   would finish after her exam, the sentence and the daily time that fits.

## Consequences

- Canon 03's steps 1 to 7 are reordered (this PR). Steps 8 onward stand.
- The public preview gains the finish sentence and the time that fits (R1-258). The app reads the public route, so
  the server, not the app, decides what the plan says (rule 7).
- The save step carries the terms line with the ad measurement notice (ADR-0023), as the sign-in screen does today;
  verify still sends `termsVersion` and `adMeasurement`, and nothing about consent happens before the code.
- The legal line under the send button stays the approved paragraph (D-68, D-70) until the lawyer agrees to the
  one-line version (OP19), which must still name ad measurement.
- The pickers for specialty, year and exam date need their own boards before code.

## Alternatives considered

- **Page first** (a story page, then sign-up): more to read, the same form after it. Not chosen (Benson, 7:14 pm).
- **Polish the current order**: keeps the form first, which is what the audit marked. Not chosen.
