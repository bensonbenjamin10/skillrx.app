# Media plan: trials-survival-appraisal (topic 3 of 3, chapter 14 Methodology of Clinical Trials, Perez & Brady 8e, PDF pages 1200-1294)

Coverage map for the whole chapter: see trials-phases-designs.media.md. 2 pictures placed; 1 active lesson (the chapter's only one).

## Media per section

- `h-ts-km`: 1 picture placed (b-ts-km-img): published Kaplan-Meier panels with numbers at risk and censored counts, HRs and 10-year estimates. The worked KM table is our own data. Wanted later: a drawn step curve of the worked example (to draw).
- `h-ts-hr`: none; the HR-to-absolute table carries it. Wanted later: a drawn pair of crossing curves with the RMST area shaded (to draw).
- `h-ts-evidence`: 1 picture placed (b-ts-forest-img): forest plot with interaction P values, absolute benefit and RMST columns.
- `h-ts-appraise`: active lesson b-ts-lesson (constructed NI trial, clearly labelled as not real). No picture.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| km-port-hormone-ipd | https://pmc-oa-opendata.s3.amazonaws.com/PMC13637963.1/nihms-2208523-f0002.webp | Overall and metastasis-free survival with postoperative radiotherapy with or without hormone therapy, by pre-radiotherapy PSA, individual patient data meta-analysis (Figure 2) | Survival curves: Lancet 2026;407(10533):1059-1071, CC BY 4.0, via PMC | 4c8b07da54cc380e58d4003e2e3e4aba287cb6dfd121668c90e7ca6dbe5e3634 |
| forest-port-hormone-ipd | https://pmc-oa-opendata.s3.amazonaws.com/PMC13637963.1/nihms-2208523-f0003.webp | Forest plot of overall survival with hormone therapy added to postoperative radiotherapy, by subgroup, individual patient data meta-analysis (Figure 3) | Forest plot: Lancet 2026;407(10533):1059-1071, CC BY 4.0, via PMC | 83a7f7e7b29fbb33c0016029ee7099bf1dab5e4b147a1714483deec03ae947f9 |

Pictures checked: S3 json license_code "CC BY" (author manuscript, Kishan et al., MARCAP consortium); 1600 x 1452 and 1600 x 1397 px; looked at resized copies: real published charts, no faces, no brand or journal logo visible. No other note uses these sha256 values.

## Drafting notes (builder, 22 Dec 2026)

- Own words; the KM worked example (8 patients) and the HR-to-absolute table are my own numbers: 0.9^0.75 = 0.924, 0.7^0.75 = 0.765, 0.5^0.75 = 0.595; lesson 0.85^1.10 = 0.836, 0.85^1.37 = 0.800.
- Cross-refers hnla-definitive-crt (MACH-NC) by exact title.

## Verify

1. TROG 02.02 (Peters, JCO 2010): major-deviation plans, 2-year OS about 50% vs 70%.
2. RTOG 97-04 deviations and survival (Abrams, IJROBP 2012); RTOG 0529 atlas reduced variation (SWOG S0713 study); RTOG 1106 atlas did not.
3. EBCTCG 2011: 10-year any recurrence 35.0% to 19.3%; 15-year breast cancer death 25.2% to 21.4%; one death per four recurrences avoided.
4. MACH-NC 6.5% at 5 years (matches hnla-definitive-crt).
5. Soni et al. (JCO 2019): database vs RCT HR agreement little better than chance.
6. ESMO-MCBS v1.1 grades (A-C curative, 5-1 non-curative; A, 5 and 4 substantial).
7. CONSORT 2025: 30 items (Hopewell, published in BMJ, Lancet, JAMA, Nature Medicine, PLOS Medicine, April 2025).
8. I² thresholds (Higgins 2003 rough guide).
9. ISIS-2 Gemini/Libra subgroup example.
10. MARCAP IPD meta-analysis figures as read off the pictures: OS HR 0.87 (0.76-1.01); MFS HR 0.79; PSA interaction P 0.08 across four bands (paper's two-group split gives 0.02).

## Review (independent reviewer, 22 Dec 2026)

KM table, median (15 months), HR-to-absolute table (0.924, 0.765, 0.595; NNT 42, 16, 11) and lesson powers (0.836, 0.800) recalculated: correct. Both pictures re-downloaded: sha256 match, S3 licence "CC BY", looked at: captions and alt text match what is shown (all quoted HRs, CIs and interaction P values checked against the figures).
- Verify 1 confirmed and extended (Peters, JCO 2010, PubMed 20479390): major deficiencies in 12% of plans; 2-year OS 50% vs 70% (HR 1.99) and 2-year freedom from locoregional failure 54% vs 78% (HR 2.37); added to b-ts-rtqa. The 8e text's "20% decrease in OS" means 20 percentage points.
- Verify 6 corrected: ESMO-MCBS substantial benefit is grade A or B (curative) and 5 or 4 (non-curative) (ESMO-MCBS v1.1, Cherny, Ann Oncol 2017); b-ts-magnitude said "A".
- q-ts-subgroup: "one such result is expected" changed to the actual chance of at least one false positive among twelve tests (about 46%).
- b-ts-rtqa: "contouring is the largest single source" softened to "a large share" (the chapter's range is 13% to 83% across trials).
