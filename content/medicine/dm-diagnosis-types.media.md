# Media plan: dm-diagnosis-types (topic 1 of 2: diagnosis, classification and pathophysiology of diabetes)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed (open licence, CC BY), no video, no active lesson (the chapter's one lesson is in `dm-type2-treatment`).

- `h-dmd-diagnose`: none. Diagnostic cut-offs are numbers and read best as the table `b-dmd-criteria`; a picture of an
  OGTT or a meter would be decorative.
- `h-dmd-types`: one picture. `b-dmd-fcpd-image`, after `b-dmd-india-fcpd`: plain axial CT with large calculi along
  the pancreas (arrow) in fibrocalculous pancreatic diabetes. Why: "pancreatic calculi" is the sign that makes the
  diagnosis, and a learner should see how dense and large they are. A plain abdominal X-ray would be ideal; no
  open-licence one was found in the time cap.
- `h-dmd-patho`: one picture. `b-dmd-an-image`, after `b-dmd-an-pearl`: acanthosis nigricans on the back of the
  neck. Why: a sign doctors must recognise on sight as a marker of hyperinsulinaemia. The source patient had a
  probable insulin receptor disorder (Rabson-Mendenhall); the caption says so and gives the common cause. Only the
  back of the head and neck are shown; no face.
- `h-dmd-india`: none. Prevalence and phenotype are numbers and concepts; a map of state prevalence would help but no
  open-licence ICMR-INDIAB map was found in the time cap.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| dm-fcpd-pancreatic-calculi-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12499759.1/medi-104-e44613-g002.jpg | Plain CT: multiple pancreatic calcifications in fibrocalculous pancreatic diabetes (Figure 2) | CT: Medicine (Baltimore) 2025;104(40):e44613, CC BY 4.0, via PMC | f99b862aaf269d2c43a6e4ec23e2d07f15f09884d2404d800dffa42a313eba42 |
| dm-acanthosis-nigricans-neck | https://pmc-oa-opendata.s3.amazonaws.com/PMC13695952.1/omag199f1.webp | Severe acanthosis nigricans of the neck (Figure 1) | Photo: Oxf Med Case Reports 2026;2026(10):omag199, CC BY 4.0, via PMC | f51e735b8344337ed4ec4b5f895b33aed0105d3e448a70730c48a2843a06f697 |

Licences checked on the PMC open-data JSON: both `license_code` "CC BY". Sizes 800 x 480 and 1600 x 2533. No names,
brands or faces visible. Rejected: PMC13815597 generalised acanthosis (panel B shows the lower face); PMC13246354
type A insulin resistance composite (699 px wide, panels too small).

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 403 (pages 3094 to 3103, the whole chapter range). Written in our own words; no
  block-level pages, figures or quotations. Guidelines: ADA Standards of Care 2026, RSSDI 2022, ISPAD 2022 monogenic
  diabetes, MoHFW GDM 2018, ICMR-INDIAB.
- Split: topic 1 here (diagnosis, screening, GDM diagnosis, classification incl. MODY, LADA, FCPD, secondary causes,
  insulin secretion and action, type 1 and type 2 pathogenesis, Indian epidemiology and phenotype); topic 2
  `dm-type2-treatment` (targets, drug choice, insulin, hypoglycaemia, sick days, Indian practice). DKA and HHS are in
  `diabetic-ketoacidosis` (ch 405), not repeated here.
- Tuning: 4 sections, 48 blocks, 9 questions (3, 3, 2, 1), 16 cards (5, 5, 3, 3). Warm-up: `q-dmd-confirm`,
  `q-dmd-mody`.

## Verify

1. ADA 2026 cut-offs and screening: universal screening from 35; BMI 23 for Asian people; prediabetes HbA1c 5.7 to
   6.4%; screening every 3 years after a normal result; people with HIV and on high-risk drugs included.
2. NFHS-5: anaemia in women 15 to 49 "about 57%"; beta-thalassaemia trait common in western and northern India.
3. NP-NCD: screening of adults 30 and over with random capillary glucose, confirmed by venous plasma glucose.
4. MoHFW 2018 GDM: DIPSI 75 g non-fasting, 2 h 140 mg/dL; test at first visit and again at 24 to 28 weeks.
5. Teplizumab: median delay of about 2 to 3 years in stage 2 (TN-10); approval age 8 and over.
6. "More than half of new type 1 diabetes starts in adults" (ADA/EASD 2021 type 1 consensus wording).
7. C-peptide cut-offs 200 and 600 pmol/L (ADA/EASD 2021 type 1 consensus).
8. GCK range "about 100 to 145 mg/dL" fasting and HbA1c rarely above 7.5% (ISPAD 2022 gives 5.4 to 8.3 mmol/L).
9. FCPD: SPINK1 association; high pancreatic cancer risk; declining prevalence. Sources named generally.
10. IDF "type 5 diabetes" recognition, April 2025 (IDF World Diabetes Congress, Bangkok).
11. ICMR-INDIAB figures: 11.4%, 15.3%, 28.6%, 39.5%, 35.5%; about 101 and 136 million in 2021; about 113,000
    participants; highest in Goa, Puducherry, Kerala.
12. INSPIRED clusters (Anjana RM et al., BMJ Open Diabetes Res Care 2020): SIDD more common than in Europeans.
13. Asian Indian waist cut-offs 90 cm men, 80 cm women (2009 consensus); check for a 2025 Indian obesity consensus
    that changes them.
14. HLA: DR3-DQ2 and DR4-DQ8, DQB1*0602 protective; "about half the genetic risk" in HLA.

## Verify: reviewer (15 Dec 2026)

- 1, 3, 4, 7: confirmed (ADA Standards of Care 2026 sections 2 and 15; NP-NCD operational guidelines; MoHFW GDM 2018;
  ADA/EASD 2021 type 1 consensus: C-peptide below 200 / above 600 pmol/L, 3 years or more after diagnosis).
- 2: NFHS-5 anaemia in women 15 to 49 is 57.0%: confirmed.
- 5: teplizumab TN-10 median delay about 2 years, about 2.7 years on extended follow-up; FDA approval age 8 and over: confirmed.
- 8: ISPAD 2022 GCK fasting 5.4 to 8.3 mmol/L (97 to 150 mg/dL), HbA1c 5.6 to 7.6%: text is within this.
- 10: IDF type 5 diabetes, April 2025, Bangkok: confirmed.
- 11: ICMR-INDIAB (Anjana RM et al., Lancet Diabetes Endocrinol 2023;11:474-89): 113,043 participants, 11.4%, 15.3%,
  28.6%, 39.5%, 35.5%, 101 and 136 million, Goa/Puducherry/Kerala highest: confirmed.
- 13: FIXED. Added the 2025 Indian consensus (Misra A et al., Revised definition of obesity in Asian Indians living in
  India, Lancet Diabetes Endocrinol 2025; PMID 39814628): BMI 23 or more is obesity, stage 1 and stage 2 by abdominal
  adiposity and organ or functional effects. 2009 waist cut-offs (90/80 cm) kept; still uncertain whether the 2025
  paper restates them exactly.
- 6, 9, 12, 14: consistent with standard sources (ADA/EASD 2021 type 1 consensus; Mohan V tropical pancreatitis
  reviews; Anjana RM INSPIRED 2020); not individually re-verified online.
- Consistency with `diabetic-ketoacidosis`: no conflict (DKA criteria and euglycaemic DKA are only referred to here).
