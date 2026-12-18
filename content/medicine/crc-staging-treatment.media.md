# Media plan: crc-staging-treatment (topic 2 of 2, ch. 81 Lower Gastrointestinal Cancers)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). No picture
placed, no video, no active lesson (chapter 81's lesson is in `crc-polyps-screening-genetics`).

- `h-crct-present`: none placed. A CT or barium "apple-core" stricture of the sigmoid would teach left-sided
  presentation; not searched within the chapter's 20-minute picture cap. Candidate for a later pass.
- `h-crct-stage`: none placed. A labelled pelvic MRI of rectal cancer with the circumferential resection margin would
  teach why MRI stages the rectum; not searched within the cap. Candidate for a later pass.
- `h-crct-treat`: none. Regimens and biomarker choices are lists and a trap; a picture would be decorative.
- `h-crct-anal`: none. A photo of an anal tumour would add little over the text and risks identifiability.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 81 (pages 636 to 642, the whole chapter range). No block-level pages, figure numbers
  or quotations. Written from knowledge of the chapter and the named guidelines; no book PDF.
- Scope: presentation by site, work-up, TNM, CEA, follow-up, adjuvant and rectal treatment, metastatic disease and
  biomarkers, MSI-high immunotherapy, anal cancer briefly. Cross-refers to topic 1 for tumour MMR testing.
- Tuning: 7 questions (at most 3 per section), 16 cards (3 to 5 per section), no lesson, no picture.

## Verify

1. 5-year survival by stage (I >90%, II 70-85%, III 50-80%, IV about 15%) are rounded teaching figures.
2. IDEA: 3 months CAPOX non-inferior for low-risk stage III (T1-3 N1); high-risk features for stage II as listed.
3. dMMR stage II: no adjuvant fluorouracil alone (NCCN/ESMO).
4. KEYNOTE-177 (pembrolizumab first-line MSI-H) and CheckMate 8HW (nivolumab-ipilimumab); dostarlimab in dMMR
   locally advanced rectal cancer (Cercek, NEJM 2022 and 2025 update): "every patient of a small trial" refers to the
   first reported cohort.
5. BRAF V600E: encorafenib-cetuximab with FOLFOX first-line (BREAKWATER, FDA accelerated approval Dec 2024).
6. Follow-up schedule (CEA every 3-6 months for 2 years then 6-monthly to 5 years; CT 6-12 monthly; colonoscopy at 1
   year, 3 years, then 5-yearly) against current NCCN/ASCO.
7. Liver metastasis resection 5-year survival "around 40%" and metastatic median survival "2.5 to 3 years" are
   rounded figures.
8. Anal cancer: ANCHOR trial (NEJM 2022) result; response assessment up to about 26 weeks (ACT II).
9. India block: PM-JAY covers colorectal cancer packages; biosimilar bevacizumab availability.

## Review (reviewer agent, 15 Dec 2026)

Fixed:
- `b-crct-rectal`: short-course radiation was "5 Gy in 5 fractions"; now 25 Gy in 5 fractions. TNT now stated as NCCN's
  preferred approach for most stage II-III rectal cancer, and dMMR rectal tumours start with a checkpoint inhibitor.
- `b-crct-msi`: dostarlimab wording made precise (6 months; complete clinical response in every patient who finished it
  in the phase 2 trial, Cercek NEJM 2022 and 2025); NCCN prefers checkpoint inhibitor first in dMMR rectal cancer.
- `b-crct-adjuvant`: stage II dMMR softened to "usually no adjuvant chemotherapy (T4 may still get oxaliplatin)" (NCCN);
  new item `i-dmmr3`: ATOMIC (atezolizumab + FOLFOX, stage III dMMR, DFS benefit, NEJM 2026).
Confirmed: IDEA 3 months CAPOX for T1-3 N1; KEYNOTE-177; CheckMate 8HW; BREAKWATER (FDA accelerated approval Dec 2024);
NCCN follow-up (CEA 3-6 monthly x2 y then 6-monthly to 5 y; CT 6-12 monthly; colonoscopy 1 y, 3 y, then 5-yearly);
ANCHOR (NEJM 2022); anal response assessed up to 26 weeks (ACT II). Survival figures kept as rounded teaching figures.
Still uncertain: whether NCCN has formally added atezolizumab-FOLFOX for stage III dMMR (worded "check current NCCN").
