# Media plan: anal-imrt-response (topic 2 of 2, chapter 68 Anal Cancer, Perez & Brady 8e)

One line per level-1 section. 1 picture placed. The chapter's coverage map is in anal-staging-chemoradiation.media.md.

- `h-anal-dose`: none. Dose table carries it.
- `h-anal-imrt`: b-anal-adaptive-plan, scheduled vs adapted anal IMRT plans (bowel dose and inguinal node coverage), CC BY, Cancers (Basel) 2025. Wanted later: a CC BY axial contouring atlas figure (RTOG or AGITG elective CTV at the inguinal and mesorectal levels); not found as CC BY in the time cap.
- `h-anal-response`: none. Algorithm carries it. Wanted later: CC BY clinical/MRI images of slow regression at 11 and 26 weeks.
- `h-anal-tox`: none. A perineal dermatitis photograph would teach; none found as CC BY without identifying features in the time cap.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| anal-imrt-adaptive-plan | https://pmc-oa-opendata.s3.amazonaws.com/PMC12346617.1/cancers-17-02478-g001.jpg | Scheduled versus adapted anal cancer IMRT plans: bowel dose and inguinal node coverage (Figure 1) | Plan: Cancers (Basel) 2025;17(15):2478, CC BY 4.0, via PMC | 76eadf5f2935e215f9058401385d824c9ab4281e6e4dfb7b837522d8c967e6f0 |

Licence checked from PMC12346617.1.json: license_code "CC BY". 798 x 328 px (long side over 640). Looked at: four CT panels with dose wash and planning-goal panels; no faces, no vendor name visible.

## Drafting notes (builder, 21 Dec 2026)

- Source: Perez & Brady 8e chapter 68, read once in context (not saved); own words, own tables.
- Newer than the book: PLATO ACT4 (Gilbert, Lancet Oncol 2025) and ACT5 6-month results (Hawkins, ASCO GI 2026 abstract); the book calls both ongoing. Dose table from RTOG 0529 protocol (book gives only 50.4-54 Gy). UK 28-fraction doses from PLATO/UK practice.
- Book discrepancy: the chapter's RTOG 0529 paragraph mixes end points (it states grade 3+ GI/GU fell from 85% to 73%, which matches the grade 2+ haematological figures). We used Kachnic 2013 figures and said so in b-anal-0529-book-note.

## Verify

