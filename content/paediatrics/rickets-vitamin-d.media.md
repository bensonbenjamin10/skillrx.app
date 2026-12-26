# Media plan: Rickets: feed the bone, then ask why it failed

- `h-rk-why`: none. Hormones are a table. No pictures in this set.
- `h-rk-see`: none. A wrist X-ray would help here and can be added later.
- `h-rk-treat`: none. Doses are a table and the plan is an algorithm.
- `h-rk-odd`: none. Types and treatment are tables.

## Coverage map

- Vitamin D deficiency and excess (chapter 69): `b-rk-who` to `b-rk-prevent`, `b-rk-toxic`
- Calcium hormones and bone metabolism (chapter 610): `b-rk-what`, `b-rk-hormones`, `b-rk-path`
- Hypophosphatasia (chapter 747): `b-rk-hpp`, `b-rk-labs`, question `q-rk-hppq`
- Phosphopenic, VDDR, tubular, kidney and preterm types: `b-rk-types`, `b-rk-phos`
- Left out: parathyroid disease (`di-pituitary-calcium`), tubular acidosis in detail (`tubular-rta-ndi`), chronic kidney disease (`aki-ckd-hus`), tumour-induced osteomalacia (rare, no line given).

## Verify

Confirmed while building:
- IAP revised 2021 guideline read in full text (indianpediatrics.net/feb2022/142.pdf): cut-offs, 2,000 and 3,000 IU for 12 weeks, monthly or weekly equivalent at 6 to 12 months, 60,000 IU every 2 weeks x 5, calcium 50 to 75 mg/kg/day at most 500 mg, maintenance 400 and 600 IU, X-ray at 4 and 12 weeks, sun times, no screening, high-risk list, toxicity level, CNNS figures.
- IAP STG 2022 rickets read, flowchart seen as an image: 60,000 IU monthly x 3 at 6 to 12 months, phosphate 35 to 75 mg/kg/day, calcitriol 20 to 40 ng/kg/day, VDDR 1 and 2 doses, biochemical table. That guideline gives calcium gluconate 1 to 2 mL/kg; the note uses 2 mL/kg, at most 20 mL (DOSES.md). Its footnote calls the supplement 25-hydroxycholecalciferol, which is a misprint for cholecalciferol.
- Burosumab 0.8 mg/kg every 2 weeks, at most 90 mg: PMC13376143, PMC13111699.
- Asfotase alfa 2 mg/kg x 3 or 1 mg/kg x 6 a week: PMC13466816. Bisphosphonates contraindicated in hypophosphatasia: PMC6161731.
- Prednisolone 1 to 2 mg/kg/day in vitamin D poisoning: PMC6571531. That series used pamidronate 1 mg/kg at calcium 12 to 15 and 2 mg/kg above 15 mg/dL; the note gives 0.5 to 1 mg/kg (PMC13673774, French protocol for hypercalcaemia).
- Calcium allowances 300, 500, 550, 650 mg: ICMR-NIN 2020 short report.

Reviewer (26 Dec 2026):
- Confirmed against the IAP 2021 text: cut-offs, dose table, 2,000 IU and 3,000 IU for 12 weeks, 60,000 IU x 5, maintenance, calcium 50 to 75 mg/kg/day (maximum 500 mg), X-ray at 4 and 12 weeks, CNNS figures, toxicity level. Biochemical table: IAP STG 2022.
- Corrected: calcitriol in VDDR type 1, 150 to 200 to 10 to 100 ng/kg/day (PMC12379410; the IAP STG table prints 150 to 200, about double the top of that range).
- Corrected: phosphate in X-linked disease, 35 to 75 in 4 to 5 doses to 20 to 60 mg/kg/day in 4 to 6 doses, IAP figure kept beside it (PMC12379410).
- Corrected: kidney scan yearly to every 1 to 2 years (PMC12187519).
- Corrected: hypophosphatasia "calcium is already high" to "normal or high"; the warning is about rickets doses.
- Corrected: two references that had split at a semicolon ("59:142)").
- Removed: the 14 mg/dL threshold for pamidronate; given over 4 hours (PMC11320677, which used 1 mg/kg).
- Added: upper limits of calcium by age (IAP 2021); tumour-induced osteomalacia (named in IAP STG 2022).
- Confirmed: early loss of milk teeth, pyridoxine-responsive fits and high calcium in the infant form (PMC11927361, PMC6958520).
- UNCHECKED (plain teaching): ages of normal bowing and knock knees; calcitriol "for a few days" in hypocalcaemic fits; drop strengths sold in India; ALP lower limit 140 IU/L; tooth loss "before 5 years".

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-rickets-wrist | in library | Lateral wrist radiograph in nutritional rickets: metaphyseal cupping and fraying (Figure 3) | Radiograph: Cureus 2026;18(10):e118677, CC BY 4.0, via PMC | 5ad1428435f03903d466b1cbc241be31d6e9db5519449a0f3fbc21178ad338e0 | after `b-rk-tests`: Cupping, splaying and fraying on the one film to ask for |
| paed-rickets-rosary | https://pmc-oa-opendata.s3.amazonaws.com/PMC12805410.1/cureus-0017-00000099346-i03.jpg | Chest X-ray: rachitic rosary in an 8-month-old with low calcium fits (Figure 3) | Radiograph: Cureus 2025;17(12):e99346, CC BY 4.0, via PMC | 571853130f99465a562712184d41cc6d13e51ae3598273f062f375c118c0111d | after `b-rk-signs`: The rosary on X-ray, in a baby who presented with fits |
| paed-trousseau-toddler | https://pmc-oa-opendata.s3.amazonaws.com/PMC13811499.1/cureus-0018-00000118677-i01.webp | Trousseau sign: carpal spasm in a toddler with vitamin D deficiency rickets (Figure 1) | Photo: Cureus 2026;18(10):e118677, CC BY 4.0, via PMC | b2cc62d8df85635ef0757545e542395e8375851d7079cee27073c44cf61a47d9 | after `b-rk-fit`: Tetany as the first sign of rickets |
| paed-rickets-nutritional-xlh | https://pmc-oa-opendata.s3.amazonaws.com/PMC13654777.1/fendo-17-1899612-g001.webp | X-rays: two children with nutritional rickets and one with X-linked hypophosphataemia (Figure 1) | Radiographs: Front Endocrinol (Lausanne) 2026;17:1899612, CC BY 4.0, via PMC | 5f5e5a32e4607779c962350827a47a06eddeee990d13717df09c3c97fb39332c | after `b-rk-types`: Films cannot separate nutritional from inherited rickets |
