# Media plan: lungrt-early-sbrt (topic 1 of 3, chapter 57 Lung Cancer, Perez & Brady 8e)

One line per level-1 section. 1 picture placed.

- `h-lsb-workup`: none. Staging tables and the EBUS station list carry it. Wanted later: a CC BY IASLC lymph node station map on CT.
- `h-lsb-evidence`: `b-lsb-plan-image`, a single-fraction peripheral SBRT plan with organ-at-risk goals (Front Oncol 2026, Figure 5).
- `h-lsb-dose`: none. The schedule table and mnemonic carry it. Wanted later: a diagram of the 2 cm no-fly zone around the proximal bronchial tree (we draw it).
- `h-lsb-technique`: none placed. Wanted later: a CC BY 4D CT ITV figure (MIP with GTV on each phase) and a CT of post-SBRT fibrosis versus recurrence.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| lung-sbrt-single-fraction-plan | https://pmc-oa-opendata.s3.amazonaws.com/PMC13533717.1/fonc-16-1933254-g005.webp | Single-fraction SBRT plan for peripheral NSCLC with organ-at-risk goals (Figure 5) | Plan: Front Oncol 2026;16:1933254, CC BY 4.0, via PMC | 6c3469ebed7ce63f62477fbb4eb567f5a31c914cd1bffc7ba10638a203fe5dd9 |

Licence checked in PMC13533717.1.json: license_code "CC BY". 1600 x 1578 px. The plan view shows a small planning-system icon in one corner but no product name.

## Drafting notes (builder, 21 Dec 2026)

- Source: Perez & Brady 8e chapter 57 (PDF pages 3577-3623), read once from the licensed text for coverage and emphasis; all prose, tables and structure are our own. Guidelines newer than the book decide the numbers.
- Coverage checked: epidemiology and screening (NLST, NELSON, USPSTF 2021), workup (CT, PET-CT, brain MRI, biopsy, molecular testing), mediastinal staging (EBUS/EUS stations, mediastinoscopy, when to skip), AJCC 8th T/N and IASLC 9th changes, JCOG0802, CALGB 140503, Indiana phase II (Timmerman 2006), RTOG 0236, JCOG 0403, SPACE, CHISEL, STARS/ROSEL pooled and revised STARS, RTOG 0618, VALOR/STABLE-MATES, RTOG 0915, RTOG 0813, HyTEC, HILUS, SUNSET, technique (4D CT, ITV, PTV, type B algorithms, CBCT), SBRT constraints, pneumonitis grading and treatment, post-SBRT fibrosis versus recurrence, I-SABR and immunotherapy trials.

## Verify

1. NELSON mortality reduction (about 24% in men; chapter gives 24%); USPSTF 2021 criteria (50 to 80, 20 pack-years, quit within 15 years).
2. Biopsy pneumothorax about 25%, chest drain about 5% (chapter figures).
3. IASLC 9th edition: N2a/N2b and M1c1/M1c2 split; T categories unchanged; T2b N0 = IIA.
4. RTOG 0236: 54 Gy in 3 (heterogeneity corrected; 60 Gy uncorrected), 3-year primary control about 98%, 3-year OS about 56%.
5. Indiana phase II: severe toxicity about 11 times higher for central tumours (Timmerman JCO 2006).
6. CHISEL: local control HR about 0.32 favouring SABR; overall survival also longer in the published report (the Perez chapter says OS differences were not significant; we wrote "and longer survival" - reviewer to confirm and soften if needed).
7. Revised STARS 5-year OS 87% (chapter figure).
8. RTOG 0813 MTD 12 Gy x 5, DLT about 7%.
9. HyTEC doses 43 Gy/3, 47 Gy/4, 50 Gy/5 (chapter figures, HyTEC 2021).
10. HILUS fatal toxicity about 13 to 15% (expanded HILUS 30/230 grade 5) and SUNSET grade 3 to 5 under 7% with 60 Gy in 8 and 120% hot-spot limit.
11. NCCN SBRT schedule table and the maximum point doses (cord 18 Gy/3, 30 Gy/5; oesophagus 27 Gy/3; plexus 24 Gy/3, 32 Gy/5; heart 30 Gy/3; airway 30 Gy/3; 105% of prescription for 5 fractions).
12. Lung V20 under 10% in RTOG 0236/0915 protocols.
13. Prednisolone about 1 mg/kg with 6 to 12 week taper (common practice, not a single guideline number).
14. I-SABR 4-year EFS 77% vs 53%; status of KEYNOTE-867, PACIFIC-4 and S1914 (we say only that none has made immunotherapy standard).
15. India: share of lung cancer patients given empirical anti-TB treatment before diagnosis ("often a quarter or more") - reviewer to check against Indian series (e.g. Noronha 2016 review, AIIMS and PGIMER series) and give a range with source, or soften.
