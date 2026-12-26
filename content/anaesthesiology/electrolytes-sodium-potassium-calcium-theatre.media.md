# Media plan: Sodium, potassium, calcium and magnesium around surgery (Morgan & Mikhail 7e, chapter 49)

- `h-ly-water`: none. Causes are a table; treatment is a numbered list and an algorithm.
- `h-ly-pot`: none. An ECG strip pair (tall T, broad QRS; U wave) would help later; content/medicine/lytes-potassium.json has them.
- `h-ly-ca`: none.

No picture was placed.

## Coverage map

- Body water, osmolality, false low sodium, causes, SIADH, 3% saline, limits, demyelination, high sodium, diabetes insipidus, sodium before theatre -> `h-ly-water`
- ECG signs, low and high potassium, causes in theatre, false high potassium -> `h-ly-pot`
- Calcium, magnesium, phosphate, citrate, high calcium before surgery, India -> `h-ly-ca`
- TURP syndrome -> the urology note; pituitary and salt wasting detail -> the neurosurgery note; dialysis patient -> the kidney note
- Active lesson -> left out: the algorithm carries the decision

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
