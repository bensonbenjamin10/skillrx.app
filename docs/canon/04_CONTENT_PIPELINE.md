# 04 — Content pipeline

Books and images are licensed by Benson's legal team (D-13). The pipeline follows the Medico PG notes system (D-23).

1. **Map:** the reference textbook becomes a curriculum map (book → part → chapter → topic, with objectives); each
   exam's syllabus is weighted onto it.
2. **Draft:** a batch job turns each topic's source pages into a note of typed blocks (07_LEARNING_MODEL), plus
   cards, in-note questions with per-option analysis, and trap blocks, through the AI port. Learners never see
   book pages. Per-run caps and cost logs. The brief is `docs/agents/content-drafting.md`, versioned with the
   contract (ADR-0008 §11): a schema change and its prompt change land in one PR.
   **Media plan:** for each section the drafter says whether a picture, labelled picture or video range teaches it
   better than prose, and writes the block or a `media-slot` with a brief; rarely, an active lesson of our own steps
   where doing it teaches better than reading it (ADR-0012). Amounts follow `content/tuning.json`
   (`docs/agents/content-media.md`). Media is part of the note from day one, not an attachment.
3. **Review:** a stronger model reviews every note, and its media plan (missing media where the book relies on a
   picture, decorative media, alt text that does not describe, labels that do not match); errors go back once with
   the reason. Then a **consistency pass** over each chapter (one fact said one way, no contradictions or repeats
   between topics) and a **question-bank cross-check** against Medico's bank (read-only); a disagreement is listed
   for the signing doctor, never settled by copying a key.
4. **Pictures and video:** real images first (open sources with licence recorded; non-commercial and no-derivatives
   licences only with Benson's permission, ADR-0011); wrong or missing diagrams redrawn as Decode-style schematics;
   simulated teaching images where no real one can be had (ADR-0010); decorative pictures removed; every picture
   checked on a contact sheet (`pnpm content:sheet`). Video from our own recordings or good YouTube videos (played in YouTube's player, never rehosted, with our
   own reviewed transcript). Every slot is filled or removed before sign-off.
5. **Sign-off:** a named doctor approves the words and the media together (the hash pins both) before publish; reviewer and sources recorded on the item (D-19 open: who).
6. **Publish** through the console's guarded writer: dry run, apply, readback (the live note's hash is the one signed). Versions kept; nothing edited in place.
7. **Reports:** a learner's report on a note or question is answered by the autonomous review (Medico ADR-0031).
