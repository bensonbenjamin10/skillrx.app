# Daily updates: where it stands (25 Dec 2026)

- **What:** "New in Medicine" on Today, See all, one update with drawings, an animation or a film, save, ask Rx or a
  reviewing doctor; the admin's check; and an engine that finds, writes, draws and checks drafts. LEDGER R1-272,
  ADR-0038, `docs/domains/updates.md`.
- **Boards:** https://claude.ai/artifact/H9EnyGoUbJen4rcce2kkJ7, approved by Benson 25 Dec 2026, 1:26 pm IST, with "keep the design language, the colours and the
  way the article was presented" at 1:27 pm. The canvas is private: Benson must set its sharing before anyone else can
  open it. The generator is in the shared files folder, `skillrx/design/daily-updates/gen.py`.
- **Drafts ready for sign-off:** three in `content/updates/`: WHO's sepsis guideline, the FDA's teclistamab approval and
  the PEITHO-3 trial. Each quote was found word for word in the original on 25 Dec 2026. None is published.
- **Review:** done by a different agent on 25 Dec 2026; what it found is fixed and listed in the LEDGER row.

## Since then (25 Dec 2026)

- Merged as PR 265 and live. PR 269: drafts in `content/updates/` load by themselves after a deploy.
- Benson, 3:16 pm IST: go live, and build automatic answers with escalation to an admin, a faculty role later. Built as
  LEDGER R1-273, ADR-0039; merged as PR 270.
- The engine is on since 3:46 pm IST. Its first real run read 47 documents and chose two. One held no recommendation to
  write from; the other (Lancet, oseltamivir in critical illness) was written twice and refused because its address was longer than
  64 characters. Fixed, and the engine is now told every length limit and given its refused answer to mend, and what comes to nothing is logged (`UPDATE_NOT_WRITTEN`). It is offered again on the next day's run.

## Needs Benson

