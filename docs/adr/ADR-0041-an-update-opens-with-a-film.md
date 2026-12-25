# ADR-0041 — An update opens with a film, with music and words that flow onto it

- **Status:** Accepted (Benson approved the mock-up on 25 Dec 2026, "Yes, build it like this")
- **Date:** 2026-12-25. Amended the same evening (point 2: no voice; point 9: corrections)
- **Deciders:** Benson (product owner); claude (architecture)
- **Related:** ADR-0038 (daily updates and their engine), Listen's voice and recordings (`docs/domains/content.md`), LEDGER R1-276

## Context

The first updates were right and quiet: a flat drawing on top and one animation in steps. Benson found the animation
sluggish, asked where the sound was, and asked for something more vibrant and dynamic. ADR-0038 §5 made every picture data that our code
draws, so that a claim can be checked in it and no script reaches the app. Rendered video would lose both, and its
words could not be read by the checker, by a screen reader, or corrected.

## Decision

1. **A film is data.** Three to six upright scenes (`packages/contracts/src/update-film.ts`), each with two lines on the picture, one
   sentence that explains it, and shapes on layers that move by a short list of names (enter, loop, one later change). The app
   plays it. `updateLines` includes every word of it, so the claim check and the second reader read it like the rest.
2. **No voice.** The first films were read out in Listen's voice; Benson did not like it (25 Dec 2026, 7:17 pm IST: "can't it be music alone
   and frames explaining with engaging animation, and text and flows?"). Now the title and line stand first, then the picture draws back and the
   sentence takes the line's place a few words at a time, its figures in colour. A scene lasts as long as it takes to read. `SpokenService` and its
   route are gone; the recordings already in the bucket (`spoken/`) are used by nothing. The review page lists each sentence as text.
3. **Music and movement sounds are ours**, made by a script in the repository, so there is no licence to keep. They are part of the app.
4. **It starts by a tap only**, with a switch for the music. With reduced motion each picture stands still and its words only fade.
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
9. **A live update can be corrected from the repository,** whoever wrote it: `content/updates/<slug>.correction.json` holds only what changes and
   the hash of the version it was written for (`packages/contracts/src/update-correction.ts`). Over that version, with no draft waiting, it comes once
   as a draft for a doctor's sign-off; over any other it does nothing. One sent back is mended by a new file, not by the engine. The first three mend engine updates published on 25 Dec with an invented curve,
   a misnamed endpoint and a wrong chart title.

## Consequences

- An update costs up to twelve more model calls (six scenes, two tries each), one more reading and one mend. It costs no voice.
- The app grows by the two sounds (about 400 KB) and needs `expo-asset` in the next store build.
- An app older than this change cannot open an update with a film. None was published before it, and no store build had updates.
- A shipped version comes to a server once. Going back to an earlier one on purpose needs a changed file.
- There is no camera video. If one is wanted, it is a new part with its own decision.
