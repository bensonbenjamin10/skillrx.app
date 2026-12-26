# Media plan: The newborn brain: fits, bleeds and birth injury

- `h-nbrain-see`: none. Signs and causes are tables; no picture needed.
- `h-nbrain-treat`: none. The drug steps are an algorithm and a table.
- `h-nbrain-ivh`: none in this set. A cranial ultrasound of each grade would help later.
- `h-nbrain-birth`: none. The three scalp swellings are a table.

## Coverage map

- Seizure types, jitteriness, causes, tests: `b-nbrain-what` to `b-nbrain-tests`
- Treatment steps, second drugs, stopping drugs: `b-nbrain-algo` to `b-nbrain-stop`
- Encephalopathy after asphyxia: brief in `b-nbrain-hie`; taught in full in `nrp-delivery-room`
- IVH, hydrocephalus after a bleed, white matter injury, prevention: `b-nbrain-why` to `b-nbrain-pvl`
- Scalp bleeds, nerve and spinal injury, stroke: `b-nbrain-scalp` to `b-nbrain-stroke`
- Left out: meningitis (`nsepsis-meningitis`), malformations and neural tube defects (`cns-malform-hydrocephalus-ntd`), the floppy infant (`floppy-dmd-sma-gbs`), vein of Galen and moulding: low yield

## Verify

Confirmed while building:
- ICMR neonatal seizures STW read: glucose below 45, dextrose 2 mL/kg then 6 mg/kg/min, calcium 2 mL/kg diluted 1:1 over 10 min, phenobarbitone 20 then 10 mg/kg, phenytoin 20 mg/kg over 20 min, lorazepam 0.05 mg/kg, midazolam 0.1 mg/kg then 1 to 18 mcg/kg/min, levetiracetam 40 mg/kg, stopping rules.
- IAP STG 2022 neonatal seizure (flowchart pages looked at): levetiracetam 50 then 40 mg/kg/day; lidocaine 2 mg/kg then 6 mg/kg/h, down by 2 every 12 h; amplitude EEG 70 to 80%. IAP allows a second phenobarbitone dose of 10 to 20 mg/kg; the note keeps the DOSES.md 10 mg/kg.
- ILAE advice (first line, stop before discharge whatever EEG or MRI shows, levetiracetam in heart disease, pyridoxine trial): PMC13394555. NEOLEV2 80% against 28%: PMC13824160. Pyridoxine 100 mg IV: PMC13297448.
- Ultrasound grading, 4 to 7 days, 4 to 6 weeks, about 36 weeks, hydrocephalus at 7 to 10 days: PMC7982529. Index above the 97th centile and horns above 6 mm: PMC12191494. Bleeds mostly within 72 h: PMC10864433.
- Subgaleal bleed crosses sutures: PMC6313086. Biceps at 3 months: PMC13793105. MRI in week 1: PMC13510281. Cooling criteria: ICMR post-asphyxial STW.

Reviewer (26 Dec 2026):
- Confirmed: ICMR and IAP seizure steps and doses re-read; valproate risk of liver failure under 2 years or in metabolic disease (PMC10343462); magnesium sulphate lowers cerebral palsy (PMC13539583); cooling criteria and targets agree with `nrp-delivery-room` and ICMR.
- Corrected: lidocaine "never after phenytoin" to "avoid after phenytoin" (PMC13297448 and the CHEO drug manual advise caution, not a ban); added ECG, and a lower dose in preterm or cooled babies (standard teaching, no figure given). White matter cysts 2 to 4 weeks to 2 to 6 weeks (PMC13703394). Erb exercises from about 1 week to 1 to 2 weeks after rest (PMC13572531). Cooling: added proof of insult, 33 to 34 C, 72 hours.
- Added: when to treat (IAP); phenobarbitone maintenance 3 to 5 mg/kg/day (PMC13874317, PMC13361795); phenytoin maintenance 5 mg/kg/day in 3 doses (IAP).
- UNCHECKED: outlook wording by IVH grade; phenobarbitone to prevent IVH gives no benefit and more ventilation; hand preference before 1 year; hourly head measurement in subgaleal bleed.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-neonatal-seizure-eeg | https://pmc-oa-opendata.s3.amazonaws.com/PMC11502487.1/41390_2024_3207_Fig2_HTML.jpg | Start of a newborn seizure on EEG (Figure 2) | EEG: Pediatr Res 2024;96(4):896-904, CC BY 4.0, via PMC | 9786f7e5fda59450a963d537207c3900b68ad5518c8003ebf40d894eafbb09fa | after `b-nbrain-tests`: What an EEG seizure looks like in a newborn: rhythmic, growing, spreading |
| paed-hie-mri-patterns | https://pmc-oa-opendata.s3.amazonaws.com/PMC10047577.1/children-10-00446-g003.jpg | MRI patterns of injury in hypoxic-ischaemic encephalopathy (Figure 3) | MRI: Children (Basel) 2023;10(3):446, CC BY 4.0, via PMC | e92fbc8dfc4cf11107fec46b64301f49f8b5e9fe20f4a135840a680467d87c4b | after `b-nbrain-hie`: The two main MRI patterns after asphyxia, and the mixed one |
| paed-ivh-grade4-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC12283540.1/13244_2025_2030_Fig6_HTML.jpg | Grade 4 haemorrhage on cranial ultrasound, front to back (Figure 6) | Ultrasound: Insights Imaging 2025;16:158, CC BY 4.0, via PMC | dc9a9b5aa537f7292c53c02f4b1e7af4be1ff94e74edd66b66f28a435edbcc6d | after `b-nbrain-grade`: The fan-shaped bright area that makes a bleed grade IV |
| paed-pvl-serial-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC12283540.1/13244_2025_2030_Fig9_HTML.jpg | Periventricular leukomalacia on ultrasound at days 1, 14 and 28 (Figure 9) | Ultrasound: Insights Imaging 2025;16:158, CC BY 4.0, via PMC | ae3600bd79838f237a0c0d1ac1aa464cbbc42c59b041c5e51e63d760e707854f | after `b-nbrain-pvl`: Why the scan is repeated: cysts come weeks later |
