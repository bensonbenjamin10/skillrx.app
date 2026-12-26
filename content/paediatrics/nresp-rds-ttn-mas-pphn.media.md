# Media plan: The newborn who breathes fast: RDS, wet lung, meconium, PPHN and apnoea

- `h-nrs-start`: none. No pictures in this set; the content is tables and steps.
- `h-nrs-rds`: none. No pictures in this set; the content is tables and steps.
- `h-nrs-term`: none. No pictures in this set; the content is tables and steps.
- `h-nrs-fall`: none. No pictures in this set; the content is tables and steps.

## Coverage map

- Respiratory distress syndrome (chapter 126): `b-nrs-rdsp`, `b-nrs-steps`, `b-nrs-lisa`
- Transient tachypnoea (128): `b-nrs-ttn`
- Meconium and other aspiration (129): `b-nrs-mas`
- Persistent pulmonary hypertension (130): `b-nrs-pphn` to `b-nrs-after`
- Apnoea (125): `b-nrs-apnoea`, `b-nrs-caf`
- Air leaks (132): `b-nrs-leak`, `b-nrs-needle`, `b-nrs-o2wash`, `b-nrs-dope`
- Pulmonary haemorrhage (133): one row in `b-nrs-leak`
- Left out: bronchopulmonary dysplasia and diaphragmatic hernia repair (their own notes); delivery room care of meconium (note `nrp-delivery-room`)

## Verify

Confirmed while building:
- Definition, Silverman score cut-offs, oxygen flow, CPAP rules by gestation, saturation 91 to 95%, film after 6 hours, feeding under 70 a minute, referral rules: ICMR STW text on disk.
- European Consensus 2025 (PMC13038240): CPAP 6 to 8, surfactant at 30% oxygen on 6 cmH2O or more, thin catheter, poractant 200 mg/kg, volumes 2.5 and 4 mL/kg, caffeine 20 then 5 to 10 mg/kg, steroids to 34 weeks, alarms 89 and 95%.
- Dexamethasone 6 mg every 12 hours, 4 doses: PMC12161439. Caffeine citrate and base: PMC13801070.
- PPHN: nitric oxide 20 ppm above an index of 25, ECMO figures, pre-ductal 95 to 98% in some units: PMC13652105. Sildenafil by tube 1 mg/kg 6-hourly and IV 0.4 mg/kg then 1.6 mg/kg a day: Indian trial PMC9137149.
- MAS in 3 to 12% of stained births, air leak in 10 to 30%, no gain from routine antibiotics: PMC10990371. Needle site: PMC9724522. No gain from nitrogen washout: PMC13347727.

Reviewer (26 Dec 2026):
- Confirmed: AHA and ATS 2015 guideline text read (thoracic.org summary): nitric oxide for term and near-term babies with an index above 25 (Class I, level A); sildenafil if nitric oxide fails (Class IIa). "Born at 34 weeks or more" added.
- Confirmed: Silverman table against the ICMR page image. PaCO2 40 to 50 mmHg lies within the UK ranges in PMC13652105. Starting CPAP 6 cmH2O (PMC13038240). Needle 22 gauge, second space (PMC9724522).
- ICMR's distress page prints the severe score as "5 >", its sepsis page as "above 6". The note keeps above 6 and gives ICMR's oxygen limit of 60 to 70% for CPAP failure.
- Corrected: side needle site from "fifth space, mid-axillary" to "fourth or fifth space, between the anterior and mid-axillary lines".
- Removed: "up to a quarter" of PPHN survivors with a problem.
- Added: film grades and liquor tests; running CPAP; betamethasone as the other steroid.
- UNCHECKED (standard teaching): gap of 5 to 10 points; caffeine stopped at about 34 weeks and 5 to 7 days of watching; TTN under 40% oxygen, 1 to 3 days, no diuretics or salbutamol; pulmonary haemorrhage steps; pneumopericardium needle; film grades; lecithin ratio of 2; betamethasone 12 mg, 2 doses; when CPAP is not to be used.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-rds-surfactant-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC7571988.1/medi-99-e22796-g001.jpg | RDS before surfactant, 2 hours after it, and later, chest films (Figure 1) | X-ray: Medicine (Baltimore) 2020;99(42):e22796, CC BY 4.0, via PMC | 85654bf9eaf59b74eaf9256a7fda2d2a687fc589e4f5468460a55b662004b17f | after `b-nrs-film`: The white lungs of RDS and how they clear after treatment |
| paed-mas-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC8005197.1/children-08-00246-g002.jpg | Meconium aspiration, chest film of a newborn (Figure 2) | X-ray: Children (Basel) 2021;8(3):246, CC BY 4.0, via PMC | 849914942c1d97104d37c506435236d0ece8e27bffcedc465d0df893cdf7f58a | after `b-nrs-mas`: Tells patchy meconium lung from the even haze of RDS |
| paed-neonatal-pneumothorax-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC11701141.1/fped-12-1466852-g001.jpg | Right pneumothorax with mediastinal shift in a newborn, chest film (Figure 1) | X-ray: Front Pediatr 2024;12:1466852, CC BY 4.0, via PMC | 8b3436d26f0e861e01a5c5af6b7fe8a0b27010784869a375ed1e88b815a6c005 | after `b-nrs-leak`: Recognise a large air leak with shift |
