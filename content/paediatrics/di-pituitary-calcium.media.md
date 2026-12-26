# Media plan: Too much urine, too little calcium: vasopressin, parathyroid and gland clusters in children

- `h-dip-poly`: none. Tests and causes are an algorithm and tables; no picture in this set.
- `h-dip-water`: none. Doses and the three water problems are tables.
- `h-dip-low`: none. A drawing of the short fourth metacarpal would help later.
- `h-dip-many`: none. Lists and tables carry it.

## Coverage map

- Diabetes insipidus (596): definition, tests, causes, follow-up: `b-dip-what` to `b-dip-cop`; desmopressin and safety: `b-dip-ddavp`, `b-dip-notequal`, `b-dip-safe`
- Nephrogenic diabetes insipidus: one line only; taught in `tubular-rta-ndi`
- Other vasopressin disorders (597): SIADH, salt wasting, triphasic response: `b-dip-lowna` to `b-dip-siadh`
- Hypoparathyroidism (611): `b-dip-tet` to `b-dip-high`
- Pseudohypoparathyroidism (612): `b-dip-php`
- Hyperparathyroidism and high calcium (613): `b-dip-hyper`, `b-dip-hyperrx`
- Autoimmune polyglandular syndromes (608): `b-dip-aps`, `b-dip-case`
- Multiple endocrine neoplasia (609): `b-dip-men`, `b-dip-tears`
- Left out: vitamin D rickets and toxicity in full (`rickets-vitamin-d`), newborn low calcium (`nmet-idm-hypoglycaemia`), brain tumours (`cnstum-child`)

## Verify

Confirmed while building:
- Polyuria cut-offs by age, 3% weight limit, rise over 50% after desmopressin, copeptin 21.4 and 3.8 pmol/L with the warning on adult data, MRI and clinic follow-up schedule, germinoma seen years later: PMC13777344 (2026 review quoting the 2021 consensus guideline).
- Desmopressin: tablets start 50 mcg once or twice a day, 100 to 1,200 mcg a day; nasal 10 to 40 mcg (PMC11750692); route conversions 1 : 10 : 200 to 300, spray floor 10 mcg (Arch Dis Child Educ Pract 2016-310763, table is for 12 years and over); IAP enuresis STG 50 to 200 mcg a day; next dose after 1 to 2 hours of diuresis and dose sets duration (RCH Melbourne page read).
- Thiazide first in babies on milk, desmopressin at 3 to 12 months: PMC4084573. That series used 2 to 3 mg/kg/day of hydrochlorothiazide, above the DOSES.md limit of 2 mg/kg, so no dose is printed.
- Salt wasting against SIADH in TB meningitis, no fluid restriction: PMC7372311 (Misra and Kalita, SGPGI Lucknow).
- 3% saline and calcium gluconate: DOSES.md; calcium limit 20 mL also PMC10556444.
- Calcitriol by age, elemental calcium 25 to 50 mg/kg/day with 1,000 to 2,000 mg limit: PMC10556444. (Rickets uses 50 to 75 mg/kg/day, at most 500 mg: a different disease.)
- Pseudohypoparathyroidism targets and calcitriol: consensus text PMC6541219.
- Pamidronate 0.5 to 1 mg/kg over 4 to 6 hours: PMC13673774, PMC12962878; calcitonin 4 IU/kg 12-hourly, fades in 2 to 3 days: PMC11997545. FHH ratio under 0.01 and newborn severe form: PMC12838904.
- RET M918T first year, high-risk group at or before 5 years: PMC11746086, PMC13609479; phaeochromocytoma screening from 11 years: PMC12253982.
- APS-1 triad: PMC10199304.

Reviewer (26 Dec 2026):
- Corrected: nasal desmopressin "5 to 30 mcg a day under 12 years" to start 10 mcg once daily from 4 years, up to 30 mcg in a child and 40 mcg in an adult (current DDAVP Nasal Spray label, drugs.com).
- Corrected: MEN1 yearly blood tests "from about 5 to 10 years" to growth review from about 5 years, then calcium, prolactin and IGF-1 from about 10 years, every 1 to 3 years (Endo-ERN summary of the 2025 MEN1 recommendations).
- Confirmed: pamidronate limit of 90 mg a dose in refractory hypercalcaemia (Perth Children's Hospital monograph; 0.25 to 1 mg/kg). SIADH criteria: PMC13108065.
- Added: `b-dip-ion` (ionised and corrected calcium), `b-dip-siadhdx` (SIADH criteria, fluid 50 to 80% as in DOSES.md), `b-dip-hisign` (signs of high calcium), low potassium or high calcium as a cause of pale urine, metanephrines before thyroid surgery.
- Agrees with `tubular-rta-ndi`, `hypothyroid-thyroid` and `rickets-vitamin-d` on shared doses.
- UNCHECKED: urine osmolality of 700 mOsm/kg as good concentration; timing of the three phases after surgery; low-calcium cut-offs and the 0.8 albumin correction (standard teaching).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-germinoma-stalk-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13777344.1/dgag347f1.webp | Pituitary MRI over 2 years: germinoma with central diabetes insipidus (Figure 1) | MRI: J Clin Endocrinol Metab 2026;111(12):e2505-22, CC BY 4.0, via PMC | 9abd7e0fcafb7fa7f90908e5180fcbbfa5d99e8faab9d668ad1abb63d2026ac0 | after `b-dip-idio`: Why a thick stalk needs repeat MRI |
| paed-hypocalcaemia-long-qt | https://pmc-oa-opendata.s3.amazonaws.com/PMC9974353.1/cureus-0015-00000034352-i01.jpg | ECG: long QT from hypocalcaemia, on admission and on day 2 (Figure 1) | ECG: Cureus 2023;15(1):e34352, CC BY 3.0, via PMC | e3527e35ac28860fd74a020fdb1cad5e23435537990ccefc2eea5d22a4188eb3 | after `b-dip-tet`: The long ST and QT of low calcium, with a comparison |
| paed-basal-ganglia-calcium-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12159691.1/cureus-0017-00000084001-i02.jpg | CT: basal ganglia calcification in a child with hypoparathyroidism (Figure 2) | CT: Cureus 2025;17(5):e84001, CC BY 4.0, via PMC | 4c357ef2d2fd702b91501faa8993bc6ad0194df14f5ee131224a90d4c67330a0 | after `b-dip-long`: The late mark of long-standing hypoparathyroidism |
| paed-php-short-metacarpals | https://pmc-oa-opendata.s3.amazonaws.com/PMC13374807.1/cureus-0018-00000110964-i03.webp | Hand X-ray: short fourth and fifth metacarpals in pseudohypoparathyroidism (Figure 3) | X-ray: Cureus 2026;18(6):e110964, CC BY 4.0, via PMC | bd6ac96a3e037437d57889eb32804e140b616004152aac21894897a47907129a | after `b-dip-php`: The hand of Albright osteodystrophy |
