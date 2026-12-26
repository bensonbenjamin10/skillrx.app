# Media plan: Chronic lung disease of the preterm baby (BPD): prevent, treat, send home

- `h-bpd-what`: none. The two grading systems are one table; no pictures in this set.
- `h-bpd-prevent`: none. Steps and steroid courses are tables and an algorithm.
- `h-bpd-later`: none. Care and discharge are a table and a list.

## Coverage map

- Chapter 127 (newborn view): definition, grades, mechanism, differential, prevention, postnatal steroids: `b-bpd-def` to `b-bpd-nsaid`
- Chapter 466 (respiratory view): established disease, nutrition, diuretics, bronchodilators, pulmonary hypertension, home oxygen, later lung function: `b-bpd-care` to `b-bpd-future`
- Left out: settings for long-term ventilation and tracheostomy care (specialist centre practice; light note). RDS, CPAP and surfactant doses are in "nresp-rds-ttn-mas-pphn".

## Verify

Confirmed while building:
- Jensen grades: PMC13599949, PMC13141234, PMC13386063 (hood oxygen also counts as grade 1 there).
- DART 0.075, 0.05, 0.025, 0.01 mg/kg 12-hourly, total 0.89 mg/kg: PMC13817302 and UC Davis table (March 2025). PREMILOC 1 mg/kg/day for 7 days then 0.5 for 3 days, total 8.5: PMC13739823, UC Davis.
- No dexamethasone in week 1, short low-dose course after 1 to 2 weeks on the ventilator, pH above 7.22, volume targeting, no budesonide in surfactant (PLUSS, BiB), hydrocortisone lowers no overall BPD in pooled trials: European consensus 2025, PMC13038240. It sets a saturation target of 90 to 94% under 28 weeks; this note keeps 91 to 95%, as in "nresp-rds-ttn-mas-pphn".
- Caffeine 36% against 47%: PMC12378787, PMC11303306. Doses: DOSES.md.
- ERS 2020 read in full text: saturation 90 to 95%, bronchodilators for subgroups, no routine inhaled or systemic steroids, diuretics only for fluid retention and weaned by growth.
- ATS home oxygen: see the reviewer correction below. Glasgow neonatal guideline uses a mean of 93% or more.
- Energy 120 to 150 kcal/kg/day, fluid 135 to 150 mL/kg/day: PMC13437969. Furosemide 1 mg/kg IV or 2 mg/kg oral 12-hourly: PMC13715501.
- Echo at 36 weeks: PMC11204350, PMC11354795. Sildenafil 0.3 to 0.5 up to 1 mg/kg, at most 10 mg 8-hourly: PMC11354795.
- Indian series, 41.5% any BPD, 15.1% moderate or severe, Delhi government unit: PMC12498170.
- Nirsevimab doses and Indian indications: same as "bronchiolitis-croup-epiglottitis" and "imm-schedule-catchup-aefi".

Reviewer (26 Dec 2026):
- Corrected: home oxygen line (text and card c-bpd-10) from 93% or less to 90% or less under 1 year; 93% applies from 1 year. ATS 2019, PMC6802853.
- Confirmed: vitamin A 5,000 IU IM three times a week for 4 weeks, PMC13201015, PMC12240376. DART sum 0.89 and PREMILOC sum 8.5 mg/kg recalculated.
- Added: late hydrocortisone (STOP-BPD, combined outcome 71% against 74%), PMC12291945; no clear pooled gain from early hydrocortisone, PMC13038240.
- Added: `b-bpd-vent`, breaths of 10 to 12 mL/kg, 0.6 s or more, slow rate in established severe BPD, PMC13051108 (experience, not trials).
- UNCHECKED, standard teaching: NICHD 2001 grades, old and new BPD, side effects of long diuretic use, time to leave oxygen, later outlook, sildenafil harm in pulmonary vein narrowing or left heart failure, antenatal steroid and BPD, tracheostomy timing.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-bpd-course-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC12127374.1/fped-13-1504180-g001.jpg | Chest films of one preterm baby from RDS to severe BPD, 26 to 56 weeks (Figure 1) | X-ray: Front Pediatr 2025;13:1504180, CC BY 4.0, via PMC | fdb7710327cc289712450a94ce89e5e3aeca9112cdf1ec0530adcae7b660e830 | after `b-bpd-look`: How the film changes as RDS becomes BPD |
| paed-bpd-xray-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC8921108.1/247_2021_5250_Fig3_HTML.jpg | BPD on chest film and CT in the same baby (Figure 3) | X-ray and CT: Pediatr Radiol 2022;52(4):643-60, CC BY 4.0, via PMC | 8ea1f0dcb793e20518c48f0160c747a036db9dc8e928402ebce95d309800d149 | after `b-bpd-vent`: A plain film can hide cysts and trapped air |
