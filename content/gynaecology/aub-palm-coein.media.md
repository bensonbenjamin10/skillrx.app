# Media plan: abnormal uterine bleeding (Williams Gynecology, chapter 8)

- `h-aub-system`: none. Definitions and causes are two tables.
- `h-aub-workup`: none. The decision is taught by the algorithm `b-aub-algo`; a normal scan would be decorative.
- `h-aub-acute`: none. A regimen table and a walked case (`b-aub-case`).
- `h-aub-longterm`: none. Tables compare drugs and causes.
- `h-aub-surgery`: `b-aub-adeno-img`, ultrasound of diffuse adenomyosis (globular uterus, fan-shaped shadowing).

## Coverage map

Written from knowledge of the subject, not from the book's text.

| Teaching point | Where |
| --- | --- |
| Terms, limits of normal, old terms dropped | `b-aub-limits`, `b-aub-terms` |
| PALM-COEIN causes | `b-aub-palm`, `b-aub-ultrasound` |
| History, examination, tests; pregnancy and cervix first | `b-aub-firstvisit`, `b-aub-exclude` |
| Bleeding disorders | `b-aub-coag`, `b-aub-procedures`, `b-aub-case` |
| Ultrasound, saline sonography, hysteroscopy, MRI | `b-aub-imaging` |
| Endometrial sampling, postmenopausal bleeding | `b-aub-sample`, `b-aub-how`, `b-aub-blind` |
| Acute bleeding | `b-aub-resus` to `b-aub-case` |
| Chronic drug treatment, hyperplasia, iron | `b-aub-drugs` to `b-aub-iron` |
| Polyps, fibroids, adenomyosis, ablation, hysterectomy | `h-aub-surgery` |
| Fibroid pathology, degeneration, fibroids in pregnancy | left out: chapter 9 (Pelvic Mass) note |
| Endometrial cancer staging and treatment | left out: chapter 33 (Endometrial Cancer) note |
| Prepubertal bleeding | left out: chapter 14 (Pediatric Gynecology) note |

## Verify

Reviewed 25 Dec 2026 by a second agent. "Read" means the page was opened; the rest is marked open at that review.

Confirmed (read):
- Acute regimens (ACOG Committee Opinion 557 table): conjugated oestrogen 25 mg IV every 4 to 6 h for 24 h; 35 microgram pill three times a day for 7 days; medroxyprogesterone 20 mg three times a day for 7 days; tranexamic acid 1.3 g oral every 8 h for 5 days or 10 mg/kg IV, at most 600 mg; Foley balloon 30 mL; contraindications.
- Postmenopausal bleeding, ACOG April 2026 (Healio report; the ACOG paper itself was not opened): ultrasound and biopsy together; the four conditions for leaving out the biopsy.
- ICMR workflow, December 2025 edition: tranexamic acid doses, 7 g/dL, over 12 mm, 40 mg a day, ormeloxifene listed (no dose given).
- Hyperplasia (RCOG/BSGE 67): under 5% in 20 years, 6 months' treatment, 6-monthly and 3-monthly biopsies, up to 43% with concurrent cancer.
- Ormeloxifene 60 mg twice a week for 12 weeks, then weekly for 12 weeks (study in PMC3879867, not a guideline).
- Picture: sha256, CC BY 4.0 licence and caption match the article.

Corrected or added:
- "Once a day for 3 weeks" after medroxyprogesterone removed: it is not in the ACOG table.
- Tranexamic acid with a combined pill: the US label bars the pair (Lysteda label). Added to the table, the case and the summary.
- Atypical hyperplasia: ovaries as well as tubes after the menopause; biopsies go on every 6 to 12 months.
- Leuprolide doses added (table in PMC10416181). Atrophy named as the usual cause of postmenopausal bleeding.

open at that review (agree with the reviewer's own knowledge, no source opened):
1. FIGO regularity limits by age.
2. Prevalence of bleeding disorders (1 in 5 adolescents, 1 in 8 women).
3. NICE NG88 indications and the 4-day limit.
4. Relugolix response and 24-month limit; ulipristal status by country.
5. MoHFW 2022 hysterectomy guidelines (existence and year).
6. Fluid deficit limits; MRI junctional zone 12 mm.
7. FOGSI recommendations (read by the builder only); ACOG document titles.

### Source check, 25 Dec 2026 (open-access full text through Europe PMC)

This section gives the current state of every item marked "open at that review" above. "Confirmed" means the cited paper, often a review quoting the guideline, states the figure.

1. Confirmed: FIGO regularity limits by age (PMC10952771).
2. CORRECTED: bleeding disorders in adolescents, 1 in 5 (PMC12465311) to 39% in a meta-analysis (PMC13813044). The 1 in 8 for women is UNCHECKED.
3. Confirmed: NICE first choice of the LNG-IUS (PMC7695235). The 4-day limit for tranexamic acid is UNCHECKED (4 to 5 days in PMC12948155).
4. Ulipristal: withdrawn in Canada, restricted in Europe, confirmed (PMC13164208). Relugolix works in well over half (87.7% of those who stayed on it for a year, PMC9665945); the figure of 7 in 10 and the 24-month label limit are UNCHECKED.
5. MoHFW hysterectomy guidelines exist (PMC10765271). CORRECTED: the year was removed, as PMC13541132 gives 2023.
6. Confirmed: fluid deficit 1,000 and 2,500 mL (PMC12825701, PMC13707086); junctional zone 12 mm (PMC13817972).
7. CORRECTED: FOGSI advises endometrial sampling from 40 years (PMC12431704), added to the India block. Its choice of first drug and the ACOG titles are UNCHECKED.

Fact check 25 Dec 2026: confirmed tranexamic acid 1 g three times a day for up to 4 days, maximum 4 g (NHS Scotland formularies); relugolix combination limited to 24 months in the US (PMC10201285, PMC13281669).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| aub-adenomyosis-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC13395283.1/uaag029f1.jpg | Ultrasound of diffuse adenomyosis with venetian blind shadowing (Figure 1) | Scan: BJR Case Rep 2026;12(4):uaag029, CC BY 4.0, via PMC | 0bf74f202720948d757b98b370a6be93ab6fb2c2dd1e8d2f914dbc98c5efd2bb |
