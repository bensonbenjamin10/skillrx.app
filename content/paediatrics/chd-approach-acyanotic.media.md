# Media plan: The child with a murmur: approach to heart defects and the acyanotic lesions

- `h-chda-app`: none. No pictures in this set.
- `h-chda-shunt`: none. A chest film of plethora would help later.
- `h-chda-obst`: none. A film of rib notching would help later.
- `h-chda-long`: none. Tables only.

## Coverage map

- Cardiac development (469), epidemiology and genetics (473): `b-chda-what`, `b-chda-synd`. Embryology is one line
- History and examination (471): `b-chda-ask`, `b-chda-murmur`, `b-chda-nadas`, `b-chda-hum`
- Tests (472): `b-chda-tests`. Screening (474): `b-chda-pox`
- Left-to-right shunts (475): `b-chda-pvr` to `b-chda-preterm`; Eisenmenger: `b-chda-eisen`
- Obstructive lesions (476): `b-chda-ob`, `b-chda-critical`, `b-chda-cardio`
- Regurgitant lesions (477): `b-chda-leak`. General treatment (483): `b-chda-failure`, `b-chda-ie`, `b-chda-iedose`
- Left out: aortopulmonary window and partial anomalous veins (rare); catheter and MRI technique; rheumatic valve disease and endocarditis treatment (their own note)

## Verify

Confirmed while building:
- Closure ages, device limits, gradients, coarctation, regurgitation thresholds, PDA drugs, 6 months of endocarditis cover, Down syndrome lung disease from 6 months: Indian guidelines 2019 full text read (PMC6716301); IAP STG 2022 chapter 138 agrees.
- Pulse oximetry steps, 10 mL/kg fluid, prostaglandin on weak femoral pulses: ICMR STW July 2024 read; one repeat only: AAP 2025 report read.
- Furosemide 1 to 2 mg/kg every 6 to 12 hours, spironolactone, enalapril 0.1 to 0.5 mg/kg/day, digoxin 10 mcg/kg/day, 120 to 150 kcal/kg/day: IAP STG 2022 heart failure.
- Endocarditis list and doses: AHA wallet card read. Prostaglandin 0.05 to 0.1 mcg/kg/min: PMC6518252.

Reviewer (26 Dec 2026):
- Confirmed: ICMR 2024 oximetry steps, closure ages, device weights and gradients read again in PMC6716301 and IAP STG 2022; heart failure doses in IAP STG 2022.
- Confirmed: furosemide 40 mg a dose (PMC13025135); spironolactone 100 mg a day (GMHA paediatric heart failure order set); ibuprofen 10, 5, 5 mg/kg (PMC12939701); RBSK 2.0 offers free treatment for listed conditions, heart defects included (guideline text read).
- Corrected: enalapril maximum "40 mg a day" to "20 mg a day", to match `rhd-arf-endocarditis`; paediatric sources print 0.5 mg/kg/day and 10 to 40 mg a day, so the lower figure is kept.
- Corrected: enalapril "not under 2 weeks" to "in a newborn, only on a cardiologist's advice", with a kidney warning (renal failure in young infants with left-to-right shunts: study summary in the Royal Hospital for Women newborn sheet).
- Corrected: digoxin 10 mcg/kg/day now says preterm babies and older children need less (order set: 5 mcg/kg/day in both).
- Added: Nadas criteria (`b-chda-nadas`; components in Paediatr Indones 2023;63:267, threshold from a teaching page); natural history of VSD (`b-chda-vsdfate`; PMC6716301).
- UNCHECKED: enalapril 20 mg a day and digoxin 250 mcg a day as maxima in heart failure; oxygen target 92 to 95% in a large shunt; recurrence 2 to 5%; one quarter need help in year one; ages for ECG and heart size on X-ray. Amoxicillin 2 g and azithromycin 500 mg match the AHA adult dose.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Enalapril 20 mg a day in heart failure: Kinderformularium (Dutch paediatric formulary). Digoxin: Perth Children's Hospital monograph starts at 125 microgram twice a day at most, which is 250 microgram a day.
- Enalapril dose: the Dutch heart failure range is 0.15 to 0.3 mg/kg/day; the note's upper 0.5 is the IAP figure.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-large-vsd-cardiomegaly-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC8926061.1/fped-10-825298-g0003.jpg | Infant with a large VSD: chest X-ray with cardiomegaly; cranial scan (Figure 3) | Scans: Front Pediatr 2022;10:825298, CC BY 4.0, via PMC | 5b755bf7b40cc21ac34f84eee3881bea5228a0f1a6ff6331cd1f7589d582e565 | after `b-chda-lesions`: A big shunt gives a big heart and congested lungs |
| paed-coarctation-infant-3d-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12303967.1/fped-13-1541643-g003.jpg | 3D CT angiogram: coarctation of the aorta in a 1-month-old (Figure 3) | CT: Front Pediatr 2025;13:1541643, CC BY 4.0, via PMC | 2b039e6a63bf85fdb7a5a49c72a669c5b93bed37175e7444587a5be7f39255af | after `b-chda-ob`: Where the aorta narrows, and why the legs lose their pulse |
| paed-preterm-pda-echo | https://pmc-oa-opendata.s3.amazonaws.com/PMC13114828.1/children-13-00518-g001.jpg | Echo of a haemodynamically significant PDA in a preterm infant (Figure 1) | Echo: Children 2026;13(4):518, CC BY 4.0, via PMC | ba0d6d92f9f8305b10b7cb89f15b17d30b50ea0d253d926fa7a1768be7fa14c5 | after `b-chda-preterm`: How the duct is measured and its flow is seen |
