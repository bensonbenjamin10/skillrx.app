# Media plan: Low glucose in the newborn, and babies marked by the womb

- `h-nme-low`: none. Signs, doses and decisions are tables or an algorithm; no picture needed.
- `h-nme-last`: none. Signs, doses and decisions are tables or an algorithm; no picture needed.
- `h-nme-idm`: none. Signs, doses and decisions are tables or an algorithm; no picture needed.
- `h-nme-drug`: none. Signs, doses and decisions are tables or an algorithm; no picture needed.

## Coverage map

- Infants of diabetic mothers (chapter 147): `b-nme-ped` to `b-nme-case`
- Hypoglycaemia (chapter 113): `b-nme-why` to `b-nme-child`
- Neonatal abstinence (chapter 145): `b-nme-nas` to `b-nme-nalox`
- Fetal alcohol spectrum disorder (chapter 146): `b-nme-fasd`, `b-nme-fasdx`
- Left out: each glycogen storage and fatty acid defect in detail (metabolic notes); care of the mother's diabetes (obstetrics)

## Verify

Confirmed while building:
- Whom and when to test, 45 and 20 mg/dL lines, 2 mL/kg, GIR 6 rising by 2 to 12, weaning, refractory definition, 12.5% vein limit, drug doses (ICMR STW 2020, text read).
- Diazoxide 5 to 15 mg/kg/day abroad, echo first, glucagon rise over 30 mg/dL, ketones below 1.8 mmol/L (CHOP hyperinsulinism pages; PMC5537210). ICMR prints 10 to 25: both are shown.
- 40% gel 0.5 mL/kg (PMC10378472, PMC11015200). HypoEXIT 36 against 47 mg/dL (PMC11015200).
- Thick septum in up to 40% (PMC8394229, PMC12911013).
- Hypocalcaemia definitions, 2 mL/kg diluted 1:1 over 10 to 30 minutes, 8 mL/kg/day, magnesium 0.2 mL/kg (AIIMS protocol 2019, PDF read). Time kept at 10 to 20 minutes as in DOSES.md.
- Withdrawal: observation at least 3 days, or 5 to 7 (PMC7780959 citing the AAP); morphine 0.05 mg/kg (PMC13801121, PMC12392620).
- Fetal alcohol: two or three facial signs, 10th centile (PMC10394506).
- GIR sums worked by hand: 3 kg at 6 mg/kg/min = 10.8 mL/h.
Reviewer (26 Dec 2026):
- Confirmed: AAP 2011 and Pediatric Endocrine Society lines (PMC10378472, PMC13207171); ICMR drug doses (STW re-read); diazoxide 5 to 15 mg/kg/day, start at 5 (PMC13605577, PMC13071010); ketotic form, remission by 6 to 9 years (PMC11220389); inotropes avoided and propranolol used in thick septum (PMC12316595), digoxin (PMC12092053, general guideline); Eat, Sleep, Console limits (PMC13168193); calcium and magnesium doses (AIIMS 2019 PDF); GoI diabetes guideline, from 1 hour then every 4 hours until 4 stable values (PDF opened).
- Corrected: diazoxide, from ICMR 10 to 25 first, to start at 5 and stop at 15 mg/kg/day, with the ICMR figure named; diabetic mother's baby, tests to 48 hours, to 72 hours as in ICMR; wrong-option C of `q-nme-hiq`, since pituitary failure in a newborn can mimic high insulin; calcium drip, now with the 24-hour half-dose step.
- Added: IAP STG 2022 neonatal hypoglycaemia row (PDF opened on iapindia.org; it is missing from /tmp/src/stg), `b-nme-tubes`.
UNCHECKED (standard teaching, not opened):
- Glucagon maximum 1 mg; naloxone and withdrawal fits; phenobarbitone 20 mg/kg in withdrawal; octreotide and gut necrosis; SSRI jitteriness for 2 to 5 days; list of tubes in `b-nme-tubes`.
- The obstetrics newborn note gives IV dextrose below 25 mg/dL (AAP and IAP line); ICMR says below 20.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Glucagon in the newborn at most 1 mg: Royal Hospital for Women, Sydney (November 2025), which gives 200 microgram/kg. The 300 microgram/kg in the note is above that figure; the limit is the same.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-hypoglycaemia-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13268704.2/247_2026_6626_Fig24_HTML.webp | Brain injury from low glucose in a newborn, diffusion MRI (Figure 24) | MRI: Pediatr Radiol 2026;56(10):2120-44, CC BY 4.0, via PMC | 0d3fd61c72a220df3dc23f9bdc636d575423eb3ae2426f1d6112c0acf01e41fa | after `b-nme-refr`: Where low glucose injures the brain, and why vision needs follow-up |
| paed-idm-septal-hypertrophy | https://pmc-oa-opendata.s3.amazonaws.com/PMC12316595.1/41372_2025_2317_Fig2_HTML.jpg | Septal hypertrophy with outflow obstruction in the baby of a diabetic mother (Figure 2) | X-ray and echo: J Perinatol 2025;45(7):888-99, CC BY 4.0, via PMC | 53635a690bfc7146a3708563c3eac984ab9d6d365f85051d322f6f39c04b3e58 | after `b-nme-prob`: The thick septum and the outflow block it can cause |
| paed-caudal-regression-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC7694368.1/children-07-00211-g002.jpg | Absent sacrum in caudal regression syndrome, newborn films (Figure 2) | X-ray: Children (Basel) 2020;7(11):211, CC BY 4.0, via PMC | f54589fb408d1280f2829ca85aeeb9867764702e6c2fcef86bbdcb9e0300f7a5 | after `b-nme-malf`: Recognise an absent sacrum on a newborn film |
