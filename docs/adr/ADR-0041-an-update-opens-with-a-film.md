# ADR-0041 — An update opens with a film, with music and Rx's voice

- **Status:** Accepted (Benson approved the mock-up on 25 Dec 2026, "Yes, build it like this")
- **Date:** 2026-12-25
- **Deciders:** Benson (product owner); claude (architecture)
- **Related:** ADR-0038 (daily updates and their engine), Listen's voice and recordings (`docs/domains/content.md`), LEDGER R1-276

## Context

The first updates were right and quiet: a flat drawing on top and one animation in steps. Benson found the animation
sluggish, asked where the sound was, and asked for something more vibrant and dynamic. ADR-0038 §5 made every picture data that our code
draws, so that a claim can be checked in it and no script reaches the app. Rendered video would lose both, and its
words could not be read by the checker, by a screen reader, or corrected.

## Decision

1. **A film is data.** Three to six upright scenes (`packages/contracts/src/update-film.ts`), each with two lines on the picture, one
   line Rx says, and shapes on layers that move by a short list of names (enter, loop, one later change). The app
   plays it. `updateLines` includes every word of it, so the claim check and the second reader read it like the rest.
2. **Rx's voice is Listen's.** `SpokenService` in `content` records the spoken lines as one file, found by their words and the voice, in
   the same bucket and under the same daily budget. Nobody waits for a recording (an open waits 0.3 s at most to look it up): the film
   plays with its music alone until it is there. The review page lists what Rx says as text, so a doctor signs off what they have read.
3. **Music and movement sounds are ours**, made by a script in the repository, so there is no licence to keep. They are part of the app.
4. **It starts by a tap only**, with switches for music and voice, and with reduced motion each scene stands still.
5. **Three parts are added to an update:** one number to keep, a chart whose bars our code draws from the numbers written on them, and a
   quick check that is answered on the page and kept nowhere. The checker reads the wrong options as wrong options.
6. **The engine writes all of it.** One call writes the words, one call a scene draws it, and what cannot be drawn falls
   back to a plain, neutral scene of ours with its words whole. If only the film's words are refused, the update goes without a film. No clinical photograph is ever made by a model.
7. **The engine mends its own words once.** The first real drafts left a doctor three to ten doubted lines each, nearly all of them the writer
   saying a little more than the paper. The second reader now reads the words before anything is drawn, the writer brings back what it would
   not sign, and the finished draft is read again. It is still a doctor who signs.
8. **A file that ships with the build may replace its own earlier version** while that still waits exactly as it came.
   One signed off just as it came gets the newer version as a draft correction: the live one stands until a doctor signs the new one off.
   One a doctor edited, sent back, discarded or withdrew is left alone.

## Consequences

- An update costs up to twelve more model calls (six scenes, two tries each), one more reading and one mend and about 600 letters of voice. Two updates a day in four specialties is
  about 5,000 letters, out of the day's Listen budget; when that is spent, the voice waits for the next day.
- The app grows by the two sounds (about 400 KB) and needs `expo-asset` in the next store build.
- An app older than this change cannot open an update with a film. None was published before it, and no store build had updates.
- A shipped version comes to a server once. Going back to an earlier one on purpose needs a changed file.
- There is no camera video. If one is wanted, it is a new part with its own decision.
