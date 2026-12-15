# Media plan: B12 and folate deficiency, tests, treatment and prevention (topic 2 of 2, Harrison's 21e ch. 99)

One line per level-1 section: the media it carries, or none and why. No pictures, no video, one active lesson
(`b-mdt-lesson`, the chapter's only lesson, closing the treatment section).

- `h-mdt-tests`: none. Levels and metabolites are tables and an algorithm; a picture of a lab report would teach
  nothing.
- `h-mdt-cause`: none. An endoscopic photo of atrophic body gastritis could teach the pale, thin mucosa with visible
  vessels, but none was looked for within the chapter's 20-minute picture cap (used on topic 1).
- `h-mdt-treat`: active lesson `b-mdt-lesson` (5 steps, 5 minutes): samples before treatment, sorting results,
  choosing the regimen, ordering the checks, and the 8-week review. Doing these in order teaches the sequence better
  than reading it. No picture: doses are a table.
- `h-mdt-prevent`: none. Fortification and risk groups are prose and a table; a fortified-rice packet would show a
  brand or logo.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 99, pages 766 to 775 (whole chapter). Original writing; guidelines named only.
- The brief named "BSH 2014/2024". The BSH 2014 guideline (Devalia, Hamilton, Molloy, Br J Haematol 2014;166:496-513)
  is cited for cut-offs and doses. No BSH 2024 B12 guideline could be identified from memory; NICE NG239 (March 2024)
  is cited for the 2024 position. Reviewer: confirm whether a BSH 2024 document exists and add it if so.
- Tuning: 4 sections, 39 blocks, 10 questions (3, 2, 3, 2), 17 cards (5, 4, 5, 3), 0 pictures, 1 lesson.

## Verify

1. BSH 2014: total B12 below 148 pmol/L (200 ng/L); serum folate below 7 nmol/L (3 µg/L); hydroxocobalamin 1 mg IM
   three times a week for 2 weeks then 3-monthly; neurological: alternate days until no further improvement, then
   2-monthly; folic acid 5 mg daily for 4 months.
2. NICE NG239 thresholds as written: total B12 below 180 ng/L deficient, 180 to 350 indeterminate; active B12 below
   25 pmol/L, 25 to 70 indeterminate; and its oral vs IM advice (the table row "Pernicious anaemia, no neurology,
   patient prefers tablets" may go beyond NICE: check, and reword to BSH/Cochrane if needed).
3. Anti-IF sensitivity "40 to 60%", specificity "above 95%"; anti-parietal cell "80 to 90%".
4. False-low B12 with myeloma; false-normal from anti-IF assay interference (BSH 2014 wording).
5. Response timeline: reticulocyte peak about day 7; Hb about 1 g/dL a week, normal by about 8 weeks; hypersegmented
   neutrophils clear in about 2 weeks; hypokalaemia in the first 48 hours.
6. Cochrane: Wang H et al., Cochrane Database Syst Rev 2018;3:CD004655 (oral vs IM).
7. BSG 2019 surveillance every 3 to 5 years in autoimmune gastritis.
8. ICMR-INDIAB-17: 101 million with diabetes (Anjana RM et al., Lancet Diabetes Endocrinol 2023;11:474-89).
9. Anaemia Mukt Bharat: pregnancy IFA with 500 µg folic acid daily; fortified rice (iron, folic acid, B12) through PDS,
   ICDS and PM POSHAN universal by 2024. Check the source line naming the ministry.
10. India injectables: cyanocobalamin and methylcobalamin commonly stocked, hydroxocobalamin less so; NLEM 2022 entry
    for vitamin B12 (which form it lists).
11. RCOG Green-top 68 (2016): 5 mg folic acid for women on antiepileptic drugs.

## Review (reviewer agent, 15 Dec 2026)

- BSH 2024: no BSH 2024 B12 guideline found; BSH 2014 plus NICE NG239 kept.
- 2 FIXED: NICE NG239 thresholds confirmed (total under 180 ng/L, 180 to 350 indeterminate; active under 25 pmol/L,
  25 to 70 indeterminate). NG239 1.5.3 offers lifelong IM B12 when autoimmune gastritis is the cause, so the oral
  row of `b-mdt-b12-doses`, `b-mdt-oral` and `q-mdt-oral` now present high-dose tablets as a fallback when injections
  are not possible (Cochrane 2018 evidence kept). NG239 1.4.1 tests anti-IF only when autoimmune gastritis is
  suspected; `b-mdt-cause-text` now attributes "test everyone" to BSH 2014 and adds the NICE position.
- 7 FIXED: BSG 2019 (Banks, Gut 2019;68:1545-75, PMC6709778) suggests baseline endoscopy with biopsies in pernicious
  anaemia from age 50, and 3-yearly surveillance for extensive atrophy or intestinal metaplasia; the "every 3 to 5
  years" claim and card `c-mdt-gastro` corrected; source renamed (not MAPS II).
- `q-mdt-ntd`: stem drug changed from valproate to lamotrigine (valproate is avoided in women who may conceive).
- 1, 3, 5, 6, 8, 9, 11 confirmed. Still uncertain: 4 (myeloma false-low), 10 (NLEM 2022 B12 form; no claim made).
