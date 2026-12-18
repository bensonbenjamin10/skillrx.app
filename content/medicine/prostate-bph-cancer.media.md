# Media plan: prostate, BPH, PSA screening and prostate cancer (Harrison's 21e ch. 87, topic 1 of 1)

One topic for the chapter (pages 681 to 688, 8 pages). One picture placed, no video, one active lesson
(`b-pro-lesson`, the chapter's only lesson: a raised PSA through MRI, targeted biopsy and risk group to a plan).

- `h-pro-bph`: none. Zones and drug classes are prose and a table; a TURP photo or a uroflow trace would not teach
  more here.
- `h-pro-psa`: one picture, `b-pro-pirads-image` after `b-pro-mri-pearl`: PI-RADS 5 lesion on T2 and ADC with the
  fusion-biopsy contour. Teaches what MRI-first means: a dark T2 focus that restricts diffusion, then a targeted core.
- `h-pro-risk`: none placed. Wanted: H&E of Gleason pattern 3 vs 4 glands; searches timed out or returned reviews.
  The lesson carries the grade-to-risk decision.
- `h-pro-local`: none. Treatment choices are prose.
- `h-pro-advanced`: none. A PSMA PET or sclerotic bone scan picture could be added later; not found in time.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| prostate-pirads5-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13801398.1/diagnostics-16-03736-g002.webp | PI-RADS 5 prostate lesion on T2-weighted MRI and ADC map, contoured for fusion biopsy (Figure 2) | MRI: Diagnostics (Basel) 2026;16(22):3736, CC BY 4.0, via PMC | 52746ce07999122b8f9806da451c47869d43f10cb74b390fe07c339516fbef75 |

1600 × 536 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Source caption: PI-RADS 5 lesion
in the left anterior transition zone; A axial T2, B ADC map, C prostate and lesion contours for MRI-US fusion biopsy.
No brand visible in the image (the software is named only in the source caption, not in ours).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 87, `source.pages` the whole chapter, 681 to 688. Original writing; guidelines by name.
- One topic: BPH, screening, risk groups and advanced disease fit in 5 sections within budget.
- Tuning: 5 sections, 39 blocks, 9 questions (2, 2, 1, 1, 3), 19 cards (5, 5, 3, 1, 5), 1 picture, 1 lesson (4 steps).
- Prostatitis, covered briefly in the chapter, is named only as a cause of a raised PSA.

## Verify

1. AUA 2023: 5-ARI for prostate over 30 mL or PSA above 1.5; tadalafil 5 mg; IPSS bands 0-7, 8-19, 20-35.
2. PSA positive predictive values ("above 4 roughly a quarter, above 10 more than half"); PSA density 0.15 to 0.2.
3. USPSTF 2018 grades C (55-69) and D (70+).
4. EAU 2025 risk-adapted start ages 50 / 45 (family history, African descent) / 40 (BRCA2); MRI before biopsy;
   transperineal route preferred.
5. ERSPC "about a fifth" mortality reduction; PLCO contamination.
6. Risk groups simplified from NCCN (very low and favourable/unfavourable intermediate condensed).
7. proPSMA (Hofman, Lancet 2020): PSMA PET more accurate than conventional imaging.
8. ProtecT 15-year (Hamdy, NEJM 2023): low and similar prostate cancer mortality across arms.
9. ADT durations: 4-6 months unfavourable intermediate, 18-36 months high risk.
10. Castrate testosterone below 50 ng/dL; SOLO-style PARP (PROfound: olaparib in HRR-mutated mCRPC); VISION
    (Lu-177 PSMA-617); ALSYMPCA (radium-223, bone-only, no visceral disease).
11. Szmulewitz RZ et al. JCO 2018;36:1389-95: abiraterone 250 mg with low-fat meal vs 1,000 mg fasting.
12. Tata Memorial guideline source in the India block: confirm exact title; hospital series of late presentation in
    India stated qualitatively.
13. HERO (relugolix vs leuprolide): fewer major adverse cardiovascular events; written as "may carry less risk".
14. NICE NG234 (2023) cited for cord compression.

## Review (reviewer agent, 15 Dec 2026)

No factual errors found; no edits to the JSON.
Confirmed: AUA 2023 amendment (5-ARI for volume over 30 mL, PSA over 1.5 or palpable enlargement; tadalafil 5 mg;
IPSS bands); PSA PPV and density cut-offs; USPSTF 2018 C (55-69) and D (70+); EAU 2025 risk-adapted start 50 / 45
(family history, African descent) / 40 (BRCA2), MRI before biopsy, transperineal route preferred; ERSPC about 20%;
NCCN risk groups (simplified, accurate); proPSMA; ProtecT 15-year (Hamdy NEJM 2023); ADT 4-6 and 18-36 months;
castrate under 50 ng/dL; ARPIs in mHSPC (abiraterone, enzalutamide, apalutamide, darolutamide) and triplet with
docetaxel for high volume (PEACE-1, ARASENS); PROfound, VISION, ALSYMPCA; Szmulewitz JCO 2018; HERO MACE fewer with
relugolix; NICE NG234 (Sept 2023).
Still uncertain: item 12, exact title of the Tata Memorial guideline cited in the India cost block (kept generic).
