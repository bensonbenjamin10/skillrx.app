# Media plan: Fluids and electrolytes: what to hang, how fast, and how to correct the salts

- `h-fl-body`: none. Rates and doses are tables. ECG tracings of high potassium already exist in medicine notes; add one later if learners ask.
- `h-fl-na`: none. Rates and doses are tables. ECG tracings of high potassium already exist in medicine notes; add one later if learners ask.
- `h-fl-k`: none. Rates and doses are tables. ECG tracings of high potassium already exist in medicine notes; add one later if learners ask.
- `h-fl-acid`: none. Rates and doses are tables. ECG tracings of high potassium already exist in medicine notes; add one later if learners ask.

## Coverage map

- Body water, maintenance, isotonic rule, rate changes (chapter 74): `b-fl-comp` to `b-fl-adjust`
- Deficit therapy (chapter 75): `b-fl-hyper`, and plan C in "Acute diarrhoea and dehydration: ORS, zinc and the drip"
- Sodium, potassium, calcium, magnesium, acid and base (chapter 73): `b-fl-hypo` to `b-fl-gap`
- Specific disorders (chapter 76): pyloric stenosis in `b-fl-gap`, SIADH and salt wasting in `b-fl-siadh`, kidney failure in `b-fl-adjust`
- Left out: diabetic ketoacidosis, diabetes insipidus and phosphate disorders (their own notes in PLAN.md)

## Verify

Confirmed while building:
- Isotonic maintenance 28 days to 18 years: AAP 2018 (PMC8471545). Calcium, insulin, salbutamol, furosemide, 3% saline, KCl limits: PMC11363364. High sodium: RCH Melbourne page read.

Reviewer (25 Dec 2026):
- Confirmed: 50 to 80% restriction, insensible loss 300 to 400 mL/m2/day, hypertonic saline 2 mL/kg (at most 100 mL), deficit over 48 hours (NICE NG29 page read; it uses 2.7% saline). Rise of at most 10 mmol/L in 24 hours (PMC11363364; NICE allows 12). Glucose correction 1.6 per 100 mg/dL (PMC10670661). Calcium gluconate for low calcium 2 mL/kg over 10 to 20 minutes (PMC11363364); RCH Melbourne uses less, 0.07 to 0.14 mmol/kg, at most 4.4 mmol (20 mL). Insulin at most 10 units, bicarbonate 1 mmol/kg (PMC11363364). High sodium limits, and hypertonic saline if sodium falls too fast (RCH). US Isolyte P label: sodium 23 mmol/L, so "about 25" stands.
- Corrected: KCl 0.5 to 1 mmol/kg over 1 to 2 hours now capped at 0.5 mmol/kg an hour and 20 mmol an hour, as it could be read as 1 mmol/kg in 1 hour. RCH uses 0.4 in critical care and 0.2 (at most 10 mmol an hour) on a ward. Question key changed from 6 to 12 mmol over 1 to 2 hours to 6 mmol over 1 hour. Calcium for low calcium: maximum 20 mL added. Magnesium over 30 to 60 minutes to 2 to 4 hours, 10 minutes for torsades (PMC11363364). Sodium after 3% saline: every 2 hours to every hour (NICE). Quiet low sodium: 50 to 60% to 50 to 80%. Desmopressin distractor said it raises sodium: it lowers it. pH 7.24 to 7.28 to fit bicarbonate 12 and PaCO2 26. Home-made dextrose saline had sodium 123, below isotonic: now ready-made DNS, or 50 mL of 50% dextrose in place of 50 mL saline (sodium 139 by arithmetic).
- Removed: references that do not cover the point (NICE for low potassium and salt wasting, IAP for high potassium, AAP for 3% saline).
- UNCHECKED (standard teaching): 12% per degree of fever; stomach losses with potassium 10 to 20 mmol/L; ceiling of 2,400 mL (NICE: rarely above 2,500 in males, 2,000 in females); the 0.5 mmol/kg an hour cap (between RCH 0.4 and the PMC11363364 dose); magnesium for torsades is from the review only.

Settled after the review (26 Dec 2026), so no longer UNCHECKED: KCl no faster than 0.5 mmol/kg an hour with cardiac monitoring (PMC13740183).

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Stomach losses: saline with potassium chloride 20 mmol/L: Royal Children's Hospital Melbourne, January 2026. Ceiling: NICE NG29 (rarely over 2,500 mL in males, 2,000 mL in females). Still UNCHECKED: 12% more fluid for each degree of fever.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-hypokalaemia-u-wave | in library | Hypokalaemia ECG with flattened T waves and prominent U waves (Figure 1) | ECG: Clin Case Rep 2026;14(3):e72272, CC BY 4.0, via PMC | e275c34a664a615b1de375717062a917015dc53e21470889302b44fc70d84e8d | after `b-fl-klow`: U wave and flat T, the ECG change that moves treatment to IV potassium |
| paed-hyperkalaemia-peaked-t | in library | Hyperkalaemia ECG with bradycardia and peaked T waves (Figure 1) | ECG: Cureus 2026;18(9):e116978, CC BY 4.0, via PMC | 172f065e0cda93a925462eafbc70645e1bf6ba1ef166e9b500be4648bad92172 | after `b-fl-ecg`: The first ECG sign of high potassium |
