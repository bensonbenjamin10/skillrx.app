# Media plan: Milky pleural fluid and the misshapen chest: chylothorax, pectus, scoliosis and narrow thorax

- `h-lngr-chyle`: none. Causes and fluid figures are tables; no picture needed.
- `h-lngr-treat`: none. The order of steps is an algorithm; no picture needed.
- `h-lngr-cage`: none. The shapes are compared in a table; no picture needed.

## Coverage map

- Chylothorax (465): causes `b-lngr-cause`, fluid `b-lngr-fluid`, side `b-lngr-side`, treatment `b-lngr-start` to `b-lngr-coco`, case `b-lngr-case`
- Skeletal diseases influencing pulmonary function (467): `b-lngr-tis` to `b-lngr-test`; pectus excavatum and carinatum, scoliosis, Jeune syndrome and rib anomalies in `b-lngr-types`
- Left out: empyema, haemothorax and hydrothorax (Pneumonia and empyema note); orthopaedic detail of scoliosis (ortho note in PLAN.md)

## Verify

Confirmed while building:
- Triglyceride above 110 mg/dL, cholesterol below 200, chylomicrons confirm (PMC13763971, PMC10472469); over 1,000 cells (PMC13257349); lymphocytes above 80% (PMC10472469).
- After heart surgery 4 to 9%, steps by output of 10 mL/kg/day, diet settles 71 to 79%, octreotide 1 to 4 mcg/kg/h, procedure after 2 to 4 weeks, loss of antithrombin (PMC13824066). Newborn units up to 10 mcg/kg/h or more (PMC13075649, PMC13605849; two 2026 reports reached 12 to 15).
- Commonest cause of pleural effusion in the newborn (PMC13783500). Duct crosses at T5, side of leak (PMC4093965). Lauric acid travels in chylomicrons (PMC10348387).
- Haller index 3.25 (PMC9026728, PMC13605206); bar out after 2 to 4 years (PMC13635399); brace corrects 73.8% (PMC13605206); Marfan and aortic root (PMC13605206).
- Thoracic insufficiency syndrome (PMC12842268); early-onset scoliosis and respiratory failure (PMC12842268). Jeune: 60 to 70% die in infancy (PMC13887106), kidney, liver and retina (PMC11866991).
- Arm span for predicted values (PMC13710326); FVC 60% and 50% steps, borrowed from neuromuscular guidance (PMC13049814, PMC13614003).
- Scoliosis angles agree with the surgery note on spinal deformity.

Reviewer (26 Dec 2026):
- Corrected: diet after the leak closes "about 6 weeks" to "2 to 6 weeks" (Cardiol Young 2022 consensus: 10 days to 6 weeks; UNC protocol 2024: 2 weeks, literature 2 to 8).
- Corrected: the early-onset curve question cited BrAIST, a trial of bracing in teenagers; reference changed.
- Added: the 10 mL/kg/day step (PMC13824066) is not universal; the 2022 consensus rests the gut above 20 mL/kg/day after 2 to 7 days of feed change. Rows for sirolimus and trametinib (PMC13415930, PMC13605849) and achondroplasia.
- Confirmed: octreotide 1 to 4 mcg/kg/h, bowel rest 7 to 14 days, intervention after 2 to 4 weeks (PMC13824066); up to 10 mcg/kg/h (UNC protocol). Milky when spun, pus clears (PMC12284682). Early-onset scoliosis, deaths and cor pulmonale (PMC12842268).
- UNCHECKED: spirometry from 5 to 6 years; no live vaccine while lymphocytes are low; achondroplasia sleep study and MRI (plain teaching); UDID certificate for a lasting chest deformity.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-noonan-lymphatics | https://pmc-oa-opendata.s3.amazonaws.com/PMC9249771.1/41598_2022_13806_Fig1_HTML.jpg | MR lymphangiography, Noonan syndrome with chylothorax (Figure 1) | MRI: Sci Rep 2022;12:11164, CC BY 4.0, via PMC | 9d800461eb7588b1c7bf942646525d8eb353aed53fcc962eace8986f769b5d64 | after `b-lngr-cause`: Explains faulty lymph vessels in the newborn row |
| paed-chylothorax-newborn | https://pmc-oa-opendata.s3.amazonaws.com/PMC13703455.1/children-13-01422-g001.webp | Left chylothorax in a newborn after surgery, X-ray and ultrasound (Figure 1) | X-ray and ultrasound: Children (Basel) 2026;13(10):1422, CC BY 4.0, via PMC | fae513903c8626d7d79e8217f219edda7070cac1fadd77ca1ad883cb617ee7e7 | after `b-lngr-side`: X-ray and ultrasound of the main topic |
| paed-jeune-chest | https://pmc-oa-opendata.s3.amazonaws.com/PMC13276319.1/gr2.jpg | Newborn chest X-ray in Jeune syndrome (Figure 2) | X-ray: Radiol Case Rep 2026;21(9):3819-3822, CC BY 4.0, via PMC | 1b5b0340f8f48bff61f07a1808dacd686d62e2f46fe5dd4a863412f4e55183c7 | after `b-lngr-types`: Rare shape best learnt by sight |
