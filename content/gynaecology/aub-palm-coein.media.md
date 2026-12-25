# Media plan: abnormal uterine bleeding (Williams Gynecology, chapter 8)

- `h-aub-system`: none. Definitions and causes are two tables.
- `h-aub-workup`: none. The decision is taught by the algorithm `b-aub-algo`; a normal scan would be decorative.
- `h-aub-acute`: none. A regimen table and a walked case (`b-aub-case`).
- `h-aub-longterm`: none. Tables compare drugs and causes.
- `h-aub-surgery`: `b-aub-adeno-img`, ultrasound of diffuse adenomyosis (globular uterus, fan-shaped shadowing).

## Coverage map

Written from knowledge of the subject, not from the book's text.

| Teaching point | Where |
| --- | --- |
| Terms, limits of normal, old terms dropped | `b-aub-limits`, `b-aub-terms` |
| PALM-COEIN causes | `b-aub-palm`, `b-aub-ultrasound` |
| History, examination, tests; pregnancy and cervix first | `b-aub-firstvisit`, `b-aub-exclude` |
| Bleeding disorders | `b-aub-coag`, `b-aub-procedures`, `b-aub-case` |
| Ultrasound, saline sonography, hysteroscopy, MRI | `b-aub-imaging` |
| Endometrial sampling, postmenopausal bleeding | `b-aub-sample`, `b-aub-how`, `b-aub-blind` |
| Acute bleeding | `b-aub-resus` to `b-aub-case` |
| Chronic drug treatment, hyperplasia, iron | `b-aub-drugs` to `b-aub-iron` |
| Polyps, fibroids, adenomyosis, ablation, hysterectomy | `h-aub-surgery` |
| Fibroid pathology, degeneration, fibroids in pregnancy | left out: chapter 9 (Pelvic Mass) note |
| Endometrial cancer staging and treatment | left out: chapter 33 (Endometrial Cancer) note |
| Prepubertal bleeding | left out: chapter 14 (Pediatric Gynecology) note |

## Verify

Read while drafting (25 Dec 2026): ICMR Standard Treatment Workflow for HMB (tranexamic acid 1 g IV then 0.5 to 1 g oral, transfuse and refer below 7 g/dL, sample over 12 mm, hormones up to 40 mg a day, ormeloxifene listed); FOGSI AUB booklet (oral progestogen or pill first, bleeding screen); a Cleveland Clinic summary of ACOG's April 2026 postmenopausal bleeding guidance (the ACOG paper itself was not read).

From memory, to check:
1. FIGO regularity limits by age (7 days at 26 to 41; 9 days at 18 to 25 and 42 to 45).
2. ACOG acute regimens: conjugated oestrogen 25 mg IV every 4 to 6 h; combined pill three times a day for 7 days; medroxyprogesterone 20 mg three times a day for 7 days; tranexamic acid 1.3 g oral or 10 mg/kg IV, at most 600 mg. "Then once a day for 3 weeks" after medroxyprogesterone.
3. Prevalence of bleeding disorders (1 in 5 adolescents, 1 in 8 women with HMB).
4. NICE NG88: LNG-IUS indications, tranexamic acid 1 g three times a day for up to 4 days, no routine hormone tests.
5. RCOG/BSGE hyperplasia: under 5% progression in 20 years, 6-monthly biopsies, 3-monthly with atypia, about 4 in 10 with concurrent cancer.
6. Relugolix combination: about 7 in 10 respond, 24-month US limit. Ulipristal status by country.
7. Ormeloxifene schedule: 60 mg twice weekly for 12 weeks, then weekly for 12 weeks.
8. MoHFW 2022 guidelines on unnecessary hysterectomies.
9. Fluid deficit limits (1,000 mL hypotonic, 2,500 mL isotonic). MRI junctional zone 12 mm.
10. ACOG document titles in `source.guidelines` and references.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| aub-adenomyosis-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC13395283.1/uaag029f1.jpg | Ultrasound of diffuse adenomyosis with venetian blind shadowing (Figure 1) | Scan: BJR Case Rep 2026;12(4):uaag029, CC BY 4.0, via PMC | 0bf74f202720948d757b98b370a6be93ab6fb2c2dd1e8d2f914dbc98c5efd2bb |
