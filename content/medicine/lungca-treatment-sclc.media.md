# Media plan: lung cancer, driver genes, targeted therapy, immunotherapy and small cell (topic 2 of 2, Harrison's 21e ch. 78)

One line per level-1 section: the media it carries, or none and why. One picture placed, no video, one active lesson
(the only one in the chapter).

- `h-lct-biomarkers`: none. Drivers are a table; an NGS report or a gel would be decorative.
- `h-lct-early`: none. Stage-based choices are prose; an SBRT dose plan picture would not teach a decision.
- `h-lct-targeted`: the active lesson `b-lct-lesson` walks a never-smoking Indian woman from unproven anti-TB
  treatment through cytology with a cell block, waiting for drivers despite PD-L1 60%, to osimertinib. No picture.
- `h-lct-io`: none. Regimens and toxicity are prose; a rash photo would be non-specific.
- `h-lct-sclc`: one picture, `b-lct-sclc-histo` after `b-lct-sclc-ls`: H&E of small cell carcinoma with nuclear
  moulding. Teaches the look the text describes.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| lungca-sclc-histology | https://pmc-oa-opendata.s3.amazonaws.com/PMC13863866.1/omag243f2.webp | Small cell lung carcinoma histology: sheets of cells with nuclear moulding (Figure 2) | Histology: Oxf Med Case Reports 2026;2026(12):omag243, CC BY 4.0, via PMC | 84e2c0f11c8ba0e4ac6ed4622ac767364aa093bce13cda0d8d49a04d257916ef |

600 × 699 px (long side 699). Licence checked in the PMC open-data JSON: `license_code` "CC BY". Source caption:
"Histopathology showing tumour cells arranged in sheets or nests with nuclear moulding and frequent mitotic
figures." Same article as `oncemerg-svc-ct-sclc` (a different file).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 78, pages 594 to 610 (whole chapter). Original writing; guidelines by name only.
- Tuning: 5 sections, 39 blocks, 10 questions (2 per section), 20 cards (5, 4, 3, 4, 4), 1 picture, 1 lesson.
- Mesothelioma, carcinoid and other thoracic tumours in the chapter are left out to keep two topics in budget.

## Verify

1. Indian EGFR frequency: Chougule A et al. PLoS One 2013;8:e76164 (about 23% of 907); title shortened in sources.
2. Noronha V et al. J Clin Oncol 2020;38:124-36: gefitinib plus pemetrexed-carboplatin, OS benefit.
3. Driver frequencies in the table (ALK about 5%, ROS1 1 to 2%, BRAF 1 to 2%, MET ex14 about 3%, RET 1 to 2%) and
   drug lists (repotrectinib for ROS1; amivantamab plus lazertinib, MARIPOSA).
4. ADAURA OS benefit (2023); 3-year duration. ALINA (alectinib adjuvant, 2024). LAURA (2024).
5. PACIFIC 5-year OS (about 43% vs 33%). Adjuvant chemotherapy "about 5%" (LACE).
6. JCOG0802 and CALGB 140503: 2 cm or less, node-negative.
7. CROWN 5-year PFS for lorlatinib (about 60%).
8. ADRIATIC: durvalumab consolidation in limited-stage SCLC, "up to 2 years". Limited-stage 5-year survival
   "a quarter to a third".
9. Tarlatamab: FDA accelerated approval 2024; DeLLphi-304 (2025) OS benefit versus chemotherapy.
10. Immune colitis grade 3 = 7 or more stools a day over baseline (CTCAE); infliximab after 2 to 3 days.
