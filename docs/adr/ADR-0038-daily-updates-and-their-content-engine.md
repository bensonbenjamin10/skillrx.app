# ADR-0038 — Daily updates for each specialty, written by an engine and signed off by a doctor

- **Status:** Accepted (Benson, 25 Dec 2026: the boards and "plan, build, review, fix and merge", 1:26 pm IST; "keep the
  design language, the colours and the way the article was presented", 1:27 pm IST)
- **Date:** 2026-12-25
- **Deciders:** Benson (product owner); claude (architecture)
- **Adds to:** ADR-0001 (a bounded context, `updates`), ADR-0004 (an admin sign-off inside the learner app)
- **Related:** LEDGER R1-272, `docs/domains/updates.md`, boards https://claude.ai/artifact/H9EnyGoUbJen4rcce2kkJ7 (private until Benson sets its sharing)

## Context

Benson asked for a daily blog before live classes and topic discussions: a row on Today that scrolls sideways, See all
as a full page read downwards, recent updates for the doctor's own specialty, and an engine that researches and writes
them with pictures, videos and animations. Medico's social engine turns question bank items into posts. This one must
start from new medical sources, where a wrong number harms a patient.

## Decision

1. **A context of its own.** `updates` owns the articles, a record of each sign-off, saves, questions and the engine's finds. It
   reads the specialty, the names of live notes, the reviewer's public name and library pictures through the other
   contexts' services.
2. **Free, finite and second to studying.** The meter is never asked. The row stands under the day's session. The list
   holds the last 90 days for the specialty the doctor is learning, and what they saved; it ends. No updates: no row.
3. **The engine drafts and can never publish.** Once an India day after 5 am, for each specialty it is switched on for,
   it reads WHO, ICMR, the FDA and named journals through PubMed; chooses at most two things that change practice or an
   exam answer; opens the original; writes; draws; checks; and leaves a draft. It is off until
   `UPDATES_ENGINE_ENABLED` is set. NICE and CDSCO have no feed a machine may read, so a person sends those in.
4. **Nothing goes out without its original and a doctor's name.** Every fact is a claim with the original's own words.
   Code looks for those words in the original and for every number in the claims; a second reader then reads each line
   against the original, and no sign-off is taken while it reads; when it could not, the page says so and the doctor
   vouches for every line. A claim with nothing behind it cannot be published at all. One the check is unsure of must be
   ticked by the doctor who read it in the original. The sign-off is for the exact words read (a hash).
   It is done in the learner app, on pages only an admin account opens, or in the admin connector: the same routes.
5. **Drawings, animations and films are data.** Shapes on layers, coloured by name from one palette, moved by steps. One
   renderer draws them on phone, tablet and web, so they are sharp, small, readable by a screen reader and still when
   the doctor asks for less motion. No markup or script is stored. A film is the same drawing playing by itself with its
   words on the picture. This version makes no camera video, no sound and no generated photographs; a picture from the
   media library, with its credit, can be used.
6. **Questions are bounded.** (Changed by ADR-0039: Rx also reads the original, and passes on what it cannot answer.) Rx answers from the update alone, 15 a day. What it does not cover, a doctor sends to a
   reviewing doctor, at most five waiting; the answer stands under the update for everyone and the asker is never named.
   Doctors do not write to each other here: topic discussions are their own step (canon 02).

7. **An update kept in the repository is put before a doctor by the deploy that brings it** (added 25 Dec 2026, when
   Benson asked for the first three to be loaded). ADR-0037 refused this for notes, where hundreds of drafts nobody asked
   for would fill the queue. Updates are few, each was reviewed in a merge, and an unread one goes stale in weeks. It
   is a draft only, comes once, and one that was ever here is left alone. It counts towards the six that make the engine wait.

## Consequences

- A person must sign off, so updates come as often as a doctor reads drafts. The engine stops at six waiting drafts.
- The words are ours; the source is named, dated and linked. We do not copy a source's text or figures.
- A correction is a new version with its own sign-off, and says "Corrected". A withdrawal reaches every doctor at once.
- Deleting an account deletes its saves, asks and questions. An answer goes with the question it answered.
- `react-native-svg` joins the app: the next store build must include it.

## Alternatives considered

- **Medico's engine as it is.** It starts from reviewed questions and has no way to read a source or tie a claim to it.
- **Rendered mp4 films.** Heavy on a phone network, blurred when scaled, and a new render for every correction.
- **Publishing on the machine's own check.** Faster, and wrong once is too often.
- **An endless feed or open comments.** Pulls doctors away from the day's reading, and needs moderation we do not have.
