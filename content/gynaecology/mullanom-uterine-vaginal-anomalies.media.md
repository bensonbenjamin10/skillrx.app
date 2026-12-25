# Media plan: uterine and vaginal anomalies (Williams Gynecology, chapter 18)

- `h-mul-embryo`: none. The embryology and the names are short text and a table.
- `h-mul-septate`: `b-mul-bicorn`, MRI of a bicornuate uterus with the outer cleft measured.
- `h-mul-block`: `b-mul-ohvira`, MRI of septate uteri and of an obstructed hemivagina with an absent kidney.
- `h-mul-absent`: none. No clinical photographs of genitalia are used.
- `h-mul-preg`: none. Risks and care are tables.

No active lesson: the decisions are taught by the algorithm and the comparison tables.

## Coverage map

Written from knowledge of the subject, not from the book's text.

| Teaching point | Where |
| --- | --- |
| Embryology, failed steps, ASRM 2021 and ESHRE/ESGE classes, kidneys | `b-mul-embryo` to `b-mul-common` |
| Septate against bicornuate, imaging limits | `b-mul-image`, `b-mul-compare`, `b-mul-trap-hsg`, `b-mul-algo` |
| Septum evidence, selection, operation | `b-mul-trust`, `b-mul-guide`, `b-mul-incise` |
| Imperforate hymen, transverse and longitudinal septa, OHVIRA | `h-mul-block` |
| Agenesis, dilators, vaginoplasty | `b-mul-mrkh`, `b-mul-neo`, `b-mul-neopearl` |
| Differences of sex development in brief | `b-mul-dsd`, `b-mul-trap-cah` |
| Surrogacy and transplant in India | `b-mul-india` |
| Gartner duct cyst, T-shaped cavity | `b-mul-remnant` |
| Pregnancy with an anomaly, rudimentary horn | `h-mul-preg` |
| Work-up of primary amenorrhoea in general | left out: "Amenorrhoea: finding the level that failed" note in this folder |
| Operative detail of bowel and flap vaginoplasty | left out: work of a specialist centre |

## Verify

Checked while building:
1. Septum: ASRM 2024 septum guideline (PDF read); TRUST (PMC8058590); competing thresholds (PMC13669504, PMC9659481).
2. Renal anomalies, septum sites, prevalence (PMC11832971). Pregnancy odds (PMC13450140).
3. Transplant registry: 91 transplants, 44 births; Pune 2017 (PMC13061116).
4. Dilator success 90 to 96% (PMC12785829). Horn rupture (PMC13456749, PMC13319067).
5. Surrogacy ages and the rule for widows (Delhi health department FAQ).

Builder's unchecked list (settled in the review below):
1. Norethisterone 5 to 10 mg a day while waiting for surgery.
2. Hysteroscopy fluid limits of 1,000 mL and 2,500 mL.
3. Hydrocortisone 50 to 100 mg/m2 in a CAH crisis (Endocrine Society 2018).
4. Wording of ESHRE 2023 on septum surgery; HSG angles of 75 and 105 degrees.
5. Tamil Nadu 2019 order on surgery in infants; missing uterus in Rule 14 of the surrogacy rules.
6. Vecchietti traction of about 1 cm a day; cervical scans at 16 to 24 weeks.

### Review, 25 Dec 2026 (second agent)

This list replaces the unchecked list above.

- Confirmed: fluid limits 1,000 and 2,500 mL (BSGE/ESGE 2016, PMC5133285); hydrocortisone 50 to 100 mg/m2, then the same per day, 25 mg under 2 years (British Society for Paediatric Endocrinology, PMC10646833); missing uterus in Rule 14(a) (Gazette text, Tripura High Court copy); Tamil Nadu 2019 order with its life-threatening exception (Human Rights Watch, 29 Aug 2019); WHO 2025 suggests against septum resection in infertility without repeated miscarriage; HSG angles 75 and 105 degrees (PMC11832971); cervical scans at 16 to 24 weeks as general practice for women at risk (PMC12693418).
- Corrected: ESHRE on septum surgery, "impossible to recommend for or against", within trials (PMC9982362); norethisterone acetate 5 mg, at most 15 mg (PMC11973823; it said 5 to 10 mg); GnRH agonist flare behind a block (PMC11728002); Vecchietti 1 to 1.5 cm a day for 7 to 10 days (PMC7699514, PMC10045428).
- Added: lower fluid limits of 750 and 1,500 mL in older or ill women (PMC5133285); Gartner duct cyst and T-shaped cavity.
- UNCHECKED: advice on Gartner cysts and tuberculosis as a cause of a T-shaped cavity; operative steps for the hymen and septa. No source sets a progestogen dose for a transverse septum itself: the dose is from menstrual suppression in another obstructive uterine anomaly.
- Pictures: sha256, captions, CC BY 4.0 and margins checked.

Fact check 25 Dec 2026: confirmed holding the periods back until she can use dilators (PMC9634117, PMC11968043); could not confirm a progestogen dose set for a transverse septum (the dose stays borrowed from another blocked anomaly, PMC11973823).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| mullanom-bicornuate-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC11832971.1/13244_2024_1879_Fig9_HTML.jpg | Bicornuate uterus: variants and coronal MRI with a deep fundal cleft (Figure 9) | Scan: Insights Imaging 2025;16(1):40, CC BY 4.0, via PMC | 2bd53aff91bc3d9c1db19e50c3eaacbabd1dace7feb4fbfc286e4c92999171fa |
| mullanom-ohvira-septate-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC11832971.1/13244_2024_1879_Fig10_HTML.jpg | Septate uterus: variants, obstructed hemivagina with absent kidney, and partial septum on MRI (Figure 10) | Scan: Insights Imaging 2025;16(1):40, CC BY 4.0, via PMC | be0ddc35574dd2556ffef9861c3c66fb4980ccec228958896bc5b7370c3c6252 |