1. Read each of the three drafts beside its original, and publish or send back: Me → Updates to check
   (https://app.skillrx.app/updates/review). The checking doctor's name is shown to every reader.
2. Read the engine's first drafts closely: it is new with the real model. `UPDATES_SPECIALTIES` (default general-medicine) says for whom it writes.
3. Questions come to the admins until there is a faculty role. The push needs the phone app with notifications on.
4. The next store build must include `react-native-svg`. The web has it already.

## Not in this version

Camera video, generated photographs, NICE and CDSCO (no feed a machine may read), a daily notification.
Next, as Benson set out: live and recorded classes, then topic discussions.

## 25 Dec, 16:10 IST: "the updates are not showing"

Nothing was published yet, and the account signed in on the web was not an admin, so `/updates/review` sent it to Today
without a word. That page now says it is for reviewing doctors, which number (last four digits) is signed in, and offers
Sign out. The role is read again each time the page or the Me menu opens. Benson chose to review with the admin number,
so `ADMIN_PHONES` is unchanged. The three drafts are for General Medicine (one also General Surgery): once published
they show on Today only to doctors who study those, so not on the admin account, which is set to Radiation Oncology.

## 25 Dec, evening IST: livelier updates, with sound (R1-276, ADR-0041)

- Benson, 4:08 pm: the animation was sluggish, no sound or music, make it more vibrant. The animation is fixed in PR 271. The
  mock-up of a film with music and voice, a number to keep, a true chart and a quick check was approved at 4:13 pm:
  https://claude.ai/artifact/ErowUkdWWZM4g5Xx5ZTZU3 (private: Benson must set its sharing). Its source is in the shared
  files folder, `skillrx/updates/livelier-mock-up.html`.
- 4:15 pm: remake the three loaded updates in that style, and start Radiation Oncology, General Surgery, and Obstetrics &
  Gynaecology. The three are remade in `content/updates/` and take the place of the waiting drafts at the first start
  after the deploy. The specialties are switched on by `UPDATES_SPECIALTIES` on the server.
- Still true: nothing reaches a learner before Benson signs it off, and no picture is an AI-made clinical photograph.
- The sepsis film says less than the mock-up did, because the review found lines the guideline does not support ("do not keep
  pouring fluid", "the lungs for oedema", the struck-out 30). It now also says who it is not for.
- Listen for on a real iPhone: the music's volume under Rx, and "Music off".
- Benson published the three in their first form at 4:06 to 4:10 pm IST, before the films were merged. The film versions therefore come as
  corrections that wait in Updates to check; the live ones stand until they are signed off.
- First runs for the new specialties, 25 Dec: Radiation Oncology 2 drafts, General Surgery 2, Obstetrics and Gynaecology 1. Their doubted lines
  were fair but too many (3 to 10 each), so the engine now mends its own words once before it draws (R1-290). Drafts written before that keep theirs.
- 7:17 pm IST: Benson did not like the voice over the films: music alone, with text that flows. Done in R1-291; the voice's code is gone.
- 7:16 pm: Benson chose to keep the meningioma, liver SBRT and amniocentesis updates live while corrected versions come to Updates to check (R1-291,
  `content/updates/*.correction.json`). They need Benson's sign-off.
- 7:19 pm: Benson said yes to three next steps: the engine reads the full paper where it is free, the reviewing doctor can fix a marked line, and
  doctors see what was corrected and when.
- The first of the three is R1-292. The boards for the other two (Fix the words; Corrected on, and "Corrected since you read it") are at the foot of
  the updates canvas, https://claude.ai/artifact/H9EnyGoUbJen4rcce2kkJ7 (private: Benson must set its sharing), and were
  approved by Benson at 8:06 pm IST. Built as R1-293 (ADR-0043).
- 26 Dec, 12:20 am IST: Benson wants the three new specialties (Anaesthesiology, Paediatrics, Orthopaedics) written with the suggested model,
  gemini-4-neon, to see how it feels before the others move to it. R1-300: `GEMINI_CAREFUL_MODEL` on the server is used for the words, their
  mending and their check; films and drawings stay on gemini-3.8-flash. As the setting is one for all specialties, the morning runs use it too
  until it is unset. The specialties themselves come with R1-299 (another thread).
- 26 Dec, morning: R1-299 and R1-300 are live, and gemini-4-neon answers (a write takes about two minutes, a check about one). The first run wrote for
  the new specialties. WHO's store refused the sepsis guideline (403), which cost two of them one update each: R1-311 gives such a place to
  the next best document. Next: Benson reads the new drafts and says how Neon feels; then decide whether it stays, and for whom.
- 26 Dec, 5:46 am: the same morning, deploys of other merges stopped the engine three times in the middle of a run (Medicine twice, Paediatrics once, its
  draft nearly done), each leaving the day locked for 30 minutes. R1-311 also makes a run say every minute that it is at work, and one silent for five minutes is taken over. Until it is live, a merge
  that deploys core between 5 and 6:30 am IST costs a specialty its morning.
- 26 Dec, 6:50 am: R1-311 is live (PR 304). Neon left three drafts, each read against its original with no mistakes found: neuraxial or general anaesthesia
  (Anaesthesiology), WHO's sepsis guideline for children and the CORDMILK trial (Paediatrics); Orthopaedics had nothing worth writing. Real cost with
  Neon: about $0.90 to $2.30 an update, more than first estimated. Benson has been asked: keep Neon with lighter writing, as it is, or back to Flash.
  Still with Benson: signing these off, and the meningioma and liver SBRT corrections.
- 26 Dec, 10:25 am: Benson chose to keep Neon as it is, for all seven specialties. `GEMINI_CAREFUL_MODEL` stays gemini-4-neon; the writing instructions do not change.
- By 10:25 am the same day Benson had signed off all three Neon drafts and the meningioma and liver SBRT corrections (amniocentesis on 25 Dec): 11 updates are live and none wait.
  Next for this feature: no sign-offs owed; `react-native-svg` and `expo-asset` go in the next
  store build, and the films' music is still to be heard on a real iPhone. After it come live and recorded classes, then topic discussions.
- 26 Dec, 11:50 am: Benson wants up to 10 strong updates in each of the seven specialties, counting those live (first said 10 to 15). R1-320 (ADR-0048): a
  catch-up over the past year, started by `UPDATES_CATCH_UP` on core. Order: one specialty first, its drafts read against their papers, then the other six.
- 26 Dec, 12:35 pm: R1-320 is merged and live (PR 320). Orthopaedics' papers of the past year are gathered, but nothing is chosen or written: Google has refused
  every Gemini call with "You exceeded your current quota, please check your plan and billing details" since about 10:30 am, on both models (Ask Rx too; search's
  embeddings still answer). Benson has been asked to check the account. `UPDATES_CATCH_UP` is empty meanwhile, so the day's ten tries are not used up.
  When `check_ai` answers: set it to `orthopaedics:10`, read those drafts against their papers, then `:10` for all seven.
- 26 Dec, 1:05 pm: Benson wants Claude as the backup, Gemini preferred (R1-321, ADR-0049). `ANTHROPIC_API_KEY` is on core as `REPLACE_ME` (counts as unset)
  for Benson to replace. Benson then agreed to the same behind Ask Rx, with the privacy page and terms changed first (R1-321's
  PR 324 changes them; R1-322 follows once they are live).

**26 Dec, 1:50 pm IST.** #324 is live, privacy page and terms with it. Benson's Anthropic key is set and in use, but Anthropic answers 400 "credit balance is too low", and Google still answers 429 and 503. Benson was asked to add credit. `UPDATES_CATCH_UP` is set empty, so the day's 10 pauses are not used up; when credit is in, set it to `orthopaedics:10` on core (a deploy starts it), read the drafts, then the other six.

**26 Dec, 4 pm IST.** Gemini answers again (Benson, 2:24 pm). Orthopaedics is written: 10 drafts, read against their papers, sent to Benson to sign off; about $13 in all (Gemini 4 Neon $10.6, Flash $2.6). `UPDATES_CATCH_UP` now names all seven at 10; about 49 drafts to come, roughly $65. Next: read each specialty's drafts against `updates.finds.text`, send Benson the review links one specialty at a time. The Anthropic account still has no credit, so the backup cannot answer yet.

**26 Dec, 10:40 UTC.** R1-323 (PR 334): the engine rewords the lines its last reading still doubts (`updates.touch`), new drafts and waiting ones alike, once each. After it is live: re-read Orthopaedics 6 to 10 (SOLARIO, RACER-Knee, retatrutide, SUPER-FIN, SCIENCE), then the other six specialties as they finish. Benson signs every one.
