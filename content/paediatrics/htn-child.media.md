# Media plan: High blood pressure in children: measure, find the cause, treat

- `h-htn-measure`: none. Cut-offs and steps are tables and a list.
- `h-htn-cause`: none. Causes, clues and tests are tables.
- `h-htn-treat`: none. Drugs and choices are tables.
- `h-htn-crisis`: none. The first day is an algorithm; the drugs are a table.

## Coverage map

- Whom and how to measure, grades, confirming, ABPM (chapter 494): `b-htn-who` to `b-htn-abpm`
- Primary and secondary causes, clues, tests, organ damage: `b-htn-split` to `b-htn-damage`
- Aneurysms and arteriovenous fistulas (chapter 493): `b-htn-vessels`, one block because they are rare
- Lifestyle, when and which drug, targets, sport, India: `b-htn-life` to `b-htn-india`
- Emergency and urgency, IV drugs, encephalopathy case: `b-htn-emdef` to `b-htn-agn`
- Newborn hypertension: `b-htn-newborn`
- Left out: detail of glomerulonephritis, chronic kidney disease, coarctation repair, phaeochromocytoma and Kawasaki disease (their own notes in PLAN.md); single-gene hypertension is one line.

## Verify

Confirmed while building:
- IAP STG 2022 hypertension (text on disk): whom to measure, right to confirm by stethoscope, stage 2 cut-offs, 6 and 12 month repeats, target, 25% in 6 to 8 hours then 24 to 72 hours, IV drug doses, oral doses, 7% and 4% prevalence. Its Table 1 prints stage 1 as "90th centile or more"; that is a misprint for the 95th.
- AAP 2017 cut-offs and ABPM groups, cuff size, oral doses, KDIGO target: restated in PMC12395093 (Indian J Nephrol 2025).
- IV doses, hydralazine maximum 20 mg: PMC7606848. Newborn 44-week centiles: PMC11248457.
- Furosemide in glomerulonephritis and labetalol first: IAP STG 2022 acute glomerulonephritis.
- The 2026 International Society of Hypertension paper: abstract only (J Hypertens 2026;44:553). No figure here is taken from it. No AAP guideline newer than 2017 was found.

Reviewer (26 Dec 2026):
- Confirmed: screening values (MSD Manual table from AAP 2017, boys' column); enalapril, losartan and amlodipine starts and maxima, 30 mmHg above the 95th centile and 180/120, drug indications, step up every 2 to 4 weeks (AAFP summary of AAP 2017); 24-hour limits from 13 years 125/75, 130/80, 110/65 (AHA 2022, restated in PMC13312147, PMC13025172); Takayasu as the leading cause of renovascular hypertension in Indian children (Indian Pediatr 2005;42:47).
- Corrected: hydrochlorothiazide maximum 3 mg/kg, 50 mg to 2 mg/kg, 37.5 mg (AAP), with the IAP figure in brackets. The Takayasu question cited IAP STG, which does not discuss it: now the Indian Pediatrics review. The fluid-overload branch now also says how slowly to finish the fall.
- Added: single-gene hypertension table (Liddle and Gordon: PMC11426401; the other rows are standard teaching), 24-hour monitor limits.
- UNCHECKED: amlodipine 5 mg ceiling under 6 years (AAP 2017, recalled; IAP prints 10 mg for all); ABPM from about 5 years; visit gaps of 4 to 6 weeks then 3 to 4 months; treating a newborn above the 99th centile; creatinine rise of about 30%.
- Enalapril: the hypertension maximum of 40 mg a day (IAP, AAP) is higher than the 20 mg a day in the heart notes, which is for heart failure.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Amlodipine 5 mg a day at 1 to 5 years, 10 mg from 6 years: AAP 2017 table, as printed by American Family Physician 2018. Kinderformularium (Dutch paediatric formulary) allows 20 mg.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-coarctation-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12225938.1/cureus-0017-00000085253-i02.jpg | CT angiogram: coarctation of the aorta in a hypertensive child (Figure 2) | CT: Cureus 2025;17(6):e85253, CC BY 4.0, via PMC | f74b635cd5fcfb5e29cb25b9af5db37349a06a49189c3e7236cf50bf2778fb43 | after `b-htn-clues`: Why femoral pulses come first in a hypertensive child |
| paed-mid-aortic-syndrome-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13294414.1/43044_2026_758_Fig1_HTML.jpg | CT angiogram: mid-aortic syndrome in a child (Figure 1) | CT: Egypt Heart J 2026;78:50, CC BY 4.0, via PMC | 3c4c03559b3a4556f33cb32710376730e0e4024dd7ae2cadda15b50b74738236 | after `b-htn-tests`: The narrowing may lie below the arch, where a routine echo can miss it |
| paed-pres-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13613123.1/fneur-17-1944274-g004.webp | MRI: posterior reversible encephalopathy syndrome in children (Figure 4) | MRI: Front Neurol 2026;17:1944274, CC BY 4.0, via PMC | 20e84281e7009d805bcc0e6338342426c1395591902e3510e56f8e29b07f40cd | after `b-htn-agn`: Recognise the posterior swelling behind a fit with high pressure |
