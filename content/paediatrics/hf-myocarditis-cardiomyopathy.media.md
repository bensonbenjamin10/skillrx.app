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
- Anthracycline 250 mg/m2: PMC13876474.

Reviewer (26 Dec 2026):
- Confirmed: drug table against IAP Ch-034 and Ch-076 and against `chd-approach-acyanotic`; carvedilol PMC5105230, adult limit 25 mg twice a day in IAP; pulmonary hypertension definition PMC11525338, PMC12263513; ibuprofen 30 mg/kg/day in 3 doses PMC12075326; levocarnitine 100 mg/kg/day PMC12777878.
- Corrected: transplant survival "90% at 5 years and 70% at 10" to about 9 in 10 at 1 year and a little over 8 in 10 at 5 years (PMC10281816: 92% at 1 year; the 90.5% at 5 years is only for those who lived past the first year). 10-year figure removed. PMC13131168 is a single-centre series (96% at 5 and 10 years) and does not support the old figure.
- Added: prostaglandin dose in the algorithm; digoxin less per kg in older children; `b-hf-digtox` (digoxin poisoning, level 0.5 to 0.9 ng/mL PMC12270045; IAP prints nmol/L; sacubitril with valsartan from 1 year PMC12681002, PMC13136529, 36-hour gap PMC10716201; losartan IAP).
- UNCHECKED (standard teaching): heart size limits on the film; levocarnitine 3 g and bosentan 125 mg limits; ibuprofen 600 mg a dose; 5 mL/kg packed cells; no milrinone loading dose (practice varies); no live vaccines after transplant; RBSK wording.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Bosentan 125 mg twice a day over 40 kg: US label 2025 and Perth Children's Hospital monograph. Levocarnitine 3 g a day: US label 2024. Ibuprofen 600 mg a dose: Kinderformularium prints it for joint disease from 12 years, and 400 mg under 12. In pericarditis it is still UNCHECKED.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-hf-cardiomegaly | https://pmc-oa-opendata.s3.amazonaws.com/PMC13817635.1/cureus-0018-00000118840-i05.webp | Chest X-ray: severe cardiomegaly in an infant with ALCAPA (Figure 5) | X-ray: Cureus 2026;18(10):e118840, CC BY 4.0, via PMC | b3a0f2ca2008ed30f2c8ceaaa3444ebb1fe6e14f6be92726f5aa76629ccaed48 | after `b-hf-tests`: Recognise gross cardiomegaly in a crying infant |
| paed-alcapa-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC13817635.1/cureus-0018-00000118840-i03.webp | ECG in ALCAPA: deep Q waves in I and aVL (Figure 3) | ECG: Cureus 2026;18(10):e118840, CC BY 4.0, via PMC | 98929263b0148af303d586d403446989b6302fd0c9e1088953d9550ac3d65647 | after `b-hf-cure`: Spot the infarct pattern that marks a curable cardiomyopathy |
| paed-pericardial-effusion-echo | https://pmc-oa-opendata.s3.amazonaws.com/PMC10613319.1/cureus-0015-00000046172-i04.jpg | Echocardiogram: large pericardial effusion in a child (Figure 4) | Echo: Cureus 2023;15(9):e46172, CC BY 4.0, via PMC | da28962cfc837ef608d532a1ac7861b708d36fb42e3f8d3189066ef01767987e | after `b-hf-peri`: Recognise pericardial fluid on echo |
