# Media plan: Fluids and electrolytes: what to hang, how fast, and how to correct the salts

- `h-fl-body` (with `h-fl-order`): none. Rates are tables; one drawing wanted, below.
- `h-fl-na` (with `h-fl-hyper`): none. One drawing wanted, below.
- `h-fl-k` (with `h-fl-khigh`, `h-fl-ca`): `b-fl-uwave-img` after `b-fl-klow`; `b-fl-peakt-img` after `b-fl-ecg`.
- `h-fl-acid`: none. Steps and a worked example in text.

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

## Drawings wanted

- After `b-fl-ordersteps`: a burette with a microdrip set, labelled bottle, clamp, burette chamber, drip chamber (60 drops to the mL), roller clamp, cannula.
- After `b-fl-nawhy`: one brain cell in three states: water in (sodium falls fast), adapted, water out (corrected too fast), showing which way the water moves.

## Deepened 26 Dec 2026

- `h-fl-body`: introduction, the three jobs of a fluid, why the rule works, one order from weight to drip rate, what to watch.
- `h-fl-na`: why the brain swells and adapts, 3% saline explained, flood of urine, high sodium as steps with a worked rate.
- `h-fl-k`: why potassium matters, how to make up a correction, the three steps of high potassium with times, signs of low calcium. The low potassium question now follows the low potassium text.
- `h-fl-acid`: what a gas asks, one worked gas, respiratory causes.
- `b-fl-hyper` changed from a table to numbered steps; ids kept. `b-fl-ca` is now shown to every segment, since it holds safety points.

New facts and sources:
- Electrolytes and glucose at the start and at least every 24 hours, daily weight, input and output: NICE NG29 (1.2.3 to 1.2.5).
- Turn the bag at least ten times, never add to a hung bag, hourly look at the site, no glucose in the first correction: Perth Children's Hospital potassium chloride monograph.
- 3% saline 1 mL/kg raises sodium by about 1 mmol/L; a peripheral vein may be used in urgency: Perth hypertonic saline monograph.
- Microdrip 60 and standard 20 drops to the mL, drops a minute equal mL an hour: MSF Clinical guidelines, appendix 1.
- High sodium: repeat 1 to 2 hours after the start, then 4 to 6 hourly; 7% deficit over 48 hours; slow or stop if the fall passes 0.5 mmol/L an hour; stool losses mL for mL: RCH Melbourne hypernatraemia page.
- Onset and duration of calcium, insulin and salbutamol: RCH Melbourne hyperkalaemia page and PMC11363364.
- Calcium: call a senior if the child takes digoxin, no scalp or foot vein, burns if it leaks: Perth calcium monograph. Chvostek and Trousseau signs: PMC11363364.
- 15% potassium chloride holds 2 mmol/mL: arithmetic (150 mg/mL, 74.5 mg a mmol). The text says to read the ampoule.
- New numbers (1,100, 770, 32, 1,350, 56, 700, 350, 150 mL; gas 7.22, 34, 136) are the worked examples. 2.7 is in the ECG caption added earlier.
- Length is about 3,700 words, above the target: the note covers chapters 73 to 76.
- Conflict to know: Perth and RCH keep IV potassium in critical care at 0.4 mmol/kg an hour, Perth allows up to 1 (at most 20 mmol an hour) in life-threatening depletion. The note's 0.5 is unchanged.
- UNCHECKED (not care): none new beyond standard physiology.
