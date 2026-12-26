# Media plan: The baby who does not cry: delivery room care and birth asphyxia

- `h-nrp-before`: none. The steps are an algorithm and tables. A photograph of a newborn is not needed.
- `h-nrp-minute`: none. The steps are an algorithm and tables. A photograph of a newborn is not needed.
- `h-nrp-more`: none. The steps are an algorithm and tables. A photograph of a newborn is not needed.
- `h-nrp-hie`: none. The steps are an algorithm and tables. A photograph of a newborn is not needed.

## Coverage map

- Preparation, cord: `b-nrp-ask`, `b-nrp-kit`, `b-nrp-cord`
- First steps, ventilation, oxygen, meconium: `b-nrp-algo` to `b-nrp-spo2`
- Tube, compressions, adrenaline, volume, stopping, diaphragmatic hernia: `b-nrp-steps`, `b-nrp-tube`, `b-nrp-stop`
- Transition to breathing (chapter 124): `b-nrp-why`; the first breath's physiology in one paragraph
- Encephalopathy and cooling: `b-nrp-hiewhat` to `b-nrp-transfer`
- Left out: the vigorous newborn's routine care and preterm lung disease (their own notes in PLAN.md)

## Verify

Confirmed while building:
- AHA/AAP 2025 neonatal page read (cord, temperature, pressures, oxygen, compressions, adrenaline, volume, cooling, stopping at about 20 minutes). IAP STG 2022 NRP read (saturation targets, volumes of adrenaline). Phenobarbitone 20 mg/kg over 15 minutes and glucose below 45 mg/dL: ICMR STW read.

Reviewer (25 Dec 2026)

Confirmed:
- Need for help (5 to 10%), ventilation within 60 seconds, 30 to 60 a minute, 20 to 30 cmH2O, oxygen by gestation, 3 to 1, compressions after 30 seconds of ventilation that moves the chest, cord, meconium, stopping: AHA/AAP 2025 page opened. Its drug, glucose and cooling sections could not be read by this reviewer.
- IV adrenaline 0.1 to 0.3 mL/kg with 3 mL flush, 10 mL/kg saline, saturation table, intubation for diaphragmatic hernia: IAP STG 2022.
- Tube depth weight + 6: PMC13516002. Number needed to treat 7: PMC10703341, PMC9853207 (8 in PMC12875882).
- HELIX: death or disability 50% against 47%, death 42% against 31%, authors advise against use: PMC8371331.
- No benefit from cooling at 33 to 35 weeks: trial PMC11851295, as summarised in PMC13703394.
- Phenobarbitone 20 mg/kg over 15 minutes, then 10 mg/kg over 10 minutes: ICMR STW.

Corrected:
- Cooling target 33.5 to 34.5 C to rectal 33 to 34 C (ICMR STW; 33.5 to 34.5 C kept as used by some protocols). Entry criteria changed from any one sign to the ICMR set, with 1.8 kg or more.
- 1 in 20 and 1 in 1,000 to up to 1 in 10 and a few in 1,000. Room 25 C to 25 to 28 C (ICMR).
- Glucose target 50 to 125 mg/dL added (ICMR). Phenobarbitone 15 to 20 minutes to 15 minutes; second dose added.
- Moderate encephalopathy outcome to about a third without cooling (PMC13524008).
- Question on adrenaline: 0.3 mL of 1 in 1,000 is 0.1 mg/kg, over three times the largest IV dose, not ten times the dose.
- Case title said five hours, the story said two. Cooling question and case now fit the ICMR criteria. HELIX authors' advice and the ICMR position are both stated.

Removed: EEG as an absolute condition for a cooling unit; the blanket ban on ice packs (ICMR allows them in a unit with one nurse to one baby; the note now bars them on the road).

UNCHECKED (plain standard teaching, no source opened):
- Mask, blade and tube sizes; suction 80 to 100 mmHg; pressure to 40 cmH2O at term; heart rate check after 15 seconds; tracheal adrenaline 0.5 mL/kg as the lower limit (IAP gives 1 mL/kg); saturation 91 to 95% as an upper limit after asphyxia.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Blades 00, 0 and 1, tubes 2.5, 3.0 and 3.5 mm, suction 100 mmHg: Royal Hospital for Women, Sydney. Pressure rarely above 40 cm H2O: Resuscitation Council UK 2025. Mask sizes stay standard teaching.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-mrsopa-steps | https://pmc-oa-opendata.s3.amazonaws.com/PMC13022702.1/gr1.jpg | MR SOPA: six steps to correct mask ventilation (Figure 1) | Diagram: Resusc Plus 2026;29:101288, CC BY 4.0, via PMC | 7ccda3b29fb3d56f4113467fd36e83b51a18e4f25d0f9dd23c964b4c8080168c | after `b-nrp-sopa`: Hand and head position for each letter of MR SOPA |
| paed-umbilical-vein-route | https://pmc-oa-opendata.s3.amazonaws.com/PMC8841780.1/fped-09-774705-g0001.jpg | Correct position of an umbilical venous catheter (Figure 1) | Diagram: Front Pediatr 2022;9:774705, CC BY 4.0, via PMC | d258ce1569fce7bcfa06fbfdd0609cde470d8652edf2c23d703e4434ce5cd745 | after `b-nrp-steps`: Anatomy of the umbilical vein route; emergency depth (2 to 4 cm, until blood flows) should be stated in the note text |
| paed-hie-diffusion-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC8947468.1/diagnostics-12-00645-g001.jpg | Diffusion MRI in severe hypoxic-ischaemic encephalopathy, day 5 (Figure 1) | MRI: Diagnostics (Basel) 2022;12(3):645, CC BY 4.0, via PMC | 997e8b3653bf28a1af434005f1b8d952707e6365a6ac41b1f82973c7180a5e46 | after `b-nrp-sarnat`: Where a severe lack of oxygen injures the term brain, and which sequence shows it |
