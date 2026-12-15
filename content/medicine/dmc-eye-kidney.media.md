# Media plan: diabetic retinopathy and diabetic kidney disease (ch. 405, topic 2 of 3)

Chapter 405 holds `diabetic-ketoacidosis` (order 1), this topic (order 2) and `dmc-nerve-foot-heart` (order 3).
2 pictures placed, no video, no active lesson (the chapter's one lesson is in `dmc-nerve-foot-heart`).

- `h-dmce-mech`: none. Mechanisms and trials are ideas; the screening schedule is a table. A pathway diagram would
  repeat the text.
- `h-dmce-retina`: two pictures.
  1. `b-dmce-npdr-image`, after `b-dmce-dr-table`: severe NPDR with hard exudates and macular oedema, both eyes
     (photo). Teaches what hard exudates, blot haemorrhages and microaneurysms look like. The lower panel shows
     silicone oil droplets; the caption says so, so no one reads them as retinopathy.
  2. `b-dmce-pdr-image`, after `b-dmce-worsening`: wide-field fundus series of PDR, regression after treatment with
     laser scars, then new vessels returning after rapid glucose lowering (photo). Teaches new vessels, PRP scars and
     early worsening in one figure.
- `h-dmce-eye-care`: none. Treatments are a table; a photo of an injection or a laser would be decorative.
- `h-dmce-kidney`: none placed. A Kimmelstiel-Wilson nodule (PAS) micrograph would teach; none with a CC BY licence
  was found within the time cap. Wanted later, after `b-dmce-dkd-path` (kind: micrograph).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| dmc-npdr-hard-exudates | https://pmc-oa-opendata.s3.amazonaws.com/PMC11893202.1/cureus-0017-00000078715-i02.jpg | Fundus photographs: severe non-proliferative diabetic retinopathy with hard exudates and macular oedema (Figure 2) | Fundus: Cureus 2025;17(2):e78715, CC BY 4.0, via PMC | 4c614615f997526d686460bbe7579e9609f93054454386abcceac8fc2e908fc6 |
| dmc-pdr-early-worsening | https://pmc-oa-opendata.s3.amazonaws.com/PMC13000520.1/gr1.jpg | Wide-field fundus photographs: proliferative diabetic retinopathy, regression and early worsening (Figure 1) | Fundus: Am J Ophthalmol Case Rep 2026;42:102562, CC BY 4.0, via PMC | b7f1f2799e819148e89ce4d05aa00c0fdb8138b0d16fd64747076a296514e130 |

Sizes: 750 x 1109 and 790 x 753. Licences read from each article's PMC S3 .json: `license_code` "CC BY".

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 405; `source.pages` is the whole chapter, 3120 to 3128. No block-level pages,
  figure numbers or quotations. Written from knowledge of the chapter and the named guidelines; no book PDF.
- Scope: mechanisms, screening schedule, retinopathy and DKD. Neuropathy, foot and cardiovascular risk are topic 3.
  CKD staging, eGFR, and the drug trials and doses are in `ckd-staging-progression` (cross-referred in
  `b-dmce-dkd-what`; the pillars table here agrees with it: SGLT2i eGFR 20 or more, finerenone eGFR 25 or more with
  UACR 30 mg/g or more, metformin stop below 30).
- `topic.order` is 2 because `diabetic-ketoacidosis` already holds order 1 in chapter 405.
- Tuning: 4 sections, 39 blocks, 8 questions (2 per section), 17 cards (4, 5, 3, 5), 2 pictures.

## Verify

1. ADA 2026 eye screening wording: type 1 within 5 years, type 2 at diagnosis; every 1 to 2 years if no retinopathy
   and good control; pregnancy before conception or first trimester, each trimester and 1 year postpartum.
2. Fenofibrate row: FIELD, ACCORD-Eye and LENS (2024) and whether ADA 2026 now names fenofibrate.
3. "About half of severe NPDR eyes become proliferative within a year" (ETDRS figure, about 50% at 1 year for
   severe NPDR; 75% for very severe).
4. DCCT "about three quarters" (76%) reduction in new retinopathy; UKPDS "about a quarter" (25%) microvascular.
5. SMART India figures: any DR about 12.5%, sight-threatening about 4% among people with diabetes, and the
   citation (Raman R et al, Lancet Glob Health 2022).
6. Indian CKD Registry: diabetic nephropathy about 31% of CKD (Rajapurkar 2012).
7. ICMR-INDIAB 2023: 101 million with diabetes.
8. DKD "a third to two fifths of people with diabetes"; albuminuria after "about 5 to 15 years" in type 1.
9. "Generic SGLT2 inhibitors widely available in India at low cost" (dapagliflozin and empagliflozin generics).
10. Metformin "up to a fifth" B12 deficiency is in topic 3; checked for consistency only.

## Review (reviewer agent, 15 Dec 2026)

Checked against ADA Standards of Care 2026 section 12 (recs 12.3 to 12.8, 12.14 and adjunctive-therapy text), ADA 2026
section 11, KDIGO 2022 diabetes in CKD (still current: the KDIGO 2026 update is a public-review draft, not final, per
kdigo.org/guidelines/diabetes-ckd), AAO PPP/ICO grading, FLOW, FIDELIO/FIGARO.

Fixed:
- Type 1 eye screening: ADA 2026 rec 12.3 says an initial exam **5 years after onset**, not "within 5 years". Changed
  in the screening table, summary, card 4 and the question 2 memory cue.
- DKD frequency: ADA gives CKD in about 20 to 40% of people with diabetes; "a third to two fifths" changed to "a fifth
  to two fifths".
- Fenofibrate row: ADA 2026 (text, not a graded recommendation) says it may slow progression, particularly with early
  retinopathy and dyslipidaemia; wording changed from "established retinopathy, high triglycerides".

Confirmed: 1 (type 2 at diagnosis; 1 to 2 years if none and at goal; pregnancy schedule; GDM needs none; AI with
referral pathway); 2 (FIELD, ACCORD-Eye, LENS 2024); 3 (ETDRS); 4 (DCCT 76%, UKPDS 25%); 5 (SMART India, Raman,
Lancet Glob Health 2022); 6 (Rajapurkar 2012, 31%); 7 (ICMR-INDIAB 101 million); aspirin not contraindicated (rec
12.14); KDIGO 2022 SGLT2i eGFR 20 or more, finerenone eGFR 25 or more with normal K and UACR 30 or more, metformin
1 g at 30 to 44 and stop below 30, sodium under 2 g, protein 0.8 g/kg; consistent with ckd-staging-progression and
dm-type2-treatment. Item 9 (generic SGLT2i in India) left as written: generics launched 2025 after patent expiry.
