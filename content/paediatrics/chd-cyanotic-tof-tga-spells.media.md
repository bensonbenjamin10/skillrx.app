# Media plan: The blue child: Fallot, transposition and the cyanotic spell

- `h-chdc-new`: none. No pictures in this set.
- `h-chdc-tof`: none. A boot-shaped heart film would help later.
- `h-chdc-others`: none. Egg-on-side and snowman films would help later.
- `h-chdc-live`: none. Tables only.

## Coverage map

- Fetal to neonatal transition (470): `b-chdc-trans`
- The blue, breathless newborn (478): `b-chdc-see` to `b-chdc-pge`, with `b-chdc-methb` for methaemoglobinaemia
- Low lung flow (479): `b-chdc-tofwhat` to `b-chdc-tofplan`; tricuspid atresia, Ebstein and pulmonary atresia in `b-chdc-rest`
- High lung flow (480): `b-chdc-tga`, `b-chdc-tgawhen`, `b-chdc-rest`, `b-chdc-single`
- Other malformations (481): `b-chdc-vasc`
- Complications and ward care: `b-chdc-comp`, `b-chdc-ward`
- Left out: double-outlet right ventricle, corrected transposition, heterotaxy (specialist care); surgical technique; pulmonary hypertension of the newborn (its own note)

## Verify

Confirmed while building:
- Spell steps: Indian guidelines 2019 (PMC6716301): saline 10 to 20 mL/kg, morphine 0.1 to 0.2 mg/kg, metoprolol 0.1 mg/kg over 5 min repeated every 5 min, esmolol 50 to 200 mcg/kg/min, phenylephrine 2 to 5 mcg/kg/min, ketamine 0.25 to 1 mg/kg. IAP STG 2022 chapter 190 agrees; its flowchart gives morphine 50 mcg/kg and its table 0.1 mg/kg. The lower table dose is used.
- Phenylephrine bolus: sources differ. MSD Manual 5 to 20 mcg/kg, at most 500 mcg (used). IAP 6 mcg/kg in the flowchart and 10 mcg/kg in the table: both inside that range. Morphine maximum 0.1 mg/kg: MSD Manual.
- Haemoglobin above 14, propranolol 1 to 4 mg/kg/day, repair ages, arch side, 22q11 about 20%, truncus 40%, switch timing, septostomy, no prostaglandin in obstructed anomalous veins: PMC6716301.
- Saturation below 80% as the point to start prostaglandin E1: ICMR STW July 2024. Dose 0.05 to 0.1, down to 0.02 mcg/kg/min: PMC6518252.
- Haematocrit 65% with symptoms: PMC12492695.

Reviewer (26 Dec 2026):
- Confirmed: spell steps, repair ages, switch timing, septostomy and truncus at 3 to 6 weeks in controlled failure read again in PMC6716301; spell table and flowchart in IAP STG 2022; SpO2 below 80% for prostaglandin in ICMR 2024.
- Confirmed: prostaglandin floor 0.01 mcg/kg/min (PMC10528554: 0.005 to 0.01 may be enough with an open duct; 0.01 worked in 83% of 154 infants). Target saturation 75 to 85% (PMC9701332, PMC10328954).
- Confirmed: hyperoxia test, 10 minutes, above 150 mmHg points to lungs (University of Maryland pearl; Pediatrics in Review, September 2011).
- Confirmed: ceftriaxone with metronidazole for brain abscess (PMC11297518, PMC13217194).
- Corrected: late transposition row "after 1 to 2 months" to "at 1 to 6 months" (PMC6716301). Caption "Not blue at all" changed, since lung arteriovenous malformation in that table is blue.
- Added: methaemoglobinaemia (`b-chdc-methb`); methylene blue 1 to 2 mg/kg IV (PMC13853622), over 5 minutes (PMC13062840).
- UNCHECKED (standard teaching): hyperoxia lower limit of 100 mmHg; lung share of fetal output 10 to 20%; time of duct closure; stroke mostly under 2 years and abscess over 2 years; oximeter near 85% and G6PD warning in methaemoglobinaemia.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-fallot-four-features-diagram | https://pmc-oa-opendata.s3.amazonaws.com/PMC13801274.1/children-13-01533-g002.webp | The four features of unrepaired tetralogy of Fallot (Figure 2) | Diagram: Children 2026;13(11):1533, CC BY 4.0, via PMC | dbb07cc24f7cb25049ffc6db735540a7a8d9e5f2d47c11de635e9da7ef3b3292 | after `b-chdc-tofwhat`: Four parts, and the path of the blue blood |
| paed-fallot-boot-shaped-heart-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC4548070.1/CRIPE2015-128409.001.jpg | Chest X-ray: boot-shaped heart of Fallot in a 4-year-old (Figure 1) | X-ray: Case Rep Pediatr 2015;2015:128409, CC BY 3.0, via PMC | a0c2766adfc1606a2f64d21b7f388fb90c71545a31ca7b26e3d7f257236ff489 | after `b-chdc-toffind`: Upturned apex, hollow pulmonary bay, dark lungs |
| paed-transposition-parallel-circuits-diagram | https://pmc-oa-opendata.s3.amazonaws.com/PMC13571778.1/cureus-0018-00000114544-i04.webp | Parallel circulations and mixing sites in transposition (Figure 4) | Diagram: Cureus 2026;18(8):e114544, CC BY 4.0, via PMC | 080eb5aab474dc4a4eb87e81aa87a950d03188b6a547da80009edd6586fcf934 | after `b-chdc-tga`: Two closed circuits: life depends on mixing |
| paed-tapvc-supracardiac-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC10637365.1/cureus-0015-00000046852-i01.jpg | Chest X-ray: supracardiac TAPVC with a wide upper mediastinum (Figure 1) | X-ray: Cureus 2023;15(10):e46852, CC BY 3.0, via PMC | 56062545a5bd5fc9d2181a8482421c3e859cf230ff6952c3016f009f8f40cd7a | after `b-chdc-rest`: A wide top above the heart hints at supracardiac TAPVC |
