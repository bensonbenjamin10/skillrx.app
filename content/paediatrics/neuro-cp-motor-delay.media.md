# Media plan: The stiff or late-moving child: examination, cerebral palsy, and the child who loses skills

- `h-cpm-exam`: none. Signs are tables; a film of a child's gait would show an identifiable child.
- `h-cpm-dx`: none. Types, tools and the work-up are tables and an algorithm.
- `h-cpm-care`: none. GMFCS levels and drugs are tables.
- `h-cpm-lost`: none. Diseases and tests are tables.

## Coverage map

- Encephalopathies (638): cerebral palsy `b-cpm-def` to `b-cpm-hip`; mitochondrial, autoimmune, hypertensive, bilirubin and burn encephalopathy `b-cpm-enceph`
- Neurologic evaluation (630): `b-cpm-watch`, `b-cpm-level`, `b-cpm-reflex`, `b-cpm-red`
- Neurodegenerative disorders of childhood (639): `b-cpm-regress`, `b-cpm-grey`, `b-cpm-names`, `b-cpm-window`
- Spasticity (752): `b-cpm-tight`, `b-cpm-tone`, `b-cpm-stop`, `b-cpm-case`, `b-cpm-hip`
- Left out: treatment of autoimmune encephalitis (men-encephalitis-acute and neurocut-movement-demyel); storage diseases (iem-storage-gsd-mps); lumbar puncture and EEG technique

## Verify

Confirmed while building:
- IAP cerebral palsy STG 2022 read: early signs, mimics and red flags, baclofen 10 to 15 mg in 3 doses with maximum 40 to 60 mg, diazepam 0.2 to 0.8 mg/kg/day, trihexyphenidyl 0.2 to 1 mg/kg/day, sitting by 2 years as a good sign, little evidence for stem cells and hyperbaric oxygen.
- IAP high-risk neonate STG 2022 read: general movements to 20 weeks, HINE under 57 at 3 months, under 40 predicts not walking.
- MRI 86 to 89% and HINE 90% sensitive after 5 months (PMC9641643). India 2.95 per 1,000 (PubMed 31300955).
- NICE NG62 page read: sitting by 8 months, walking by 18 months, hand preference before 1 year. NICE CG145 page read: diazepam at bedtime, baclofen raised over 4 weeks.
- Dystonia: baclofen suggested, routine trihexyphenidyl advised against (AACPDM 2024, PMC11579811). It differs from IAP 2022; the note gives both.
- OnabotulinumtoxinA in children: lower of 10 units/kg or 340 units in 3 months (US label on DailyMed). Extra care at GMFCS V (PMC13418215).
- Hip displacement by GMFCS III 41%, IV 69%, V 90%; 30% threshold (PMC12049940).

Reviewer (26 Dec 2026):
- Confirmed: baclofen 10 to 15 mg/day at 2 to 7 years, at most 40 mg, and 60 mg from 8 years (PMC12914613, PMC9361799); the note now gives the age. Trihexyphenidyl: AACPDM suggests against routine use, very low certainty, may be tried second line (PMC11579811); IAP dose read. Frequency of pain, epilepsy, hip, sight, hearing and intellectual disability (PMC6360173).
- Corrected: hip films. Old: one film for all at 12 to 24 months. New: 24 months at levels II and III, 12 to 24 months at IV and V, no routine film at level I; 12-monthly at III, 6-monthly at IV and V until stable; refer above 30% (Australian Hip Surveillance Guidelines 2020), or abduction under 30 degrees or pain (AACPDM care pathway). Paracetamol now has its 1 g maximum. Baclofen 60 mg in the question is now called above the limit for a boy of 5.
- Added: `b-cpm-gait`; `b-cpm-prevent` (magnesium sulphate RR 0.71, 60 to treat, PMC11082932; same as ptb-tocolysis-steroids-pprom); what to do in baclofen withdrawal.
- UNCHECKED (standard teaching): maximum in mg for diazepam and trihexyphenidyl (none found); baclofen under 2 years; treatment of baclofen withdrawal; ages when infant reflexes fade (agree with devt-milestones-screening); clues and enzymes in `b-cpm-names`; the National Trust Act naming CP.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Diazepam for spasm at most 40 mg a day: Kinderformularium (Dutch paediatric formulary). Baclofen from 3 months, at most 40 mg under 8 years and 60 mg from 8: Kinderformularium (Dutch paediatric formulary). Both fit the note. No limit in mg found for trihexyphenidyl; the US label has no child dose.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-cpm-kernicterus | https://pmc-oa-opendata.s3.amazonaws.com/PMC10007770.1/12883_2023_3125_Fig1_HTML.jpg | MRI of bilirubin brain injury at 8 days and 3 months, with a normal control (Figure 1) | MRI: BMC Neurol 2023;23:104, CC BY 4.0, via PMC | 572ea65e34221ab67031e53a5b5d7acc9ba78fb9189d2d7be86c95f7d985eadf | after `b-cpm-types`: Link the MRI to the cause of dyskinetic CP |
| paed-cpm-hip | in library | Pelvic radiograph: how to measure migration percentage in cerebral palsy (Figure 1) | Radiograph: J Clin Med 2026;15(6):2259, CC BY 4.0, via PMC | d51868398a6ec10b4b0e0452b7e92cf31f92e98be98af7d69aff607f77da43e8 | after `b-cpm-hip`: Measure hip migration on the X-ray |
| paed-cpm-mld | https://pmc-oa-opendata.s3.amazonaws.com/PMC13862592.1/247_2026_6796_Fig5_HTML.webp | MRI, spectroscopy and gall bladder ultrasound in metachromatic leukodystrophy (Figure 5) | MRI and ultrasound: Pediatr Radiol 2026;56(13):2900-2919, CC BY 4.0, via PMC | 4e8f134915104852232c7a82ec7baf2d63a2b7f6660056e2693455fdfa6ce795 | after `b-cpm-names`: Spot a disease that mimics CP |
