# Media plan: Blood products, the big spleen and the swollen gland

- `h-tsn-blood`: none. Thresholds and doses are tables.
- `h-tsn-react`: none. Reactions are a table.
- `h-tsn-spleen`: none. A table and an algorithm.
- `h-tsn-nodes`: none. Tables and one case.

## Coverage map

- Red cells (519): `b-tsn-rule`, `b-tsn-red`, `b-tsn-dose`, `b-tsn-one`. Erythropoietin: left out, since it belongs to kidney disease and is not routine in preterm babies
- Platelets (520): `b-tsn-plt`, `b-tsn-dose`
- Neutrophil transfusion (521): `b-tsn-gran`
- Plasma and cryoprecipitate (522): `b-tsn-plasma`, `b-tsn-dose`
- Risks of transfusion (523): `b-tsn-mass`, `b-tsn-special`, `b-tsn-first` to `b-tsn-india`
- Spleen anatomy, splenomegaly (534, 535): `b-tsn-palp` to `b-tsn-hyper`
- Hyposplenism, splenectomy (536): `b-tsn-asplen` to `b-tsn-looks`. Splenic trauma: in the Surgery note on the injured child
- Lymphatic system and vessels (537, 538): `b-tsn-lymph`
- Lymphadenopathy (539): `b-tsn-normal` to `b-tsn-case`
- Left out: newborn thresholds (nblood-anaemia-bleeding-polycythaemia); thalassaemia and sickle cell programmes (thal-sickle)

## Verify

Confirmed while building:
- Red cell line 7 g/dL, cancer 7 to 8, volume formula (rise x weight x 4), 5 mL/kg an hour and at most 150 mL an hour; platelet lines, 10 to 20 mL/kg or one pack from 15 kg; plasma 10 to 15 mL/kg; irradiation list including first and second degree relatives: PMC10940419, read. The note gives platelets as 10 to 15 mL/kg to agree with bleeding-itp-haemophilia.
- Lumbar puncture at 40,000 (British): PMC11885198 and PMC10940419. AABB 2025 lines agree with medicine/transfusion-components.
- Red cells at Hb 8 g/dL or less with ongoing fever in neutropenia: IAP STG 2022 febrile neutropenia, read.
- Granulocytes: benefit unproved, dose related: PMC12168426, PMC6068232.
- Asplenia: vaccines 2 weeks before or after, PPSV23 8 weeks after PCV and again after 5 years, MenACWY 2 doses 8 weeks apart, ceftriaxone 100 mg/kg (max 2 g): Canadian Paediatric Society page, read. Highest risk in the first 3 years: Perth Children's Hospital guideline, read.
- Penicillin V 125 mg to 5 years then 250 mg, at least 5 years after surgery (IAP): taken from haemolysis-g6pd-spherocytosis.
- Nodes: time frames, tuberculosis and cat scratch pattern, excision biopsy preferred: Royal Children's Hospital Melbourne page (2021), read. Size 2 cm or more, supraclavicular or mediastinal site linked to cancer: PMC12631647.

Reviewer (26 Dec 2026):
- Confirmed: cryoprecipitate 5 to 10 mL/kg at 10 to 20 mL/kg an hour (SHOT paediatric bookmark 2020); ceiling two pools, which is 10 single units (PMC10940419). Adenopathy: elbow over 0.5 cm abnormal, no regression at 4 to 6 weeks or not back to baseline at 8 to 12 weeks (AAFP 2016); under 1 cm in general, groin 1.5 cm (Akron Children's Hospital).
- Corrected: cryoprecipitate "1 unit per 5 to 10 kg" to about 1 single unit (15 to 25 mL, PMC12994111) per 5 kg, since 1 per 10 kg falls below 5 mL/kg. Vitamin K "1 mg IV" to 1 mg in a baby, 5 to 10 mg in an older child (as in hepatitis-alf). Penicillin V now 62.5 mg under 1 year, then 125 mg, with the step up at 2 (ICMR), 3 (US) or after 5 years (IAP), as in thal-sickle.
- Added: storage and matching table (`b-tsn-store`, storage as in medicine/transfusion-components); massive bleeding (`b-tsn-mass`: PMC10940419; tranexamic acid PMC13877160, PMC13844526); malaria risk without a spleen.
- UNCHECKED: furosemide first dose at most 40 mg in overload (agrees with the nephrotic note). One adult bag about 280 mL (Indian bags vary). Graft-versus-host disease 2 days to 6 weeks. First lumbar puncture in leukaemia at 50,000 (unit practice). Five mandatory tests in India (the Rules were not opened). Rh and ABO matching rules, and malaria risk without a spleen: standard teaching.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-howell-jolly-film | in library | Peripheral blood smear with Howell-Jolly bodies (Figure 1) | Smear: Int J Hematol 2025;122(6):885-92, CC BY 4.0, via PMC | 37322e760bd40c2a40716f55389a5aa5dc7408ff9cbeabe7a80e5c1408cf077c | after `b-tsn-asplen`: The film clue to a missing or non-working spleen |
| paed-tb-node-sinus-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC8523381.1/12519_2021_453_Fig3_HTML.jpg | Ultrasound of cervical tuberculous lymphadenitis with abscess and sinus in a child (Figure 3) | Ultrasound: World J Pediatr 2021;17(5):544-50, CC BY 4.0, via PMC | 36d67c90115b876fc08a490cb635e18fbbc8a4dc8c265498de39e17a34046782 | after `b-tsn-lump`: How a tuberculous node softens and tracks to the skin |
| paed-lymphatic-malformation-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13282129.1/rjag490f2.jpg | Axial T2 MRI of a macrocystic lymphatic malformation of the neck in a child (Figure 2) | MRI: J Surg Case Rep 2026;2026(6):rjag490, CC BY 4.0, via PMC | 9d00bca0136b651a79a335a03edbea67cf549c3d8dd62522c39a2e555e9a2509 | after `b-tsn-lymph`: Tells a cystic lymphatic mass from a solid node |
