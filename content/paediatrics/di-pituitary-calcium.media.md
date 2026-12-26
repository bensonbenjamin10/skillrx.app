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
