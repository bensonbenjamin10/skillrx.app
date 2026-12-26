# Media plan: Kidney failure: acute injury, haemolytic uraemic syndrome, chronic disease and transplant

- `h-akc-find`: none. Stages, causes and the fluid decision are tables and an algorithm.
- `h-akc-care`: none. Doses are tables.
- `h-akc-hus`: none. A blood film with broken red cells would help later (licensed).
- `h-akc-ckd`: none. Staging and care are tables.

## Coverage map

- Renal failure (572), acute: `b-akc-def` to `b-akc-pd`, `b-akc-syrup`, `b-akc-case`
- Haemolytic uraemic syndrome: `b-akc-husdef` to `b-akc-husp`. Its chapter (562) is listed under gn-haematuria-iga-hsp; the disease is taught here because it presents as kidney failure
- Renal failure (572), chronic: `b-akc-ckddef` to `b-akc-ckdtrap`, `b-akc-india`
- Renal transplantation (573): `b-akc-tx`, `b-akc-txprob`
- Left out: nephritis (gn-haematuria-iga-hsp), newborn kidney injury in detail, long-term dialysis technique (specialist work)

## Verify

Confirmed while building:
- IAP STG 2022 acute kidney injury: definition, stages, causes, insensible loss with 5% dextrose and urine with saline, weight loss 0.5 to 1% a day, dialysis indications (over 15% overload, pH below 7.2, urea 160 to 200), polystyrene 1 g/kg (max 30 g), 50 to 60 kcal/kg, red cells 5 to 10 mL/kg.
- ISPN HUS key messages, Indian Pediatr 2020;57:744: diagnostic values, half of atypical HUS from anti-factor H, exchange 60 to 75 mL/kg, prednisolone, cyclophosphamide, maintenance, relapse 15 to 30%, samples before plasma.
- KDIGO 2024 for paediatricians, Indian Pediatr 2025;62:537: 0.413 formula, stages, 50th centile, no protein restriction, bicarbonate not above 22. KDIGO 2026 anaemia guideline: iron thresholds.
- PMNDP operational guidelines (NHSRC copy): free for BPL patients, children 5 to 18 years for haemodialysis. ICMR STW nephrology, July 2026.
- Peritoneal dialysis fills of 10 to 20 mL/kg with dwell of about an hour: PMC13600310, PMC12727783. Platelets only for bleeding: PMC11804885, PMC9825057.
- Cough syrup advice: Akashvani News (government broadcaster), 4 October 2025; the advisory itself was not opened.
- Potassium, sodium, fluid and BP doses: DOSES.md, fluid-maintenance-electrolytes, htn-child.

Reviewer (26 Dec 2026):
- Confirmed: calcium gluconate 10% 0.5 mL/kg, max 20 mL. PMC11363364 gives 0.5 to 1 mL/kg (max 20 mL), so the IAP figure of 1 mL/kg is the top of the range, not a misprint. The note keeps 0.5 with a repeat, as in fluid-maintenance-electrolytes and DOSES.md.
- Confirmed: IAP 2022 acute kidney injury text (stages, dialysis list, polystyrene, calories, red cells); ISPN HUS 2020 (criteria, exchange 60 to 75 mL/kg, prednisolone 1 mg/kg, cyclophosphamide 500 mg/m2 x 5, relapse 15 to 30%); KDIGO 2026 children's anaemia chart (iron thresholds). Shiga toxin HUS: about 60% need dialysis in PMC13059726, "about half" kept.
- Confirmed: cough syrup advice, Union Health Ministry letter to States, October 2025: not under 2 years, generally not under 5 (newsonair.gov.in, 4 October 2025). The letter itself was not opened.
- Added: eculizumab in `b-akc-ecu`: approved by CDSCO January 2025, launched September 2025 for adults and children (BioSpectrum India); meningococcal risk and vaccines 2 weeks ahead (PMC13253509). High phosphate with low calcium row. Fractional excretion above 2%. Hb rise no more than 1 g/dL in 2 weeks and adult range 10 to 11.5 (KDIGO 2026).
- UNCHECKED: prednisolone limit 60 mg in anti-factor H disease (ISPN prints none; 60 mg is the usual adult limit). Sodium bicarbonate 1 to 2 mmol/kg/day in CKD. Transplant weight about 10 kg. Toddler creatinine 0.2 to 0.4 mg/dL. Fractional excretion above 2%. All are standard teaching.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Prednisolone 1 mg/kg/day in anti-factor H disease: Indian guideline (Indian Pediatr 2020;57:744), which prints no limit in mg. 60 mg stays an adult limit.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-hyperkalaemia-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC11439484.1/cureus-0016-00000068246-i02.jpg | ECG with peaked T waves at a potassium of 7.3 mmol/L (Figure 2) | ECG: Cureus 2024;16(8):e68246, CC BY 4.0, via PMC | f92450a7a51f1b0ba5a8c050264c54ae7a87c71d2ea8928a36e200c0076faad8 | after `b-akc-k`: The ECG that starts treatment |
| paed-schistocytes | in library | Peripheral blood smear showing schistocytes, including helmet cells (Figure 1) | Smear: Cureus 2026;18(8):e115520, CC BY 4.0, via PMC | da6846d040e461cfaf30a1c12d99d98b487e0fa786824e6a4ecbf456710f03a7 | after `b-akc-husdef`: Broken red cells on the film |
| paed-hus-kidney-biopsy | https://pmc-oa-opendata.s3.amazonaws.com/PMC11180531.1/cureus-0016-00000060502-i02.jpg | Kidney biopsy: thrombotic microangiopathy in a child with atypical HUS (Figure 2) | Biopsy: Cureus 2024;16(5):e60502, CC BY 4.0, via PMC | d371624a598a48ce52888fe61839b0a4612cfb49cf64c473acc05a18f7694e76 | after `b-akc-hustype`: Clot in the small vessels, the cause of the kidney failure |
