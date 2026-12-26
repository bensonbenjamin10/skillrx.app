# Media plan: The child who cannot breathe: distress, failure, oxygen and ARDS

- `h-rsp-see`: none. Signs, sites and the first steps are tables and an algorithm.
- `h-rsp-oxy`: none. Devices and flows are a table.
- `h-rsp-ards`: none. Criteria and ventilator targets are tables; no picture in this set.
- `h-rsp-other`: none. Collapse against pneumothorax is a table.

## Coverage map

- Respiratory distress and failure (86), approach to respiratory disease (421): `b-rsp-what` to `b-rsp-steps`
- Oxygen, high flow, CPAP: `b-rsp-when` to `b-rsp-cyl`
- ARDS and ventilation: `b-rsp-pard` to `b-rsp-adj`
- Chronic or recurrent symptoms (422): `b-rsp-chr`
- Pulmonary oedema (445): `b-rsp-oed`. Atelectasis (459): `b-rsp-air`, `b-q-rsp-airq`
- Pneumothorax (461): `b-rsp-air`, `b-rsp-ptx`, `b-rsp-case`. Pneumomediastinum (462): `b-rsp-med`
- Chronic respiratory insufficiency (468): `b-rsp-long`, `b-q-rsp-home`, `b-rsp-india`
- Left out: drug doses for intubation (sedation note), tracheostomy care, and each cause of stridor, wheeze and pneumonia (own notes in PLAN.md)

## Verify

Confirmed while building:
- PALICC-2 definition, severity cut-offs, possible ARDS, plateau 28 (32), driving pressure 15, tidal volume 6 to 8 (4 to 6), pH 7.20, SpO2 92 to 97%: PMC12257685, PMC13384215, PMC13797423. In severe ARDS one review gives 88 to 95% and one "above 92%"; the note says below 92% is acceptable once PEEP is set.
- PROSpect: 424 children, 75 units, no gain in ventilator-free days (Children's Hospital of Philadelphia page and a Penn Nursing report of 6 Nov 2026, naming The Lancet; the abstract was read at review).
- Devices, flows, cylinder sum: IAP oxygen STG 2022 (Ch-105), except newborn and infant prong flows. High flow 2 then 0.5 L/kg/min: PMC13486297, PMC13516637.
- Pneumothorax steps: IAP STG 2022 (Ch-052). Prazosin 30 mcg/kg, repeat at 3 hours: IAP scorpion STG (Ch-085). Home oxygen cut-offs: ATS 2019 (PMC6802853). Bubble CPAP trials: PMC11157334.

Reviewer (26 Dec 2026):
- Confirmed: PROSpect in the journal abstract itself (Lancet, Oct 2026, volume 408, issue 10566, Europe PMC 42956771): 424 of 600 planned children, 75 units, stopped early, no difference in ventilator-free days. WHO 2016 text: below 94% with emergency signs; prongs 0.5 to 1 newborn, 1 to 2 infant, 1 to 4 L/min older child. Cylinder formula, devices, pneumothorax and prazosin: IAP STG. Oxygenation index sum (20), driving pressure (28), 14 kg high flow (22 L/min).
- Corrected: pleurodesis "second time on the same side" to after a second recurrence, or the first attack with diseased lungs (IAP). Algorithm target at 5 minutes now 94% with emergency signs, to match the table. Head box: WHO advises prongs instead. IAP pneumonia threshold of 92% added, to match `cap-pneumonia-empyema`. Harms of prone position added from PROSpect.
- Added: `b-rsp-tube` (when to intubate, tube size PMC12936448 and PMC12788742, depth). Re-expansion oedema (IAP).
- UNCHECKED (standard teaching): no transfusion at 7 g/dL or more when stable; high flow failing at 50 to 60% oxygen; saturation 75 to 85% in blue heart disease; night ventilation lengthens life in Duchenne disease; tube depth of 3 times the size.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-bubble-cpap-bottle-circuit | https://pmc-oa-opendata.s3.amazonaws.com/PMC10208650.1/jogh-13-04040-F1.jpg | Low-cost bubble CPAP: water bottle and nasal prong circuit (Figure 1) | Photo: J Glob Health 2023;13:04040, CC BY 4.0, via PMC | ea1341ecd1f2bbba641f8509ed2e371e53c387901773daec75713959ca979805 | after `b-rsp-hfnc`: The pressure is the depth of the tube under water |
| paed-paediatric-ards-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13135679.1/cureus-0018-00000106357-i02.jpg | Chest X-ray: acute respiratory distress syndrome in a 5-year-old (Figure 2) | X-ray: Cureus 2026;18(4):e106357, CC BY 4.0, via PMC | 757b7b377385bf67de75bc651a0682f2bb61a115a2b1035b874f6fcf62e69d8e | after `b-rsp-pard`: White lungs on both sides in a ventilated child |
| paed-pneumothorax-shift-toddler-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC7294853.1/cureus-0012-00000008161-i03.jpg | Chest X-ray: left pneumothorax with mediastinal shift in a toddler (Figure 3) | X-ray: Cureus 2020;12(5):e8161, CC BY 3.0, via PMC | de7e4e846825b47a2dd5aea0e4a32b181bbcc5d0148895f3aa3054bdc6c0e351 | after `b-rsp-air`: Find the lung edge, then see which way the heart moves |
