# Media plan: Sepsis and meningitis in the newborn

- `h-nsep-who`: none. No pictures in this set; the content is tables and steps.
- `h-nsep-decide`: none. No pictures in this set; the content is tables and steps.
- `h-nsep-treat`: none. No pictures in this set; the content is tables and steps.
- `h-nsep-men`: none. No pictures in this set; the content is tables and steps.

## Coverage map

- Epidemiology, early and late onset, germs, risk (chapter 148): `b-nsep-what` to `b-nsep-flags`
- Decision to treat, tests, mimics: `b-nsep-algo` to `b-nsep-mimic`
- First hour, drugs, days, fungal infection and lines: `b-nsep-hour` to `b-nsep-adj`
- Meningitis: `b-nsep-menwhat` to `b-nsep-mentx`
- Prevention, outbreak, community treatment: `b-nsep-baby`, `b-nsep-india`, `b-nsep-prevent`
- Left out: congenital and perinatal viral infections (torch note); necrotising enterocolitis (its own note); early onset sepsis calculators, since they are built on Western rates

## Verify

Confirmed while building:
- Red and yellow flags, maternal risks, 32-week rule, watch 48 to 72 hours, stop at 48 hours with CRP below 12, durations 5 to 7, 10 to 14 and 21 days, saline 10 mL/kg over 30 to 60 minutes: ICMR STW text on disk.
- WHO 2024: ampicillin with gentamicin for at least 10 days, meningitis at least 3 weeks, dose intervals, amoxicillin for fast breathing at 7 to 59 days: recommendation pages (bigg-rec.bvsalud.org). WHO meningitis doses and gentamicin 3 to 4 mg/kg in low birth weight: WHO essential medicines page.
- India: gentamicin 5 mg/kg and amoxicillin 50 mg/kg twice a day for 7 days: PMC7755274, PMC8279773. Indian germs, deaths 36.6%, resistance 75 to 88%: PMC12021664.
- IAP meningitis STG 2022: ampicillin 50 mg/kg, normal CSF values. Its amikacin 10 mg/kg 8-hourly and gentamicin 2.5 mg/kg 8-hourly were not used, since once-daily dosing is the WHO form for newborns.
- CSF upper limit 14/mm3 at term: PMC13722749. Gram-negative meningitis 3 weeks or 2 weeks after a sterile CSF, no gain from dexamethasone: PMC13266169. Amphotericin, fluconazole and prevention doses: PMC12916204, PMC13801919. Meropenem 40 mg/kg 8-hourly in infants with meningitis: PMC13551919, PMC13244975. Ampicillin up to 100 mg/kg a dose: PMC11275925.

Reviewer (26 Dec 2026):
- Corrected (ICMR page image read): the red flag "distress after 6 hours with foul liquor or chorioamnionitis" is two separate red flags: distress starting more than 6 hours after birth; and a baby under 7 days whose mother has foul-smelling discharge or chorioamnionitis.
- Corrected: amikacin 15 mg/kg once a day for all, to 15 mg/kg with longer gaps in preterm babies (PMC13719479: 15 mg/kg every 24 to 48 hours; Australasian neonatal formulary 2024: every 36 to 48 hours in preterm in week 1). The Australasian dose is 12 mg/kg at term. NCDC 2025 file still not opened.
- Confirmed: meropenem 40 mg/kg every 12 hours under 32 weeks and under 14 days, else 8-hourly (PMC11275925). CSF over 20 cells (PMC13750973); IAP normal values fit the protein and glucose lines. Bone and joint infection 4 to 6 weeks (PMC13313743, PMC12727324). INIS trial, 3,493 infants (PMC4309652). Deaths 36.6% and 70% Gram-negative (PMC12021664). Aciclovir 20 mg/kg 8-hourly (torch note, IAP).
- Added: five-test sepsis screen with cut-offs (PMC13577043); germs and harm of meningitis.
- UNCHECKED (standard teaching): cefotaxime 12-hourly in week 1; protein 150 and glucose 30 mg/dL as cut-offs; up to half of survivors disabled; dopamine and dobutamine 5 to 10 mcg/kg/min; more deaths with gentamicin into the ventricles; ceftriaxone cautions; Staphylococcus aureus 14 days; brain abscess with Citrobacter and Cronobacter.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Amikacin 15 mg/kg once a day at term, 15 to 16 mg/kg every 36 to 48 hours in small preterm babies: Kinderformularium (Dutch paediatric formulary). Cefotaxime 12-hourly in week 1: Kinderformularium (Dutch paediatric formulary). Dopamine and dobutamine 5 to 10 microgram/kg/min: inside the Kinderformularium (Dutch paediatric formulary) range of 2 to 20.
- Corrected: amikacin after week 1. Old: every 36 hours in very preterm babies. New: every 36 to 48 hours until day 14 (Kinderformularium: 48 hours under 1,200 g, 36 hours at 1,200 to 2,800 g, to day 14).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-gbs-gram-camp | https://pmc-oa-opendata.s3.amazonaws.com/PMC12360271.1/cureus-0017-00000088300-i02.jpg | Group B streptococcus: Gram stain, blood agar, CAMP and bacitracin tests (Figure 2) | Micrograph and plates: Cureus 2025;17(7):e88300, CC BY 4.0, via PMC | 0b5409398984ff9dd7c20fc0b21a04b4635790357435f208ef343bedf6de98f0 | after `b-nsep-types`: Laboratory identity of group B streptococcus, an exam favourite |
| paed-neonatal-ventriculitis-us | https://pmc-oa-opendata.s3.amazonaws.com/PMC7666663.1/431_2020_3723_Fig1_HTML.jpg | Head ultrasound: neonatal ventriculitis against meningitis (Figure 1) | Ultrasound: Eur J Pediatr 2020;179(12):1969-1977, CC BY 4.0, via PMC | 0afda4e00262fb49c7a2f92f9eae4e2b6336ec7b550d6e32af78274bd7c0546a | after `b-nsep-mentx`: Signs of ventriculitis on bedside head ultrasound |
