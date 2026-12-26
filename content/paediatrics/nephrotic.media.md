# Media plan: Nephrotic syndrome in children, and the child with protein in the urine

- `h-nsy-see`: none. Signs, red flags and protein patterns are tables; no picture in this set.
- `h-nsy-ster`: none. Courses and words are tables, relapse an algorithm; no picture in this set.
- `h-nsy-emer`: none. Oedema grades and emergencies are tables; no picture in this set.
- `h-nsy-res`: none. Resistance and congenital disease are tables; no picture in this set.

## Coverage map

- 567 Nephrotic syndrome: `b-nsy-what` to `b-nsy-tests`, `b-nsy-rx` to `b-nsy-long2`
- 565 Clinical evaluation of the child with proteinuria: `b-nsy-emp`, `b-nsy-prot`
- 566 Conditions associated with proteinuria: `b-nsy-prot`, `b-nsy-flag`
- Left out: membranous and membranoproliferative disease in detail (glomerulonephritis note); dialysis and transplant care (kidney failure note)

## Verify

Confirmed while building:
- ISPN steroid-sensitive guideline 2021 (full text): definitions, 6 + 6 weeks, relapse course, biopsy reasons, tuberculin test, sparing drugs and ceilings, daily steroid for 5 to 7 days in infection, oedema grades and doses, low volume, infections, varicella, vaccines, steroid cover.
- ISPN steroid-resistant guideline 2021 (full text): 6-week definition, calcineurin inhibitor for 24 months or more, enalapril, gene testing, ten-year kidney survival 94%, 72% and 43%, congenital care.
- IAP STG 2022 chapter 64: relapse definition and doses. IPNA 2022 (PMC9589698) and 2020 (PMC7316686): 4 + 4 or 6 + 6 weeks, ceilings for levamisole, ciclosporin, tacrolimus and rituximab.
- KDIGO 2025 commentary (PMC12789865) and the 2026 Indian consensus: frequent relapse as 3 in 12 months, no routine daily steroid for infection (PREDNOS 2: 365 children, 42.7% and 44.3% relapsed).
- Agrees with DOSES.md and the immunisation note: enalapril at most 20 mg, cefotaxime at most 2 g, VZIG 125 units per 10 kg, live vaccines 4 weeks after high-dose steroid.

Reviewer (26 Dec 2026):
- KDIGO 2025 full guideline opened (kdigo.org): relapse definitions, mycophenolate 1,200 mg/m2/day, cyclophosphamide total 168 mg/kg, levamisole 150 mg, rituximab, no routine daily steroid in infection.
- Confirmed: mycophenolate 3 g/day, cyclophosphamide 150 mg/day, rituximab 1,000 mg (PMC9589698); co-trimoxazole 5 mg/kg alternate days (ISPN 2021), 160 mg in adolescents (PMC9589698); isoniazid 6 months (ISPN 2021).
- Corrected: frequent relapse by IAP 2022, IPNA and KDIGO is 2 in the first 6 months or 3 in any 12 months (was only 3 in a year). Furosemide limit 80 mg a dose to 40 mg a dose, 80 mg a day (40 mg IV: RCH Melbourne). Response to calcineurin inhibitor 6 to 7 to 6 to 8 in 10 (ISPN 2021). Single-gene cause 2 to 3 to 1 to 3 in 10 (PMC7316686). FSGS return within days to weeks (PMC13767654).
- Added: `b-nsy-histo`; FSGS 40 to 50% of biopsies in resistance (ISPN 2021).
- UNCHECKED: furosemide 80 mg a day by mouth and spironolactone 100 mg limits; hydrocortisone 100 then 25 mg/m2 6-hourly; microscope findings, causes and work-up of protein without swelling, yearly recheck, referral above a ratio of 1 (standard teaching).

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Spironolactone: Kinderformularium (Dutch paediatric formulary) allows 200 mg a day, so 100 mg is cautious.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-glomerular-filter | https://pmc-oa-opendata.s3.amazonaws.com/PMC13515232.1/medsci-14-00448-g001.webp | The three layers of the glomerular filter (Figure 1) | Diagram: Med Sci (Basel) 2026;14(4):448, CC BY 4.0, via PMC | 2a187927c1b0f400c343a9e8dc971d024def501364f79b533c7ed9242122bdc5 | after `b-nsy-what`: Where the albumin leaks |
| paed-nephrotic-embolus | https://pmc-oa-opendata.s3.amazonaws.com/PMC12931568.1/cureus-0018-00000102260-i01.jpg | CT of pulmonary embolism in a child with steroid-resistant nephrotic syndrome (Figure 1) | CT: Cureus 2026;18(1):e102260, CC BY 4.0, via PMC | 0be3049c7ebf2bd33c4eebee509d9e2cffcde4eec4909903d1be9617acaba739 | after `b-nsy-bad`: Clot is a nephrotic emergency |
| paed-foot-process-effacement | https://pmc-oa-opendata.s3.amazonaws.com/PMC12593657.1/gr1.jpg | Electron microscopy: podocyte foot processes flattened and, for contrast, preserved (Figure 1) | Micrograph: Kidney Med 2025;7(11):101114, CC BY 4.0, via PMC | bf6dc24e74d97b53b892ec8cee5092035fc6facd7288d7ef2eab0bd2490682b0 | after `b-nsy-histo`: What flattened foot processes look like |
