# Media plan: posterior pituitary, AVP deficiency, AVP resistance and polydipsia (ch. 381, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
(picture pass), no video, 1 active lesson (the chapter's only lesson).

- `h-nh-phys`: none. Physiology reads better as text; a hypothalamus-to-collecting-duct diagram would repeat it.
- `h-nh-causes`: 1 picture (picture pass, 18 Dec 2026), `b-nh-mri-img` after `b-nh-mri`: coronal and sagittal T1
  pituitary MRI with the posterior pituitary bright spot absent (arrows), in pregnancy and six months later.
- `h-nh-test`: none. The copeptin path is the algorithm `b-nh-algo`.
- `h-nh-tx`: active lesson `b-nh-lesson` (sort polyuria clues, choose and read the copeptin test, order the plan).

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| avp-def-pituitary-mri-bright-spot | https://pmc-oa-opendata.s3.amazonaws.com/PMC13595274.1/luag291f1.webp | Pituitary MRI: loss of the posterior pituitary bright spot in AVP deficiency (Figure 1) | MRI: JCEM Case Rep 2026;4(10):luag291, CC BY 4.0, via PMC | a4c3343f39288097f64c8c9ec61767b3ef36ea6c12c5449ae8e76a23ccd20e5c |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 381; `source.pages` 2918 to 2925 (whole chapter). One topic for an 8-page
  chapter.
- Overlap: `lytes-volume-water` (ch. 53) has a diabetes insipidus section; numbers here match it (3 L or 50 mL/kg,
  300 mOsm/kg, copeptin 21.4 and 4.9 pmol/L, deprivation stop at 3% weight or sodium above 145, rise over 50%,
  triphasic response). SIADH is not taught here; `b-nh-siad` points to `lytes-hyponatraemia`.
- Tuning: 4 sections, 33 blocks, 8 questions (2, 2, 2, 2), 16 cards (5, 4, 3, 4), 0 pictures, 1 lesson (4 steps,
  6 min).

## Verify

1. 2022 renaming statement (published jointly in several journals); harms from confusion with diabetes mellitus.
2. Copeptin: hypertonic saline cut-off 4.9 pmol/L, accuracy 96.5% vs 76.6% (Fenske NEJM 2018); arginine cut-off
   3.8 pmol/L at 60 minutes (Winzeler Lancet 2019); CARGOx (Refardt NEJM 2023) saline superior; baseline 21.4
   pmol/L for AVP resistance (Timper 2015).
3. Desmopressin doses (tablet 100 to 200 µg two or three times daily; melt 60 to 120 µg; nasal 10 to 20 µg;
   injection 1 to 2 µg).
4. Stalk thickness cut-off about 3 mm; repeat MRI interval for idiopathic AVP deficiency in the young.
5. AVPR2 share of congenital AVP resistance (about 90%); lithium the commonest acquired cause.
6. Gestational AVP deficiency association with pre-eclampsia and acute fatty liver of pregnancy.
7. India block: Indian Psychiatric Society bipolar guideline 2017 (Shah, Grover, Rao) advice on renal and thyroid
   monitoring on lithium.
8. Inpatient desmopressin omission harm: NHS England Patient Safety Alert (2016) as the basis of `b-nh-omit` (not
   cited in the block).

### Reviewer (15 Dec 2026)
- Confirmed: 2022 renaming (AVP deficiency / AVP resistance); Fenske NEJM 2018 saline copeptin >4.9 pmol/L, 96.5% vs 76.6%; Refardt NEJM 2023 (CARGOx) saline superior to arginine; Winzeler 2019 arginine 3.8 pmol/L at 60 min; Timper 2015 baseline ≥21.4 pmol/L; AVPR2 ~90%; gestational AVP deficiency with pre-eclampsia/AFLP. Glucagon-stimulated copeptin (Atila et al) is not mentioned in the note, so nothing to check against it. Consistent with lytes-volume-water.
- Fixed: "isolated hyponatraemia around day 7 is the commonest pattern" softened to "more common than the full triphasic pattern" (series vary; transient polyuria is at least as common).
