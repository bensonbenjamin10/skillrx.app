# Media plan: The child with a thyroid problem: screening, thyroxine, goitre and Graves disease

- `h-thy-new`: none. The screening decision is an algorithm; no picture needed.
- `h-thy-treat`: none. Doses, targets and spoon steps are tables and lists.
- `h-thy-old`: none. Test patterns and goitre causes are tables.
- `h-thy-toxic`: none. Drugs and doses are tables; a child's face with eye signs would be identifiable.

## Coverage map

- Hypothyroidism (603): `b-thy-why`, `b-thy-causes`, `b-thy-algo` to `b-thy-central`, `b-thy-acq`, `b-thy-tests`, `b-thy-vwg`
- Thyroid development and physiology (601): `b-thy-why`, `b-thy-phys`
- Disorders of thyroxine-binding globulin (602): `b-thy-tbg`
- Thyroiditis (604): `b-thy-acq`, `b-thy-goitre` (Hashimoto, bacterial, subacute)
- Goitre (605): `b-thy-goitre`, iodine in `b-thy-india`
- Thyrotoxicosis (606): `b-thy-graves` to `b-thy-storm`; newborn in `b-thy-neo`
- Carcinoma of the thyroid (607): `b-thy-nodule`, `b-thy-cancer`; MEN2 has its own note (di-pituitary-calcium in PLAN.md)
- Left out: thyroid hormone resistance and transporter defects (rare); follow-up and radioiodine activity in cancer (specialist work)

## Verify

Confirmed while building:
- Screening: TSH above 20 (above 34 at 24 to 48 h), above 40 same-day vein sample, 20 to 40 second TSH at 7 to 10 days; venous cut-offs with T4 below 10 mcg/dL or free T4 below 1.17 ng/dL; retest at 3 years; visit timetable (ISPAE 2018 abstracts, PubMed 29380252 and 29455331; PMC10305877).
- Treat at TSH above 20 even with normal free T4; the 6 to 20 group after 21 days; central disease; stop for 4 weeks to retest, TSH 10 or more is permanent; hearing test; heart defects; Down syndrome and twins; knee X-ray (PMC8001676).
- Unit factor 2.2, second screen at 2 weeks, scan up to 7 days after starting, doses by age and 100 mcg/m2, incidence 1 in 1,000 to 1,500 (IAP hypothyroidism STG 2022). 10 to 15 mcg/kg and free T4 in the upper half (AAP 2023, PubMed 36827523).
- Graves: carbimazole 0.5 to 0.7, methimazole 0.1 to 1, propranolol 1 to 2 mg/kg/day (IAP hyperthyroidism STG 2022); 0.25 to 0.75 and 0.15 to 0.5 mg/kg, no propylthiouracil, at least 3 years, 20 to 30% remission at 2 years, radioiodine ages, Lugol 5 to 10 drops three times daily (PMC9142815).
- Newborn of a Graves mother: TRAb first, tests on days 3 to 5 and 10 to 14, methimazole for 1 to 2 months (PubMed 26980880); 0.4 to 0.5 mg/kg/day used in PMC11352502, propranolol 2 mg/kg/day in PMC12952108.
- Storm hydrocortisone 5 mg/kg 6 to 8-hourly, max 100 mg (PMC13199163); propranolol 0.5 mg/kg 6-hourly (PMC11027768).
- Nodule over 1 cm malignant in 20 to 25%, 5 to 10% in adults (PMC9716393). RET ages agree with content/medicine/men-syndromes. Van Wyk-Grumbach (PMC13671379). Left-sided bacterial thyroiditis (PMC13727578). Mild TSH rise: PMC6397829. Salt 15 ppm: PMC13678325; 30 ppm agrees with content/medicine/hypothy-diagnosis-treatment.

Reviewer (26 Dec 2026):
- Confirmed: carbimazole limit 30 mg a day (PMC12022562); storm 0.75 to 1.3 mg/kg carbimazole = 0.5 to 1 methimazole (European guideline 2022, PMC9142815); 4 hours from iron, calcium and soy (SickKids family sheet); a low start with steps in severe long-standing disease (IAP STG 2022; PMC7408157 starts at 25 mcg a day).
- Newborn methimazole: 0.35 to 0.5 mg/kg/day used in reports (PMC13728271, PMC13221929); the lower end fits the Scottish paediatric endocrine group's carbimazole 0.2 to 0.75 mg/kg/day (0.75 if symptomatic). Text now says start near the top in an ill baby, and gives carbimazole.
- Added: thyroxine 8 to 10 mcg/kg at 3 to 6 months and 6 to 8 at 6 to 12 months (PMC7408157); hashitoxicosis row (IAP STG 2022); block `b-thy-iodine` (urine iodine 100 mcg/L: PMC12766105).
- Corrected: dose question weight 3.2 to 3.4 kg, so that 50 mcg stays within 15 mcg/kg.
- UNCHECKED: repeating thyroxine after vomiting within 30 minutes; "quarter to a half" as the starting fraction; propranolol limit of 40 mg a dose (DOSES.md); goitre in over 5% of school children as the public health line; the two cretinism pictures; papillary cancer about 9 in 10; neonatal pulse and skull closure.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Newborn methimazole: 0.2 to 1 mg/kg/day in published use, 0.4 mg/kg/day advised for a term baby (Pediatrics 2016); propranolol 2 mg/kg/day (same paper; Scottish endocrine group). The 40 mg a dose limit for propranolol is still UNCHECKED.
- Newborn methimazole 0.5 mg/kg/day in 2 to 3 doses: Kinderformularium. It fits the note.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-sublingual-thyroid-scan | https://pmc-oa-opendata.s3.amazonaws.com/PMC13342014.1/11845_2026_4280_Fig1_HTML.jpg | Technetium scan of a sublingual thyroid in a newborn (Figure 1) | Scan: Ir J Med Sci 2026;195(3):1303-6, CC BY 4.0, via PMC | 98077f4c1aa44ba201a1af5e62a7f60c8b1c7e9aa7810ae3125d10a9a3ecddfd | after `b-thy-causes`: Dysgenesis on a scan: uptake under the tongue, empty neck |
| paed-vwg-pituitary-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC12832811.1/fped-13-1736671-g003.jpg | Pituitary MRI before and after levothyroxine in Van Wyk-Grumbach syndrome (Figure 3) | MRI: Front Pediatr 2026;13:1736671, CC BY 4.0, via PMC | 6c9ab3b0795b7d1024e0e882fd0cd3abe7f607b63b0386c3d377b1767ef3984e | after `b-thy-vwg`: A big pituitary that needs thyroxine, not surgery |
| paed-graves-doppler-scan | https://pmc-oa-opendata.s3.amazonaws.com/PMC13595247.1/luag271f1.webp | Graves disease in a 12-year-old: Doppler, technetium scan and course (Figure 1) | Imaging: JCEM Case Rep 2026;4(10):luag271, CC BY 4.0, via PMC | 64a98d55e19542f44b39d2092199738915e3d80d9fdad1e6ff0ac7571f4eae64 | after `b-thy-graves`: Diffuse flow and even uptake in Graves disease, and why to check the count first |
