# Media plan: breast cancer risk, BRCA, screening and the breast lump (Harrison's 21e ch. 79, topic 1 of 2)

Chapter 79 is pages 611 to 625 (15 pages), split into two topics: this one (risk, genes, screening, diagnosis and
staging) and `breastca-subtypes-treatment`. One picture (18 Dec pass), no video, no active lesson (the chapter's one
lesson is in topic 2).

- `h-bcr-who`: none. Risk factors are a table; a picture would be decorative.
- `h-bcr-genes`: none. A pedigree diagram could help later (Decode-style redraw, autosomal dominant BRCA family);
  not drawn now.
- `h-bcr-screen`: picture `b-bcr-mammo-image` after `b-bcr-mammo` (18 Dec picture pass): MLO mammograms, spiculated masses beside a circumscribed oval cancer, CC BY 4.0. The CC view was not available in the same figure.
- `h-bcr-lump`: none placed. Wanted: ultrasound of an irregular, taller-than-wide hypoechoic mass with posterior
  shadowing beside a smooth fibroadenoma (Decode-style pair). The algorithm `b-bcr-algo` carries the workup.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| breast-mammogram-spiculated-mass | https://pmc-oa-opendata.s3.amazonaws.com/PMC12789837.1/cureus-0017-00000098937-i01.jpg | Mammography: irregular spiculated masses beside a circumscribed oval mass, MLO views (Figure 1) | Mammogram: Cureus 2025;17(12):e98937, CC BY 4.0, via PMC | 98e5f8121b77290c07b9b4d4f15367e6de2f600b26aa6f367f11ef8d5453ade8 |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 79; `source.pages` is the whole chapter, 611 to 625. Guidelines cited by name only.
- Tuning: 4 sections, 35 blocks, 8 questions (1, 2, 2, 3), 16 cards.
- Treatment, subtypes and metastatic disease are in `breastca-subtypes-treatment`; CDH1 links to `ugica-gastric`.

## Verify

1. GLOBOCAN 2022 India breast cancer: about 1.9 lakh new cases; commonest cancer in Indian women.
2. "About a decade younger": mean or median age at diagnosis in India late 40s (NCRP/hospital series); stage III
   to IV share at presentation ("most").
3. Gene risk figures to age 80: BRCA1 about 70% breast and about 40% ovarian; BRCA2 about 70% and about 15%
   (Kuchenbaecker JAMA 2017); PALB2 about 50%; CHEK2/ATM 20 to 30%.
4. NCCN testing criteria (2025): at 50 or under, triple-negative any age, male, ovarian, treatment-guiding. ASCO-SSO
   2024 also suggests testing all patients 65 or under; consider adding.
5. Carrier surveillance: MRI from 25, mammography from 30; RRSO 35 to 40 (BRCA1), 40 to 45 (BRCA2); RRM about 90%
   risk reduction; chemoprevention halves ER-positive incidence without mortality benefit.
6. USPSTF 2024: biennial mammography 40 to 74 (grade B).
7. NP-NCD (renamed from NPCDCS, 2023): CBE for women 30 to 65, every 5 years, at Ayushman Arogya Mandirs.
8. Mittra BMJ 2021;372:n256: downstaging; significant mortality reduction in women 50 and over, not overall.
9. Chest radiation screening: start 8 years after radiation or at 25, whichever later.
10. Mammography misses 10 to 15% of palpable cancers (range in sources up to 20%).
11. BI-RADS 3 malignancy 2% or less; BI-RADS 5 95% or more.
12. Combined OC: small transient excess risk (Mørch NEJM 2017); WHI estrogen-alone arm lowered incidence.

## Review (reviewer agent, 15 Dec 2026)

Confirmed:
- 1, 3, 5, 6: GLOBOCAN 2022; Kuchenbaecker JAMA 2017 (BRCA1 72%/44%, BRCA2 69%/17% to 80); NCCN high-risk 2025
  (MRI from 25, mammography from 30, RRSO 35 to 40 / 40 to 45); USPSTF 2024 biennial 40 to 74, grade B.
- 7: MoHFW Operational framework for common cancers (2016), Table 1: CBE, women 30 to 65, once in 5 years.
- 8: Mittra BMJ 2021: CBE every 2 years by primary health workers; about 30% mortality fall at 50+, not overall.
- 9: COG/NCCN: start 8 years after chest RT, not before 25 (MRI). 11: BI-RADS 5th ed. thresholds.
- 4: NCCN criteria as written; ASCO-SSO 2024 (test all at 65 or under) cited in q-bcr-brca, not added to the list.

Changed: "Most still present late" softened to "About half or more" (hospital series range about 50 to 70%).

Still uncertain: 2 (Indian mean age late 40s: hospital series, not NCRP population data).
