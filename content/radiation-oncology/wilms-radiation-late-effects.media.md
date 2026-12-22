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

## Reviewer check (independent reviewer, 22 Dec 2026)

Chapter 91 read once from Drive (copy deleted). Coverage map in wilms-staging-cog.media.md checked against the chapter's sub-headings: complete.

Confirmed or corrected, with sources:
- Item 1, COG whole abdomen: **10.5 Gy in 7 x 1.5 Gy** confirmed (AREN0532 protocol Table 16.1b and section 16.5; Kalapurakal IJROBP 2010, NWTS-4/5 peritoneal implants). AREN0532 also gives **21 Gy** for diffuse unresectable peritoneal implants: added. Kidney rule corrected: the protocol keeps the remaining kidney at or below 14.4 Gy and asks for a kidney block only when the whole-abdomen or liver dose would exceed 14.4 Gy (the 8e footnote's ">10 Gy" wording is looser). Fixed in b-wtr-wai, b-wtr-cog, algorithm, q-wtr-spill, c-wtr-wai.
- Item 2, gross residual boost: AREN0532 section 16.4.4 says **10.8 Gy** after flank or whole abdomen; the 8e table rounds to 10 Gy. Note now gives 10.8 Gy and says so.
- Item 4: AREN0532 adds age rules now in b-wtr-mets: whole lung 10.5 Gy under 12 months; brain 21.6 + 10.8 Gy under 16 years, 30.6 Gy from 16; bone 30.6 Gy from 16. Liver: RT for every liver metastasis (even after complete response) unless a solitary lesion was resected with clear margins at diagnosis; whole liver 19.8 Gy if diffuse, else lesion + 2 cm. Fixed (the old "not completely resected" was wrong).
- Item 5: para-aortic chain when nodes are positive confirmed (AREN0532 16.4: whole chain, crus to bottom of L5).
- Whole-abdomen dose for diffuse anaplasia and rhabdoid: the AREN0321 dose was not verified; the algorithm now says follow the protocol and cites Dome et al. JNCCN 2021 (keep the whole abdomen near 10 Gy, especially in infants).
- Item 8, UMBRELLA (van den Heuvel-Eibrink, Nat Rev Urol 2017, Tables 4-5): flank 14.4/1.8 IR, 25.2/1.8 HR (stage II only for diffuse anaplasia); whole abdomen 15/1.5 IR, 19.5/1.5 HR; IR multiple residual peritoneal deposits +4.5/1.5 (=19.5 Gy); **10.8 Gy boost for residual tumour at the time of RT in IR and HR** (the 8e text says HR only; note corrected in table, q-wtr-umbrella and c-wtr-umb); WLI 12/1.5 IR, 15/1.5 HR; no boost to resected nodes. Caption fixed (whole abdomen is 1.5 Gy fractions, not 1.8). Age rule: the 8e text says 12 Gy whole abdomen **under 2 years**; the 2017 paper does not give it, but a UK network protocol following UMBRELLA (University Hospitals Birmingham, v6.6, 2026) uses the same under-2 cut-off for lower fraction sizes. Note now says "under 2 years". The full UMBRELLA protocol text was not seen.
- Item 11, COG LTFU v6 (Oct 2023, sections 73 and 86): breast screening (yearly mammography + MRI from age 25 or 8 years after RT, whichever is later) applies after **any** chest RT; 10 Gy or more is listed as a higher-risk factor, not a cut-off. Colorectal screening applies after **any** abdominal, pelvic or spinal RT, from age 30 or 5 years after RT (colonoscopy every 5 years or multitarget stool DNA every 3 years); 20 Gy or more is a higher-risk factor. The draft's "about 20 Gy threshold; 10.8 Gy flank is below this" was wrong: fixed in b-wtr-follow.
- Item 7: Kalapurakal IJROBP 2019;103:28-37 confirmed from the chapter reference list.
- Item 12, India: the ACT clinic is at **Tata Memorial Centre** (since 1991; Prasad, JCO Glob Oncol 2022), not AIIMS. AIIMS New Delhi runs a paediatric cancer survivor clinic in its Department of Pediatrics (Seth, IJMR 2017). Fixed; "cobalt adequate for 10.8 Gy" and "lung IMRT at TMC" softened to general statements.
