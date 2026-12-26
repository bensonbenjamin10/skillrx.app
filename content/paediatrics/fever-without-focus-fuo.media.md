# Media plan: The child with fever and nothing to see: no focus, and fever that will not go

- `h-fvr-first`: none. The traffic light and fever drugs are tables.
- `h-fvr-baby`: none. Age, markers and drugs are tables; the plan is an algorithm.
- `h-fvr-older`: none. Fever days are a table. An eschar photograph belongs to the rickettsia note.
- `h-fvr-long`: none. Causes and device infections are tables.

## Coverage map

- Fever, measuring it, traffic light, fever drugs (chapter 219): `b-fvr-what` to `b-fvr-comfort`
- Newborn and young infant (chapter 220): `b-fvr-why` to `b-fvr-vaccine`
- Older child, occult bacteraemia, urine, fever by day in India (chapter 221): `b-fvr-child` to `b-fvr-return`
- Fever of unknown origin (chapter 222): `b-fvr-fuo` to `b-fvr-trial`
- Device infections: central line, shunt, dialysis and urine catheter (chapter 224): `b-fvr-device`, `b-fvr-prevent`
- Left out: treatment of urine infection, Kawasaki disease, scrub typhus, systemic arthritis and leukaemia in detail (their own notes in PLAN.md); newborn sepsis detail is in the newborn sepsis note.

## Verify

Confirmed while building:
- IAP STG 2022 fever without focus (text and both flowcharts read): urine rules, 12 to 24 hour review, no oral antibiotic, vaccine fever timing, occult bacteraemia below 1%.
- NICE NG143 PDF read: traffic light, tachycardia limits, tests and lumbar puncture under 3 months, white count limits, ampicillin cover under 3 months, Kawasaki disease from day 5. Its update page shows only link changes after 2021 (latest November 2025).
- AAP 2021 marker cut-offs: PMC9986852, and a children's hospital pathway revised in 2026. No newer AAP version found.
- Serious bacterial infection 5 to 15% at 29 to 90 days, mostly urine: PMC13725946.
- Paediatric FUO definitions (8 days, 38.3 C): PMC13485945, PMC12220920. Line culture gap of 2 hours: PMC13784511, PMC13455287. Peritonitis count of 100 with over half neutrophils: PMC13609861. Shunt infection within 6 months: PMC13862584.
- Doxycycline dose and 48-hour rule: IAP STG 2022 rickettsial disease. Ibuprofen 10 mg/kg: PMC12357452.
- Newborn doses, ceftriaxone, piperacillin-tazobactam, aciclovir and vancomycin follow DOSES.md and the notes on newborn sepsis, shock, meningitis and HIV.

Reviewer (26 Dec 2026):
- Confirmed: ceftriaxone 50 mg/kg once a day over 28 days, 50 mg/kg 12-hourly if CSF is abnormal, none up to 28 days (Children's Hospital of Philadelphia pathway); neutrophil limit 5,200 when there is no procalcitonin (PMC12409484); line removal for severe sepsis, S. aureus, Pseudomonas, fungi, or cultures positive after 72 hours of treatment, same rules in children, 2-hour gap (IDSA 2009, PMC4039170); dialysis catheter out if fluid is not clear after 5 days (ISPD 2016, PMC5033625).
- Corrected: first-week row had no meningitis drug: cefotaxime 50 mg/kg every 12 hours added (note `nsepsis-meningitis`). Table now warns against ceftriaxone up to 28 days.
- Added: length of treatment for a line infection (IDSA 2009, PMC4039170; Candida 14 days and the short S. aureus course recalled), periodic fever (standard teaching).
- UNCHECKED: ibuprofen from 6 months and 400 mg maximum; stopping antibiotics at 36 to 48 hours; drug fever gone within about 72 hours; hub scrub of 15 seconds; order of FUO causes in India (no figure given).
- Admitting all babies up to 28 days is a cautious choice for India: IAP starts its flowchart at 29 days; AAP lets some go home at 22 to 28 days.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-infant-meningitis-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC12702518.1/cureus-0017-00000096850-i01.jpg | Head ultrasound: widened echogenic sulci in infant meningitis (Figure 1) | Ultrasound: Cureus 2025;17(11):e96850, CC BY 4.0, via PMC | d4d89db6580050dd2fdcc25590bb500c22f80de3540309a0e1402bb8359a72ac | after `b-fvr-why`: Meningitis can hide behind fever alone in a young infant |
| paed-fuo-pet-colitis | https://pmc-oa-opendata.s3.amazonaws.com/PMC7188721.1/259_2020_4707_Fig3_HTML.jpg | FDG-PET/CT: colitis as the cause of unexplained fever in a child (Figure 3) | PET/CT: Eur J Nucl Med Mol Imaging 2020;47(6):1596-1604, CC BY 4.0, via PMC | 640cac418f42552c4ac6ce62015dbd1c5c97425b67147438d872fb06ab4b7425 | after `b-fvr-workup`: Long fever with weight loss: think of the bowel |
