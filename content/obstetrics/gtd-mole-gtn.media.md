# Media plan: Hydatidiform mole and GTN: evacuation, hCG and chemotherapy (Williams Obstetrics 26e, chapter 13, note 1)

- `h-gt-mole`: `b-gt-spec`, a complete mole after evacuation; `b-gt-scan`, a complete mole on transvaginal scan.
- `h-gt-evac`: none. Steps are a list, follow-up is a table.
- `h-gt-gtn`: `b-gt-lesson`, an active lesson: stage, score and treat one woman.
- `h-gt-high`: none. The regimen is a table.

## Coverage map

- Genetics, pathology, p57, presentation, scan, hook effect, mole with a twin -> `h-gt-mole`
- Preparation, evacuation, cysts, hysterectomy, anti-D, hCG follow-up, contraception -> `h-gt-evac`
- GTN criteria, work-up, stage and score, low-risk treatment -> `h-gt-gtn`
- EMA-CO, ultra-high risk, brain spread, surgery, PSTT and ETT, false hCG, later pregnancy -> `h-gt-high`
- Placental site nodule -> left out: rare, for pathologists

## Verify

Checked while building, 25 Dec 2026:
- FIGO 2025 update, full text (PMC12411817): GTN rates, evacuation, oxytocin, follow-up (one month; 6 months), criteria, stage and score, low-risk regimens, resistance about 30%, scores 5 to 6, EMA-CO doses, ultra-high-risk induction, methotrexate 1 g/m2, PSTT and ETT, 48 months, 12 months of follow-up, Rh immunoglobulin for all, no routine second curettage.
- Mole with a twin: live birth 46.5%, GTN about a third (PMC12951261). Two-sperm complete moles 10 to 20% (PMC12385901).
- UK oxytocin advice, contraception and IUD: NHS Scotland guideline 423, which cites RCOG 38. It also reports a newer UK rule: a complete mole normal within 56 days needs one more normal test at 4 weeks only. The table gives both.
- FOGSI anti-D: agrees with obsh-resuscitation-transfusion.

Review, 25 Dec 2026 (second agent):
- Corrected: FIGO 2021 asked for 6 months after a complete mole, as FIGO 2025 does (PMC9298230, PMC12411817). The note said 3 months for 2018 and 2021; the 2018 claim could not be checked and was removed.
- Added: newer UK rule. Complete mole normal within 56 days needs one more normal test 4 weeks later (Sheffield Trophoblastic Disease Centre web page; study of 17,424 women, PMC12041671).
- Confirmed: RCOG 2020 rows (PDF of Green-top 38); FIGO 2025 on anti-D, oxytocin, cannula, second curettage, low-risk doses, EMA-CO, gentle start, 48 months; twin live birth 40 to 60% (FIGO 2021); score table (PMC9978730).
- Size row: papers print "3 to 4" and "5 or more"; "3 to under 5" means the same.
- Pictures: both files downloaded, sha256 match, CC BY 4.0, captions fit, no names or dates on them.
- UNCHECKED: actinomycin D cap of 2 mg; about 3 consolidation cycles of EMA-CO; earlier menopause and late leukaemia; thyroid storm preparation; cysts shrinking in 2 to 4 months; pituitary hCG falling on the pill; donor eggs in NLRP7 disease; FOGSI anti-D wording for moles.
- Fact check 25 Dec 2026: confirmed actinomycin D pulse at most 2 mg (GOG-0275 protocol); 2 to 3 more EMA-CO cycles once hCG is normal (NCCN, as quoted in PMC12998656), 4 for liver or brain spread (FIGO, PMC12411817); beta-blocker, antithyroid drug and iodine before evacuation (PMC10718378, PMC4697247); FOGSI 2022 wording: none needed for a complete mole, but give it if histology will be late, 150 micrograms before 20 weeks or 300 if that is not available.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| gtd-complete-mole-specimen | https://pmc-oa-opendata.s3.amazonaws.com/PMC12346673.1/diagnostics-15-01953-g001.jpg | Macroscopic appearance of complete hydatidiform mole (Figure 1) | Photo: Diagnostics (Basel) 2025;15(15):1953, CC BY 4.0, via PMC | 16dfd0f239044984b78d4dc37f9038ab229c326cf71a6a5d2937c03675c4ae7a |
| gtd-complete-mole-tvs | https://pmc-oa-opendata.s3.amazonaws.com/PMC11044943.1/pocusj-09-16621-g001.jpg | Complete hydatidiform mole, transvaginal ultrasound (Figure 1) | Scan: POCUS J 2024;9(1):9-10, CC BY 4.0, via PMC | de94382d3f988fe668557571513f598f6796389e305b3f681dcc01633483e3c5 |