1. RTOG 0529 (Kachnic IJROBP 2013;86:27-33): 52 evaluable; grade 2+ GI/GU 77%; grade 3+ dermatological 23 vs 49%; grade 3+ GI 22 vs 36% (some summaries say 21%); grade 2+ haematological 73 vs 85%; most plans needed revision at pre-treatment review (81% quoted from memory, so the block says "most"). Long-term 5-year LRF 16%, OS 76%, DFS 70% (chapter).
2. RTOG 0529 dose-painting doses by stage (protocol, from knowledge): T2N0 50.4/28 primary, 42/28 elective; T3-4 or N+ 54/30, nodes 50.4 (3 cm or less) or 54 (over 3 cm), elective 45/30.
3. UK doses: 50.4/28 small primary, 53.2/28 large or N+, 40/28 elective, involved nodes 50.4/53.2 by size (from knowledge of UK practice and ACT5 control arm): check against the UK national anal IMRT guidance.
4. PLATO ACT4: 160 randomised 2:1, 41.4/23 vs 50.4/28 with MMC + capecitabine; 6-month cCR 92 vs 87%; grade 3+ 35 vs 46% (ASCO Post summary of Gilbert, Lancet Oncol 2025). 3-year LRF awaited.
5. PLATO ACT5: 459, 53.2 / 58.8 / 61.6 Gy in 28; 6-month CR 72.7 / 70.3 / 63.6%; grade 3-4 acute 55 / 54 / 52% (CancerNetwork summary of Hawkins, JCO 2026;44 suppl abstract 1).
6. DECREASE (EA2182) dose: the chapter says 36 Gy; the block does not give a number.
7. Overall time: potential doubling time about 4 days (chapter); RTOG association with local failure, no association in ACT I (chapter).
8. ACT II response timing: 52/71/78% at 11/18/26 weeks; 151/209 (72%); 5-year OS 87 vs 46% (Glynne-Jones, Lancet Oncol 2017;18:347-356, PMC5337624). Checked by builder.
9. Elective inguinal RT: French CORS-03 series 181 patients, 2% vs 16%, 12% for T1-2 (chapter calls it a 2010 French publication; we cite Ortholan IJROBP 2012;82:1988: check year); TROG 99.02 12.5% isolated inguinal (chapter; citation year from knowledge).
10. OAR limits: bladder, genitalia, femoral head V40/V44 from a PMC table of RTOG 0529-style limits (PMC4175819); femoral V30 50% and small bowel V35 150 cm³ / V45 20 cm³ / none over 50 Gy from knowledge of the protocol: check. Small-bowel V25-V40 secondary analysis figures from the chapter.
11. Target volumes: CTV margins, 7 mm vessel expansion, inguinal borders, ischioanal fossa difference, PTV 5-7 mm vs 1 cm (chapter, RTOG/AGITG atlases).
12. NCCN follow-up intervals: DRE/inguinal every 3-6 months for 5 years; anoscopy every 6-12 months for 3 years; yearly CT for 3 years for T3-4 or N+ (from knowledge of NCCN): check current version.
13. Salvage APR 5-year survival 30-50% (chapter).
14. Pelvic fracture 14% vs 7.5% (chapter; attributed to Baxter, JAMA 2005;294:2587: check the anal-cancer figures belong to that paper).
15. CTCAE v5 radiation dermatitis grade wording (paraphrased).
16. India: TMH capecitabine-MMC series, 226 patients, 72% stage III, median 45 Gy/25, 2-year RFS 82%, OS 85%, grade 3-4 skin 21.4% (ESMO Asia 2020 abstract 106P; cited by congress and abstract number only).
17. Proton pilot: 25 patients; grade 3+ GI 36% vs 21% in RTOG 0529 (chapter).

## Reviewer check (independent reviewer, 21 Dec 2026)

- Item 1 (RTOG 0529, Kachnic 2013, PMC3619011, checked): 63 accrued, 52 evaluable; grade 2+ GI/GU 77%; grade 3+ GI **21%** vs 36% (builder had 22%: fixed in block and q-anal-0529); grade 3+ dermatological 23 vs 49%; grade 2+ haematological 73 vs 85%; **81% needed re-planning** at pre-treatment review (now stated). Long-term 5-year LRF 16%, OS 76%, DFS 70% (chapter).
- Item 10 (OAR): RTOG 0529 table 1 (PMC3619011): small and large bowel V30 <200 cc, V35 <150 cc, V45 <20 cc; bladder 35/40/50 Gy at 50/35/5%; femoral heads 30/40/44; iliac crest 30/40/50; genitalia 20/30/40. Removed the unsupported "nothing above 50 Gy", added V30 and an iliac crest row. Small-bowel secondary analysis (Olsen 2017) figures match the chapter.
- Item 3 (UK doses): confirmed on RCR anal radiotherapy dose-fractionation 4th edition and RCR VMAT/IMRT anal guidance 2024: T1-2 N0 50.4/28, elective 40/28; T3-4 or N+ 53.2/28, nodes <3 cm 50.4/28, >3 cm 53.2/28. Neither names 41.4 Gy/23 yet: dose-table row for T1 N0 reworded so it does not claim guideline status.
- Item 8 (ACT II timing): PMC5337624 checked; time points are from the start of chemoradiation; 52/71/78%; 151/209; OS 87 vs 46%.
- Item 9: Ortholan 2012 confirmed as the chapter's own reference (the chapter text says "2010"); TROG 99.02 is Matthews, Radiother Oncol 2011;98:93-98 (q-anal-eni reference says IJROBP: corrected).
- Item 14: Baxter JAMA 2005 is the chapter's reference for the 14% vs 7.5% anal figures.
- Items 4-5 (PLATO ACT4/ACT5): publications exist (Lancet Oncol 2025 ACT4; ACT5 reported); numbers not re-checked (web-fetch budget ran out). Still uncertain.
- Originality: b-anal-late "graded only 1 to 2 but socially disabling" tracked the book; rewritten. Volume and sim blocks restate atlas facts in own words.
