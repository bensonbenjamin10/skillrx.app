# Surgery and OBGYN notes: status, 25 Dec 2026

- **What:** notes for Bailey & Love 28e (`content/surgery`), Williams Obstetrics 26e (`content/obstetrics`) and Williams
  Gynecology 4e (`content/gynaecology`), written without the books at Benson's request (25 Dec 2026).
- **Done:** wave 1, 24 notes (PR 266). Wave 2, 22 notes (PR 273). Wave 3, 25 notes and the books' contents files (PR 280). Waves 4
  and 5, 67 notes (PR 283). Wave 6, 43 lighter notes. Then obstetrics 7 and 8, two notes. 183 in all, over 204 of the 206 chapters. Each built, then reviewed and
  source-checked by a different agent.
- **No note of its own:** gynaecology 7 (ectopic) and 37 (molar disease), taught in the obstetrics notes. Obstetrics 7 and 8 were written later the same
  day, on Benson's request, as `embryo-development-milestones` and `teratol-drugs-in-pregnancy` (safe prescribing).
- **Brief, plan and tools:** project shared files, `content/chapter-maps/surg-obgyn-run/` (`BRIEF.md`, `PLAN.md`, `epmc.py`).
  `PLAN.md` lists all waves by chapter.
- **Pages:** every page is the placeholder 1. Chapter lists are from public listings, not the print.
- **On staging (25 Dec 2026, 21:17 IST):** the three books (`pagesVerified: false`, Obstetrics before Gynecology), all 139 pictures, the
  three contents (68, 46 and 92 chapters) and all 181 notes as drafts (obstetrics 57, gynaecology 36, surgery 88). All 181 were published on staging from the
  admin account that evening; the two notes for obstetrics 7 and 8 were loaded as drafts later (23:10 IST). The contents went in by SQL on Benson's instruction ("Use sql if needed"), not through the connector card: one transaction,
  checked against the reviewed files, one audit row per book with `via` and trace id `sql-contents-import-20261225`. Production was not touched.
- **Before publishing:** Benson reads the notes; items marked UNCHECKED in each `.media.md` are still open. All are listed in
  `2026-12-25-surgery-obgyn-unverified-facts.md`, doses and safety facts first.
- **Medicine notes our reviewers think are out of date (not edited):** `cestode-cysticercosis-hydatid` (WHO 2025: albendazole alone for
  CE2/CE3b cysts of 5 cm or less), `amoeba-amoebiasis` (cites an ICMR title not on ICMR's list), `net-gep-neuroendocrine` (carcinoid
  crisis: vasopressor first, 2026 consensus), `platelet-itp` (ASH 2026), `aorta-aneurysm-dissection` (0.5 cm growth in 6 months),
  `ibd-treatment` (rotavirus vaccine after anti-TNF), `hiv-diagnosis-monitoring` (last infant test 3 months after breastfeeding, NACO 2024).
  Also `avh-prevention` (a hepatitis E vaccine was approved in India in August 2025, not for pregnancy) and lung cysts in
  `cestode-cysticercosis-hydatid` (WHO 2025: no albendazole before surgery).
- **Fact check (25 Dec 2026, night):** Part 1 of the unverified list was checked against sources; 27 notes corrected, results in
  `2026-12-25-surgery-obgyn-fact-check.md`. The corrected notes go to staging as drafts over the live ones; doctors see them once Benson
  publishes. Benson settled plain lignocaine at 3 mg/kg everywhere, and indomethacin for preterm labour to 32 weeks, short courses only.
- **Bailey & Love in hand (25 Dec 2026):** all 88 surgery notes checked against the print; corrections, open choices, missing topics and next steps in
  `2026-12-26-bailey-love-book-check.md`.
