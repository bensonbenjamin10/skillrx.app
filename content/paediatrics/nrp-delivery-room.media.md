# Media plan: The baby who does not cry: delivery room care and birth asphyxia

- `h-nrp-before`: none. Questions, kit list and bag test need no picture.
- `h-nrp-minute`: `b-nrp-mrsopa-img` (six corrective steps).
- `h-nrp-more`: `b-nrp-compress-img` (two-thumb compressions on a manikin), `b-nrp-uvc-img` (vein route, now after `b-nrp-uvcsteps`).
- `h-nrp-hie`: `b-nrp-hiemri-img` (diffusion MRI).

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
| paed-umbilical-vein-route | https://pmc-oa-opendata.s3.amazonaws.com/PMC8841780.1/fped-09-774705-g0001.jpg | Correct position of an umbilical venous catheter (Figure 1) | Diagram: Front Pediatr 2022;9:774705, CC BY 4.0, via PMC | d258ce1569fce7bcfa06fbfdd0609cde470d8652edf2c23d703e4434ce5cd745 | after `b-nrp-uvcsteps`: Anatomy of the umbilical vein route; the emergency depth (2 to 4 cm) is in the text and caption |
| paed-newborn-compression-techniques | https://pmc-oa-opendata.s3.amazonaws.com/PMC9954809.1/children-10-00283-g001.jpg | Four ways to compress a newborn chest, with their effect on the heart (Figure 1) | Photographs and charts: Children (Basel) 2023;10(2):283, CC BY 4.0, via PMC | 2a1bf062ea5576e20b682dd870149aecbefcb00037589f882308fa8af56fd6a0 | after `b-nrp-steps`: Hand position for two-thumb compressions, from the side and from the head end |
| paed-hie-diffusion-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC8947468.1/diagnostics-12-00645-g001.jpg | Diffusion MRI in severe hypoxic-ischaemic encephalopathy, day 5 (Figure 1) | MRI: Diagnostics (Basel) 2022;12(3):645, CC BY 4.0, via PMC | 997e8b3653bf28a1af434005f1b8d952707e6365a6ac41b1f82973c7180a5e46 | after `b-nrp-sarnat`: Where a severe lack of oxygen injures the term brain, and which sequence shows it |

## Deepened 26 Dec 2026

Added:
- Opening: when you meet it and what you will be able to do.
- `h-nrp-before`: primary and secondary apnoea, why each question is asked, tube sizes by weight, bag test.
- `h-nrp-minute`: head position, five steps of mask ventilation, how to count the heart rate, signs that it works, why saturation is read on the right hand.
- `h-nrp-more`: hands for compressions, what to do when the rate recovers, making 1 in 10,000, emergency umbilical line step by step, telling the parents.
- `h-nrp-hie`: the hour after, Apgar table, bedside grading, why cooling works, what to tell the parents, when to call.
- One question (`q-nrp-leak`), two cards (`c-nrp-14`, `c-nrp-15`), one picture (`b-nrp-compress-img`).
- `b-nrp-kit`, `b-nrp-steps` and `b-nrp-cool` are now lists: they compared nothing. Row ids kept as item ids.

New facts and sources:
- Bag test, C and E hold, towel under the shoulders, cord tied and cut about 1 cm above the skin, catheter 3.5 to 5 Fr, 2 to 4 cm until free backflow, light test for pneumothorax, stopping compressions above 60: IAP STG 2022 (NRP).
- Inflation 0.5 to 1 second, two-hand hold for a leak, laryngeal mask from 34 weeks, lower third of the sternum, changing the compressor every 2 to 5 minutes, ECG during compressions, bone needle if no vein: AHA/AAP 2025 page.
- Tubes 2.5 mm under 1 kg, 3.0 mm 1 to 2 kg, 3.5 mm above 2 kg; blade 1 term, 0 or 00 preterm; detector purple to yellow: Royal Hospital for Women, Sydney, intubation guideline.
- Vein wide and thin-walled, arteries small and thick-walled, filled closed catheter against air, liver injury from a wrong tip: Safer Care Victoria.
- 1 mL of 1 in 1,000 with 9 mL saline: arithmetic; same words in `shock-sepsis-arrest-pals`.
- Look again at 15 minutes, every 15 minutes for the first hour, 10% dextrose 60 mL/kg/day: ICMR STW post-asphyxial management.
- Apgar signs, repeat every 5 minutes to 20 if below 7: StatPearls NBK470569.
- Less blood per beat with two fingers: PMC9954809 (animal study).

UNCHECKED (plain teaching, no source opened): counting for 6 seconds and adding a zero; mouth before nose because of the gasp; words for the parents; side effects of cooling (slow heart, low platelets, bleeding).

Length: about 3,700 words without the picture texts, above the target, because of four hand skills.

Drawings wanted:
- After `b-nrp-bagsteps`: newborn head in profile, three positions (bent, level, over-stretched) with the airway open or shut; and the C and E hold on a mask that covers chin, mouth and nose but not the eyes.
- After `b-nrp-uvcsteps`: cut end of the cord with two small thick-walled arteries and one wide thin-walled vein, catheter entering the vein.
