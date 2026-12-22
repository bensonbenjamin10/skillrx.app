# Media plan: wilms-radiation-late-effects (topic 2 of 2, chapter 91 Wilms Tumor, Perez & Brady 8e)

Coverage map for the whole chapter: see wilms-staging-cog.media.md (T2 rows: RT guidelines, timing, dose, volume, IMRT for lung and liver, late effects, UMBRELLA RT, AREN2231/AREN1921 RT).

## Media per level-1 section

1 picture placed.

- `h-wtr-ind`: none. Tables carry the doses. Wanted later: a CC BY DRR of a flank field covering the whole vertebral width, and a whole-abdomen field with femoral head blocks.
- `h-wtr-tech`: 1 placed (b-wtr-vmat-image, after b-wtr-imrt): whole-lung 12 Gy in 8 fractions, VMAT vs AP-PA dose distributions (case report; age of patient not stated in the caption). Algorithm b-wtr-alg is our own.
- `h-wtr-siop`: none. The UMBRELLA table carries it.
- `h-wtr-late`: none. Table carries it.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| wli-vmat-vs-appa | https://pmc-oa-opendata.s3.amazonaws.com/PMC6717977.1/13256_2019_2209_Fig2_HTML.jpg | Whole-lung irradiation dose, VMAT versus AP-PA (Figure 2) | Scan: J Med Case Rep 2019;13:277, CC BY 4.0, via PMC | 08800372abe995e56a6a17825e2329bedd3d2221dd1535d66378d4c01255a014 |

778 x 566 px, licence_code "CC BY" in the PMC S3 JSON. No face, no brand.

## Drafting notes (builder, 22 Dec 2026)

- Source: Perez & Brady 8e ch 91. Own words; the COG dose table, metastatic-site table, UMBRELLA table, late-effects table and the algorithm are our own layouts.
- Cross-refers "Wilms tumour: biology, anaplasia, staging and the COG and SIOP treatment approaches" for staging.

## Verify

1. COG fractionation: flank 10.8 Gy in 6 x 1.8 Gy; 19.8 Gy in 11 x 1.8 Gy; whole abdomen 10.5 Gy in 7 x 1.5 Gy (the chapter gives only "about 10 Gy" and the >10 Gy kidney-shielding rule; 10.5 Gy/1.5 Gy is from the AREN0532/0533 protocols, from knowledge).
2. Gross residual boost: chapter Table 91.5 note says 10 Gy; COG protocols use 10.8 Gy. Note says "about 10.8 Gy".
3. Infants: 19.8 Gy indications drop to 10.8 Gy at 12 months or younger; whole-abdomen not above 10 Gy in infants (chapter).
4. Metastatic doses from chapter Table 91.5: WLI 12 Gy/8; whole liver 19.8 Gy/11; brain 30.6 Gy/17 or 21.6 + 10.8 Gy; bone 25.2 Gy + 3 cm; unresected nodes 19.8 Gy; relapse 12.6-18 Gy (<12 months), 21.6 Gy, boost 9 Gy. "Or focal with margin" for liver is from COG practice, not the chapter.
5. Flank target: chapter says PTV = tumour bed (preoperative kidney and tumour) + 1 cm. Inclusion of the para-aortic chain when nodes are involved is from COG protocols (knowledge); verify wording.
6. Timing: by day 9, no later than day 14; delay >=10 days with more abdominal relapse mainly in UH; NWTS-3/4 FH mean delay 10.9 days, 59% between day 8 and 12. SIOP 2 to 4 weeks. Week-6 delay for stage IV lung (AREN2231, AREN1921).
7. Kalapurakal lung IMRT trial: 20 patients, PTV 4D minimum-intensity lung + 1 cm, median 15 Gy, no pneumonitis at 2 years; citation given as IJROBP 2019 (check year/journal).
8. UMBRELLA doses (chapter): flank 14.4 Gy IR, 25.2 Gy HR; HR residual boost 10.8 Gy; WAI 12 Gy in infants "<2 years" (chapter wording; protocol may say under 1 year: check), 15 Gy IR, 19.5 Gy HR; IR macroscopic peritoneal deposits 19.5 Gy; WLI 12 Gy/8 IR, 15 Gy/10 HR; no boost to resected nodes. Note says "the youngest children" for 12 Gy to avoid the age doubt.
9. Older SIOP doses 15 Gy and 30 Gy (SIOP-9, 93-01); WT2001 14.4 Gy + about 10 Gy boost; local-only recurrence 1-3% (chapter).
10. Late effects (chapter): scoliosis 8/46/63% by dose band; CHF 4.4% at 20 years, 17.4% after relapse doxorubicin; ESRD 74/36/7/0.6%; SMN 1.6% at 15 years, SIR 1.43 per 10 Gy; breast cancer about 15% by 40 after WLI (Lange 2014); pregnancy outcomes worse above 25 Gy flank; CCSS 35-year: 34.1% grade 3-5, SMN 6.1%, obstruction 8.1%, POI 7.3%, HF 4.0%, kidney failure 2.4%; POI RR 13.1 (WART <=20 Gy) vs 36.5 (>20 Gy); doxorubicin >250 mg/m2 about 5-fold HF.
11. Follow-up: breast screening (yearly MRI + mammography from 25 or 8 years after RT) and colorectal screening threshold (about 20 Gy abdominal/pelvic in COG LTFU v6) from knowledge: check against COG LTFU version 6 (2023) and IGHG.
12. India block: AIIMS "After Completion of Therapy (ACT)" clinic name; TMC survivorship clinic; cobalt adequate for 10.8 Gy (practice statement).
13. Book vs newer: chapter cites COG LTFU version 5.0; notes cite version 6 (2023).
