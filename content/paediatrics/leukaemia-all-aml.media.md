# Media plan: Leukaemia in children, and the first 48 hours

- `h-leu-think`: none. Warning signs are a table. A blood film with blasts would help later.
- `h-leu-all`: none. Risk groups and phases are tables.
- `h-leu-emerg`: none. Doses are a table, with one algorithm.
- `h-leu-aml`: none. Tables and one case.

## Coverage map

- Epidemiology of childhood cancer (540): `b-leu-epi`, `b-leu-india`
- Molecular and cellular biology (541): `b-leu-bio`; genes in `b-leu-lab`, `b-leu-risk`, `b-leu-mrd`
- Principles of diagnosis (542): `b-leu-warn` to `b-leu-normal`, `b-leu-tests`
- Principles of treatment (543): `b-leu-phase`, `b-leu-princ`, `b-leu-tox`, `b-leu-after`, emergencies in `b-leu-four` to `b-leu-fn`. Radiotherapy and transplant technique: left out, specialist
- The leukaemias (544): `b-leu-allwhat` to `b-leu-brain`, `b-leu-amltab`, `b-leu-aplt`, `b-leu-case`
- Left out: lymphoma and histiocytosis (lymphoma-histiocytosis), solid tumours (their own notes)

## Verify

Confirmed while building:
- ICiCLe-ALL-14: risk groups, day 8 and residual disease cut-offs, phases, prednisolone 60 mg/m2, vincristine 1.5 mg/m2, mercaptopurine 60 mg/m2, methotrexate 20 mg/m2 weekly for 96 weeks, spinal methotrexate by age: PMC8805436, read.
- Pulsed against continuous prednisolone (588 and 606 children), survival at 3 years, anthracycline and induction death: PMC13366301, abstract passages read. NUDT15: PMC12816764.
- Fever with neutropenia: definitions, 60 minutes, piperacillin-tazobactam, cefepime, meropenem 40 mg/kg, vancomycin, antifungal at 96 hours and its doses: IAP STG 2022, read. Stopping rules: 2023 update, PMC10022858, read. Maxima 4 g and 2 g: Royal Children's Hospital Melbourne page. Caspofungin max 70 mg and vancomycin max 1 g: DOSES.md.
- Tumour lysis: 3 L/m2/day, 200 mL/kg/day at 10 kg or less, urine targets, rasburicase 0.2 mg/kg, no alkalinisation, red cells avoided and platelets to 50,000 in high counts: PMC8232653 and PMC7775926. Allopurinol 100 mg/m2 8-hourly, max 800 mg/day: PMC10772460. Single 1.5 mg vial, 3 mg over 30 kg, in Indian series: PMC12732761. Potassium treatment: DOSES.md.
- Indian AML trial at Chennai, Delhi and Puducherry: 17% induction deaths, 5-year survival about 41%: PMC9444698.
- Down syndrome leukaemia survival and transient disease: PMC13585845, PMC13870197. ATRA 25 mg/m2/day under 20 years: PMC3248341.
- Blinatumomab in newly diagnosed B-ALL: PMC13844358 (reports the randomised trial).

Reviewer (26 Dec 2026):
- Confirmed: dexamethasone in differentiation syndrome 0.25 mg/kg twice a day in smaller children, 10 mg twice a day over 40 kg: PMC6392047. Meropenem 40 mg/kg 8-hourly: IAP STG 2022; max 2 g: Perth Children's Hospital. Piperacillin-tazobactam 8-hourly and cefepime twice daily: IAP STG 2022. Spinal methotrexate by age, risk groups, 96 weeks: PMC8805436. Induction deaths 1.3% pulsed, 3.5% continuous (623 a group): PMC13366301.
- Corrected: tumour lysis "within 3 days of starting" to most within 3 days, risk to 7 days (Cairo-Bishop window, PMC10829167). Induction steroid: T-ALL changes to dexamethasone 10 mg/m2/day after the first week (PMC8805436).
- Added: ALL against AML in the laboratory (`b-leu-lab`); principles of treatment and drug leaks (`b-leu-princ`, leaks PMC13551316).
- UNCHECKED: co-trimoxazole prevention maximum 320 mg trimethoprim a day. Liposomal amphotericin 3 mg/kg is the low end of the IAP range of 3 to 5. Shares: leukaemia a third of childhood cancer, AML 15 to 20%, half with a count below 10,000, inherited risk 1 in 10. Live vaccines about 6 months after treatment. Marrow blast cut-offs (25% and 20%), stains, FAB names, outlook lists: standard teaching. ELN 2019, Cairo and Coiffier 2010 and the late effects guideline are cited but were not opened.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Co-trimoxazole prevention: Perth Children's Hospital monograph gives at most 160 mg trimethoprim a dose in children on cancer treatment.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-all-lymphoblasts | in library | Bone marrow aspirate packed with lymphoblasts in ALL (Figure 4) | Aspirate: Front Oncol 2026;16:1910421, CC BY 4.0, via PMC | 966c6c7989357ae9aa42ac5b6e76097a9574ce5c38359f892e83adbc42fdfaa6 | after `b-leu-lab`: What ALL blasts look like |
| paed-aml-auer-rod-child | https://pmc-oa-opendata.s3.amazonaws.com/PMC13491528.1/cureus-0018-00000113080-i02.webp | Marrow smear with myeloblasts and Auer rods in a child with AML (Figure 2) | Smear: Cureus 2026;18(7):e113080, CC BY 4.0, via PMC | 095583ffb7f54edb1634ff43f3fa238480547e25d8c62575a82fb9da596c90c4 | after `b-leu-lab`: The Auer rod separates AML from ALL |
| paed-tall-mediastinal-cxr | in library | Chest X-ray with mediastinal widening in T-cell ALL (Figure 1) | Radiograph: Cureus 2026;18(8):e113920, CC BY 4.0, via PMC | aa47fb28d8c46aa5c7c422703e334d721a9ea083c04bc396a5450f07ac9ee755 | after `b-leu-chest`: The chest mass that must be seen before sedation or steroid |
