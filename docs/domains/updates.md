# updates

Owns the `updates` Postgres schema (migrations 0065 and 0066): daily updates for a specialty, from a new original document to a
doctor's phone (R1-272). Decisions: [ADR-0038](../adr/ADR-0038-daily-updates-and-their-content-engine.md), and for
questions [ADR-0039](../adr/ADR-0039-rx-answers-questions-on-updates-and-passes-on-the-rest.md) (R1-273). Boards:
https://claude.ai/artifact/H9EnyGoUbJen4rcce2kkJ7, approved by Benson 25 Dec 2026 (private until Benson sets its sharing).
The film, the number, the chart and the quick check: [ADR-0041](../adr/ADR-0041-an-update-opens-with-a-film.md) (R1-276), from the mock-up
https://claude.ai/artifact/ErowUkdWWZM4g5Xx5ZTZU3, approved the same day (private until Benson sets its sharing).

## Tables

| Table | Holds |
| --- | --- |
| `updates.articles` | One row per update (`slug`): the draft that waits, with its hash and checked claims, and the live version, who checked it and when, a withdrawal, and each correction of what was live (`corrections`: the doctor's line and the words that changed) |
| `updates.opens` | The newest version of an update a doctor opened, to mark one corrected since then |
| `updates.events` | What was done to each update and by whom: drafted, sent back, published (with the claims the doctor read themselves), withdrawn. Append only |
| `updates.saves` | A doctor's bookmarks |
| `updates.asks` | Rx's answers used, by India day: the ask's id and the doctor, never the words |
| `updates.questions` | Questions for a reviewing doctor and their answers: whether Rx passed it on (`by_rx`), when the reviewing doctors were told, and one left without an answer (`closed_at`) |
| `updates.catch_ups` | Each specialty's last catch-up |
| `updates.finds`, `updates.engine_days` | What the engine found and chose, and each specialty's day |

The format is `packages/contracts/src/update-doc.ts` (parts, source, claims, notes touched) and `update-scene.ts`
(drawings and steps), `update-film.ts` (the film) and `update-extras.ts` (number, chart, check). Reviewed drafts from people are kept in `content/updates/<slug>.json`. A minute after a
deploy the server puts each one it has never had before a doctor as a draft (`loadShipped`); one that was discarded, sent back, edited or withdrawn is left alone, with two exceptions. One still waiting as an earlier build brought it
gives way to this build's version, and one signed off just as a build brought it gets this build's version as a correction, which waits for its own sign-off. A version that was ever here does not come again, so a rollback changes nothing. `content/updates/<slug>.correction.json` corrects a live update whoever wrote it:
only what changes, for one version by its hash, as a draft that waits for its own sign-off (`correctUpdate`). Off with
`UPDATES_LOAD_SHIPPED=false`. A merge that touches only `content/` does not redeploy the server (ADR-0037), so its files come with the next deploy.

## Routes

Learner (`updates.*`): `GET /v1/updates` · `GET /v1/updates/:slug` · `PUT …/:slug/saved` · `POST …/:slug/ask` ·
`POST …/:slug/questions` · `DELETE /v1/update-questions/:id`. Admin (`updatesAdmin.*`): list, detail, save a draft,
discard, publish, send back, withdraw, run the engine; questions, answer one, leave one without an answer.

Public (`publicSite.updates`, `publicSite.update`; R1-306, ADR-0047): `GET /v1/public/updates` · `GET /v1/public/updates/:slug`,
no sign-in, cached five minutes: every live update for all subjects, newest first, at most 60, and one whole. Held a minute in memory
(`PUBLIC_UPDATES_HOLD_MS`). Without saves, questions, the next update or the checking doctor's name and line on a correction (`domain/public-view.ts`).

## Rules

- **Who sees what.** The feed is the specialty the doctor is learning, published in the last 90 days, and what they
  saved, newest first, at most 60. The meter is never asked. An article leaves out its claims.
- **Sign-off.** `publish` takes the hash read and the `look` claims the doctor says they read. It refuses a changed
  draft, one sent back, one whose second reading is still under way, any `unsourced` claim, a `look` claim not ticked,
  and an admin with no public name. A second reading that could not be made (or was cut off for ten minutes) adds a check of its own, `second-reading`:
  the doctor ticks that they read every line. The review lists the words the page does not show: what a screen reader
  says for each drawing, the sentence on each scene of a film, and lines on notes that are not live. A live update can be withdrawn while a new draft waits.
- **The check.** `domain/claims.ts`: each quote is looked for in the original (spaces, dashes and quote marks evened
  out, a minus sign kept); each number the update states, in digits or as a word from three up, is looked for in its
  claims; then the second reader's doubts turn a claim to `look`. Both read `updateLines` (contracts): every line, the drawings' words too. No list is cut short.
  An original that cannot be opened turns its claims to `look`, never to `supported`.
- **The engine.** `service/engine.service.ts`, once an India day after 5 am a specialty, under a claim on the day so
  two servers never both run it: the run holds the day by an id, says every minute that it is still at work, and stops if another took over. One silent for five minutes (a deploy cut it off) is taken over at the next tick.
  A document whose original cannot be opened gives its place to the next best one the same day. One that failed is offered again, three times at most; one whose writing was cut off, eight. A draft is saved only over the very draft the run read. At most two drafts a day, none while six wait. A draft sent back is written again with
  the reason. It has no path to `publish`. Env: `UPDATES_ENGINE_ENABLED` (off), `UPDATES_SPECIALTIES`.
- **The catch-up (ADR-0048).** `service/catch-up.service.ts`: a specialty with fewer updates than `UPDATES_CATCH_UP` asks for is filled from the best of the
  past year, on its own clock, once a day until it has them, three specialties at once. Picks wait as `planned` finds; `updates.catch_ups` holds the claim. It writes
  through `service/drafting.service.ts`, which the morning's run shares. Its drafts do not count towards the six that make the morning wait.
- **The film.** The words' writer gives each scene its title, line, a sentence and an idea; one call a scene then draws it
  (`domain/film-drawing.ts`), asked once more with what was wrong. A scene that cannot be drawn keeps its words over a
  plain picture of ours (`stockScene`), and an update where only the film's words are refused goes without a film.
- **Models.** The words, their mending and their check are `careful` calls (`ai.md`), under five minutes each, and as long again if the usual model must step in; choosing and drawing use the usual model.
- **Mending.** The second reader reads the words before anything is drawn, and the writer mends once what it would not sign
  (`updates.mend`). The finished draft is then read again.
- **Touching up.** `service/touch-up.service.ts`: what that last reading still doubts, words on the drawings too, is put right once, line by line,
  at the places a doctor could reword (`updates.touch`), and kept only if a new reading of the whole finds less to doubt; a doubt whose words still
  stand is kept, seen again or not. It may bring in no number, and changes no bar, great number or wrong quiz answer. What is left is for the
  doctor. A draft that waits from before, or from while the model was down, is touched up by the catch-up's clock: once each (its `drafted` event
  says `tidied`), and never one that is live, sent back or reworded by a doctor.
