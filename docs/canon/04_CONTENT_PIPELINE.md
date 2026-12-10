# 04 — Content pipeline

Books and images are licensed by Benson's legal team (D-13). The pipeline follows the Medico PG notes system (D-23).

1. **Map:** the reference textbook becomes a curriculum map (book → part → chapter → topic, with objectives); each
   exam's syllabus is weighted onto it.
2. **Draft:** a batch job turns each topic's source pages into a note of typed blocks (07_LEARNING_MODEL), plus
   cards, in-note questions with per-option analysis, and trap blocks, through the AI port. Learners never see
   book pages. Per-run caps and cost logs.
3. **Review:** a stronger model reviews every note; errors go back once with the reason.
4. **Pictures:** real images first (open sources with licence recorded); wrong or missing diagrams redrawn as
   Decode-style schematics; decorative pictures removed; every picture checked on a contact sheet.
5. **Sign-off:** a named doctor approves before publish; reviewer and sources recorded on the item (D-19 open: who).
6. **Publish** through the console's guarded writer: dry run, apply, readback. Versions kept; nothing edited in place.
7. **Reports:** a learner's report on a note or question is answered by the autonomous review (Medico ADR-0031).
