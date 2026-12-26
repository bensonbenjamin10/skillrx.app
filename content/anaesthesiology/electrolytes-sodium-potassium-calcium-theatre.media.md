# Media plan: Sodium, potassium, calcium and magnesium around surgery (Morgan & Mikhail 7e, chapter 49)

- `h-ly-water`: MRI of osmotic demyelination after `b-ly-ods`.
- `h-ly-pot`: ECGs of low potassium, high potassium, and the slide into a sine wave, after `b-ly-ecg`.
- `h-ly-ca`: none; the Trousseau sign is in the endocrine note.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| lytes-ods-trident-pons-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13477632.1/cureus-0018-00000112757-i02.jpg | Osmotic demyelination syndrome, trident-shaped central pontine lesion on T2-weighted MRI (Figure 2) | MRI: Cureus 2026;18(7):e112757, CC BY 4.0, via PMC | 3160e14283ae829f6fff4cc1135b4f89e03c7db2442e21c6f754225685881b2a |
| mym-tpp-ecg-u-waves | https://pmc-oa-opendata.s3.amazonaws.com/PMC9872846.1/cureus-0014-00000032926-i01.jpg | Electrocardiogram in thyrotoxic periodic paralysis showing sinus tachycardia and prominent U waves (Figure 1) | ECG: Cureus 2022;14(12):e32926, CC BY 4.0, via PMC | bc9252ae18e609bd5f3d5d99e8c0d013d41f6db3c027c6d440dc74bfcda3034a |
| lytes-hyperkalaemia-peaked-t-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC13708270.1/cureus-0018-00000116978-i01.webp | Hyperkalaemia ECG with bradycardia and peaked T waves (Figure 1) | ECG: Cureus 2026;18(9):e116978, CC BY 4.0, via PMC | 172f065e0cda93a925462eafbc70645e1bf6ba1ef166e9b500be4648bad92172 |
| hyperkalaemia-sine-wave-strips | https://pmc-oa-opendata.s3.amazonaws.com/PMC13526521.1/scr-12-01-26-0515-g001.webp | Rhythm strips: sinus rhythm to sine wave in severe hyperkalaemia, with hernia CT (Fig. 1) | ECG and CT: Surg Case Rep 2026;12(1):26-0515, CC BY 4.0, via PMC | f7fd4be32fada4abd9a2dc0e0a6c86c06aeb943db1e81a30c870ba8b1e43b2b5 |

Every picture was looked at. `license_code` is "CC BY" for each in the PMC open-data JSON. No faces, hospital names or patient numbers.

## Drawings wanted

- One heartbeat drawn five times, potassium 2.5, 4, 6.5, 7.5 and 8.5 mmol/L, with T, U, P and QRS labelled. Before the ECGs, after `b-ly-ecg`.

## Coverage map

- Body water, osmolality, false low sodium, causes, SIADH, 3% saline, limits, demyelination, high sodium, diabetes insipidus, sodium before theatre -> `h-ly-water`
- ECG signs, low and high potassium, causes in theatre, false high potassium -> `h-ly-pot`
- Calcium, magnesium, phosphate, citrate, high calcium before surgery, India -> `h-ly-ca`
- TURP syndrome -> the urology note; pituitary and salt wasting detail -> the neurosurgery note; dialysis patient -> the kidney note
- Active lesson -> left out: the algorithm carries the decision
- Beginner pass, 26 Dec 2026. Added: why low sodium hits the brain, how potassium moves, a written potassium drip, when to think of calcium, magnesium and phosphate, how to give calcium.

## Verify

- Review, 26 Dec 2026 (second agent, not the writer).
- Confirmed: European guideline 2014 (150 mL of 3% saline, up to 3 doses, up by 5 mmol/L, 10 then 8 mmol/L a day, 5% glucose 10 mL/kg with desmopressin 2 micrograms) and US panel 2013 (8 mmol/L at high risk), as reviewed in content/medicine/lytes-hyponatraemia.json. No newer European guideline was found. The 10 and 8 limits still stand in 2026 reviews (PMC13858569, PMC13638280); the 2026 review reports a debate, as faster correction was linked with fewer deaths in cohort studies.
- Confirmed: potassium 10 mmol/h by a small vein, 20 mmol/h by a central line with ECG (PMC13858569, and the medicine and surgery notes). Hyperkalaemia doses: DOSES.md and UK Kidney Association 2023 (lytes-potassium.json). Desmopressin 1 to 2 micrograms IV in diabetes insipidus (PMC13389702, PMC13654353). Warm season 45% in North India (PMC6924227).
- Checked by arithmetic: 35 x (161/140 - 1) = 5.3 L; 35 x (161/151 - 1) = 2.3 L; 150 mL of 3% saline = 77 mmol, about 2 mmol/L.
- Corrected: potassium "20 to 40 mmol/h" is now 20; calcium for high potassium only with an ECG change; high risk is sodium 105 or below; India block had a source that did not support it; water deficit formula now allows for women and the old.
- Sources for the open facts, 26 Dec 2026:
- Confirmed: Put off planned surgery under 130 or over 150. Wagner, The positives and negatives of preoperative electrolyte disturbances, SAJAA 2021, https://wiredspace.wits.ac.za/server/api/core/bitstreams/3bdb234f-d2ec-4f07-ae71-50636ee5f1fd/content (over 150 postpone; above 130 generally safe; it would consider cancelling under 120).
- Confirmed: Low sodium lowers the MAC. StatPearls, minimum alveolar concentration, https://statpearls.com/point-of-care/25177.
- Confirmed: 1 mmol/L fall in potassium is 200 to 400 mmol. Hypokalemia-induced cardiac arrest, 2023, PMC10023261.
- Beginner pass, 26 Dec 2026 (writer; reviewed, see below):
  - Potassium drip steps use the limits already confirmed (10 and 20 mmol an hour, 40 mmol in a litre); 20 mmol in 500 mL over 2 hours is the same by arithmetic.
  - Confirmed: chloride holds about three times the calcium of gluconate (PMC13081568, PMC8150383).
  - ECG cases: potassium 1.7 mmol/L (PMC9872846); sinus rhythm, P waves lost, sine wave at 21:07, 21:10, 21:11 (PMC13526521, times read from the figure).
  - Standard teaching, no source read: 40% of calcium on albumin.
- Review of the beginner pass, 26 Dec 2026 (third agent, not the writer). Every picture downloaded, sha256, size and licence checked, and looked at.
  - Numbers listed as missing (10 mmol/h, 40 mmol/L, 2%) are present as "10 mmol an hour", "40 mmol in a litre" and "98% inside".
  - Confirmed: about 40% of calcium is bound to albumin (PMC13733236, PMC13703762, 2026).
  - The torsades question moved, because its answer stood in the block right above.