- **No voice.** A film has music and words: after its title and line, a scene's sentence (`say`) flows onto the picture a few words at a
  time (`apps/learner/src/updates/film/flow.ts`), and the scene lasts as long as it takes to read (`sceneSeconds`).
- **Sources** (`adapters/news`): WHO, ICMR, the FDA (news and cancer approvals) and named journals through PubMed (each of the seven specialties
  has its own list, `PUBMED` in `sources.ts`). A
  paper is read in full where PubMed Central gives it to machines (about one new trial in ten on its first day), and by its abstract otherwise. A new
  source is code. An original a person cites may be at any public https address: private addresses are refused, a page is
  at most 8 MB and a PDF 30 MB. A PDF is parsed in the server's own process, which can hold other requests for a second or two; that is
  why only admins, the named sources, and the first doctor to open or ask about a signed-off update (its quoted addresses only, once a version) can start one.
- **Asking.** Rx (`ai`'s grounded ask) answers from the update's words and up to eight parts of its original
  (`domain/original.ts`, found by the question's words; read when an update is opened, once a version,
  `service/original.service.ts`). The two are asked at once and apart; the update's answer wins. One from the
  original is labelled as unchecked, and each of its lines must quote it, four words at least. 15 an India
  day, six a minute; a failure is given back. The answer goes to the asker only and is not kept.
- **Passing on.** No answer, or one that could not be kept as grounded: the question waits for a reviewing doctor under
  the ask's id (`service/questions.service.ts`). The asker can also send one. Five waiting at most, not counting those about an update that was withdrawn; the same words still
  waiting are one question. Only its asker sees it until it is answered; then everyone does, with no asker named.
- **Telling.** Every five minutes, 8 am to 10 pm India time, the admins with a phone are pushed one message for the
  questions not yet told of; if no push is taken they are tried again. The asker is pushed once, at the first answer.
- **Deleting an account** removes its saves, asks, questions and what it opened (`UpdatesEraser`).

- **Putting a line right** (ADR-0043). A claim to look at comes with the places that speak of it (`domain/places.ts`, over `updatePlaces` in contracts).
  The reviewing doctor's words make a new draft (`POST …/:id/words`), checked and read again from the start; ticks for the same doubt about the same words stand.
- **Corrections.** Publishing over a live version, the doctor says whether it was wrong, and what, in one line (the server refuses a publish that does not say). The line and the words that changed
  (`changesBetween`; none when more than 12 places did) stand on the update, and the list marks it for doctors who opened an earlier version until they open it again.
  Only what is published this way is told as corrected.

## In the app

`apps/learner/src/updates`: Today's row (`feed/UpdatesRow`, under the session), `/updates`, `/updates/:slug`, and for
admins Me → Updates to check (`/updates/review`). From 1120 wide the list stands beside the open update
(`packages/ui/src/updatesLayout.ts`). Today waits at most 1.5 s for the row once the plan is there; a row that comes
later appears the next time Today opens, so nothing moves under a finger. The film (`film/`) starts only by a tap, runs on its own clock. It stands still scene by scene with reduced motion. Its music and movement sound are ours, made by `tools/updates/film-sound.py`. Colours of drawings and the article's own type
sizes are `packages/tokens/src/updates.ts`, taken from the approved boards.

Admin connector: `docs/domains/ops.md`, the update tools.
