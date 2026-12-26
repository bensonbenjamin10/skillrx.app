# Media plan: Urine infection, reflux, posterior urethral valves and the malformed urinary tract

- `h-uvp-dx`: none. Samples and cut-offs are a table.
- `h-uvp-rx`: none. Drugs, scans and the pathway are tables and an algorithm.
- `h-uvp-vur`: none. A film of each reflux grade would help later (licensed).
- `h-uvp-obs`: none. The surgery note already shows a cystourethrogram in valves.

## Coverage map

- Urinary tract infections (575): `b-uvp-why` to `b-uvp-india`
- Vesicoureteral reflux (576): `b-uvp-vurwhat` to `b-uvp-stop`
- Obstruction (577): `b-uvp-anh` to `b-uvp-puvdo`
- Kidney malformations (574) and bladder anomalies (578): `b-uvp-dys`
- Neuropathic bladder (579): `b-uvp-neuro`
- Stones (584): `b-uvp-stone`, `b-uvp-calc`
- Left out: bedwetting (behav-tantrums-pica-enuresis-sleep), operation steps (surgery note on paediatric urology), penis and scrotum (urol-genital-child)

## Verify

Confirmed while building:
- ISPN 2023 key updates read in full (Indian Pediatr 2024;61:363): colony counts, dipstick, drug classes, oral route and exceptions, 7 to 10 and 3 to 7 days, imaging, prophylaxis, stopping rule, circumcision, siblings, reimplantation.
- IAP STG 2022 urinary tract infection: every mg/kg dose in `b-uvp-drug` and `b-uvp-proph`. Cefixime at most 400 mg a day: Vanderbilt guideline, June 2026.
- IAP STG 2022 antenatal hydronephrosis: width table, MCU at 4 to 6 weeks, renogram, valves, pyeloplasty reasons.
- ICMR STW urinary tract infection, July 2026: 10 to 14 days for upper infection, IV under 3 months.
- Oxybutynin 0.2 to 0.6 mg/kg/day: PMC8691255. Nadir creatinine 0.85 mg/dL: PMC12727795 and the surgery note (a French protocol uses 0.99, PMC12067967). Feeding tube and flood of urine: PMC12271146.
- Potassium dose: DOSES.md.

Reviewer (26 Dec 2026):
- Corrected: MCU before-birth widening, "ureter wide or bladder abnormal" -> also pelvis over 10 mm after birth; boy with both kidneys wide, "scan and drain on day 1" -> scan within 24 to 48 hours, MCU within 72 hours, tube at once if the bladder can be felt; renogram "after 6 weeks" -> 6 to 8 weeks (ISPN 2013, PMC3658301). Guideline list: a reference split in two ("61:363") was mended.
- Confirmed: first scan at 3 to 7 days (PMC3658301). Every ISPN 2023 line read again (Indian Pediatr 2024;61:363). Every mg/kg dose (IAP 2022 urinary tract infection).
- Confirmed maximum doses: ceftriaxone 2 g (Children's Minnesota), cephalexin 500 mg and co-amoxiclav 875 mg a dose (Nationwide Children's), cefixime 400 mg a day (Akron, Vanderbilt), amikacin 1.5 g a day (US label), oxybutynin 15 mg a day (PMC13578046).
- Confirmed as adult nightly doses, used as the limit: nitrofurantoin 50 to 100 mg, cephalexin 125 to 250 mg (Europe PMC reviews).
- Low-grade reflux: ISPN's recommendation is grades 3 to 5, its Table III adds infants with low-grade reflux. "Consider" is right.
- UNCHECKED: nightly co-trimoxazole limit of 80 mg trimethoprim (one single-strength tablet; adult prophylaxis is 40 to 80 mg). A stone under 5 mm mostly passes. Standard teaching.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Co-trimoxazole at night, at most 80 mg trimethoprim: Perth Children's Hospital monograph.
