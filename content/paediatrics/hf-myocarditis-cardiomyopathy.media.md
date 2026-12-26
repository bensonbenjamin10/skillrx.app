# Media plan: Heart failure, myocarditis, heart muscle and pericardial disease

- `h-hf-see`: none. Causes by age and Ross class are tables.
- `h-hf-treat`: none. The steps are an algorithm and the doses a table.
- `h-hf-muscle`: none. Types and curable causes are tables; no picture in this set.
- `h-hf-around`: none. Pericardial disease is a table and a case.

## Coverage map

- Heart failure (491): `b-hf-what` to `b-hf-bolus`
- Diseases of the myocardium (488): `b-hf-myo` to `b-hf-anth`
- Diseases of the pericardium (489): `b-hf-peri`, `b-hf-case`, `b-q-hf-tampq`
- Tumours of the heart (490): `b-hf-tum`
- Pulmonary hypertension (482): `b-hf-ph`, `b-q-hf-phq`
- Heart and heart-lung transplantation (492): `b-hf-tx`, `b-hf-india`
- Left out: shunts and Eisenmenger syndrome, rheumatic carditis, newborn pulmonary hypertension and Kawasaki disease (own notes in PLAN.md)

## Verify

Confirmed while building:
- Ross class, furosemide, spironolactone, enalapril, digoxin, calories, transfusion at 7 g/dL or less: IAP heart failure STG 2022 (Ch-034). Limits agree with `chd-approach-acyanotic`.
- Dobutamine, milrinone, immunoglobulin 2 g/kg over 8 to 24 hours and when to omit it: IAP myocarditis STG 2022 (Ch-076). IAP lists furosemide "maximum 6 mg/kg/dose (40 mg/dose)"; the note uses only the 40 mg limit.
- Carvedilol 0.05 mg/kg twice a day, doubled every 2 weeks: PMC5105230. IAP starts at 0.1 mg/kg twice a day.
- Low calcium cardiomyopathy series with no deaths: PMC10369324. Calcium dose: DOSES.md.
- Exercise after myocarditis, ESC 2025 at least 1 month: PMC12733785, PMC13012598. MIS-C doses and 100 g limit: PMC12816553.
- Pulmonary hypertension definition: PMC11525338. Sildenafil 10 mg (8 to 20 kg) and 20 mg, bosentan 4 mg/kg/day: PMC13619026 (European licence; the US regulator warned against high doses).
- Anthracycline 250 mg/m2: PMC13876474. Transplant survival about 90% at 5 and 70% at 10 years: PMC13131168.

UNCHECKED until the review below:
- Heart size limits on the film (60, 55, 50%); ibuprofen limit of 600 mg a dose; levocarnitine limit of 3 g a day; bosentan limit of 125 mg; carvedilol limit from IAP (adult 25 mg twice a day).
- 5 mL/kg packed cells in failure; no loading dose of milrinone (unit practice varies); no live vaccines after transplant (some centres now give them to selected children).
- RBSK free care wording: the operational guideline was not opened.
- Colchicine dose is left out on purpose: no paediatric source could be opened.
