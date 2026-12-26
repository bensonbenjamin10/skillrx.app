# Media plan: Pneumonia in children: grade it, treat it, and find the pus

- `h-cap-look`: none. Rates, doses and stages are tables. A chest film of empyema could be added later.
- `h-cap-treat`: none. Rates, doses and stages are tables. A chest film of empyema could be added later.
- `h-cap-pus`: none. Rates, doses and stages are tables. A chest film of empyema could be added later.
- `h-cap-home`: none. Rates, doses and stages are tables. A chest film of empyema could be added later.

## Coverage map

- Community-acquired pneumonia (chapter 449): `b-cap-what` to `b-cap-switch`, `b-cap-xray`, `b-cap-slow`, `b-cap-recur`, `b-cap-prevent`
- Mycoplasma pneumoniae and Chlamydia pneumoniae (chapters 269, 271): `b-cap-bugs`, `b-cap-atypical`, `b-cap-myco`
- Pleurisy, effusions and empyema (chapter 451): `b-cap-signs`, `b-cap-stage`, `b-cap-empyema`, dry and tuberculous pleurisy in `b-cap-fluids`
- Pulmonary abscess (chapter 453): `b-cap-abscess`
- Hydrothorax and haemothorax (chapters 463, 464): `b-cap-fluids`, brief
- Left out: Legionella, hospital-acquired pneumonia and pneumothorax in full (other notes in PLAN.md)

## Verify

Confirmed while building:
- WHO 2024 guideline read: oral amoxicillin at least 40 mg/kg twice a day; 3 days for fast breathing where HIV is uncommon, 5 days for indrawing; the four signs of low oxygen; no drug named for 5 to 9 years.
- IAP STG 2022 community-acquired pneumonia, empyema and atypical pneumonia read: cut-offs, admission list, India amoxicillin 40 to 50 mg/kg/day, pleural fluid values, urokinase and streptokinase doses, tube removal, azithromycin and doxycycline doses, ceftriaxone range, linezolid caution.
- ICMR STW severe pneumonia 2019 read: ampicillin 100 to 200 mg/kg/day in four doses, gentamicin 5 to 7.5 mg/kg/day, 5 to 7 days in all, lung abscess 4 to 6 weeks, above 20 a minute over 5 years.
- Cloxacillin 50 mg/kg 6-hourly with gentamicin 7.5 mg/kg for staphylococcal pneumonia, 3 weeks: WHO pocket book of hospital care, first edition, read. IAP prints 50 to 100 mg/kg/day.
- Chylothorax triglyceride above 110 mg/dL: PMC13798727, PMC13824066. Haemothorax bleeding 1 to 2 mL/kg/h: PMC12788742. Haemothorax fluid haematocrit over half of blood: PMC4405523.
- PCV at 6 weeks, 14 weeks and 9 months: PMC13486357 and the NIS. SAANS dates: PMC12258345.

Reviewer (26 Dec 2026):
- Corrected: days for fast breathing, "3 in India" to "5 (IAP 2022, MoHFW respiratory infections guideline 2017); WHO 2024 accepts 3 where HIV is uncommon". Both Indian texts read; WHO wording is "three or five days".
- Confirmed: cloxacillin 50 mg/kg 6-hourly, 2 g a dose (MSF clinical guidelines: 25 to 50 mg/kg, 2 g from 12 years; flucloxacillin 50 mg/kg up to 2 g in PMC6567404). MoHFW 2017 gives cloxacillin 25 to 50 mg/kg 6-hourly. Ampicillin 2 g and vancomycin 1 g a dose (Atlanta guideline).
- Added limits: vancomycin 1 g a dose, ceftriaxone 4 g a day (MoHFW 2017: 4 g largest single dose), cefotaxime 50 mg/kg 8-hourly under 3 months (Perth Children's Hospital monograph; IAP 150 mg/kg/day).
- Confirmed: fluids at two thirds of maintenance (Royal Children's Hospital Melbourne). Lung abscess: 4 to 6 weeks (ICMR), drain if no better after 7 to 10 days (PMC5769901).
- Added: 60 a minute under 2 months; table for malnutrition, HIV, influenza (oseltamivir doses from IAP 2022, same as the ear, nose and throat note) and measles; site for needle decompression (IAP pneumothorax 2022).
- UNCHECKED: amoxicillin 1 g a dose, linezolid 600 mg, azithromycin 500 then 250 mg, doxycycline 100 mg as limits; repeat film rules and 4 to 6 weeks for shadows to clear; two pneumonias in a year or three ever; ceftriaxone with clindamycin as the pair for lung abscess (no guideline found that names it).

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Limits confirmed by Perth Children's Hospital monograph: amoxicillin 1 g a dose, linezolid 600 mg, azithromycin 500 mg, doxycycline 100 mg.
- Corrected: linezolid 8-hourly now only under 12 years; from 12 years 600 mg 12-hourly (Perth monograph; US label 2026). The note gave no age limit.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-lobar-consolidation-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC12468505.1/children-12-01248-g003.jpg | Chest X-ray: right upper lobe consolidation in a child (Figure 3) | X-ray: Children 2025;12(9):1248, CC BY 4.0, via PMC | e181a4c96701f61f5ff416f8335c01da070549233d57048caa8d7dae8e176ae8 | after `b-cap-tests`: Recognise a lobar shadow and keep necrosis in mind |
| paed-septated-effusion-xray-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC12837357.1/13052_2025_2168_Fig1_HTML.jpg | Septated pleural effusion in a 5-year-old, X-ray and ultrasound (Figure 1) | Scans: Ital J Pediatr 2025;52(1):11, CC BY 4.0, via PMC | 559dd144f6081ab2c21b58dbb9aab60f949a67deb9a810395b7c0d01bfef50a5 | after `b-cap-stage`: Strands on ultrasound mark the fibrin stage |
| paed-necrotising-pneumonia-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12468505.1/children-12-01248-g004.jpg | CT chest: necrotising pneumonia with cavities and effusion in a child (Figure 4) | CT: Children 2025;12(9):1248, CC BY 4.0, via PMC | 99a3216445b6660f20752d79edb08833c34acc440f3ee8a7d3da15634b6ac48f | after `b-cap-abscess`: Holes inside a solid lobe mean necrosis |
