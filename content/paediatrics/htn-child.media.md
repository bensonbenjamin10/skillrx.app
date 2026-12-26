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

UNCHECKED until the review below:
- AAP screening shortcut values (101/58, 105/66, 107/70, 113/75), amlodipine maximum of 5 mg under 6 years, AAP hydrochlorothiazide maximum of 37.5 mg, start of ABPM at about 5 years, visit gaps of 4 to 6 weeks then 3 to 4 months, left-ventricle and sport advice (recalled from AAP 2017).
- 180/120 as the same-day line for a teenager; drug treatment of a newborn above the 99th centile; Takayasu arteritis as a leading cause of renal artery narrowing in Indian children; creatinine rise of about 30%.
- Enalapril: the hypertension maximum of 40 mg a day (IAP) is higher than the 20 mg a day in the rheumatic heart disease note, which is for heart failure.
