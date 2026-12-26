# Media plan: Diphtheria, whooping cough, tetanus and botulism: four toxins

- `h-dpt-dip`: none. No pictures in this set; the teaching is in tables and an algorithm.
- `h-dpt-per`: none. No pictures in this set; the teaching is in tables and an algorithm.
- `h-dpt-tet`: none. No pictures in this set; the teaching is in tables and an algorithm.
- `h-dpt-prev`: none. No pictures in this set; the teaching is in tables and an algorithm.

## Coverage map

- Diphtheria (chapter 233): `b-dpt-pic` to `b-dpt-dcontact`
- Pertussis (243): `b-dpt-stage` to `b-dpt-pcare`
- Tetanus (257): `b-dpt-tpic` to `b-dpt-which`, `b-dpt-case`
- Botulism (256): `b-dpt-bot`, `b-q-dpt-botq`
- Vaccines: `b-dpt-sched`, `b-dpt-stop`; full schedule and catch-up in `imm-schedule-catchup-aefi`
- Left out: skin diphtheria, wound botulism in adults

## Verify

Confirmed while building:
- Antitoxin 20,000, 40,000 and 80,000 units, no routine skin test, macrolide first, azithromycin 10 to 12 mg/kg and erythromycin 10 to 15 mg/kg 6-hourly with maxima: WHO 2024 text read. 14 days and infusion times: MSF diphtheria page read. IAP doses, skin test, contact doses by 30 kg, heart and nerve timing, 2018 case count: IAP STG 2022 Ch 129 read.
- Pertussis stages, azithromycin 10 mg/kg for 5 days, admission under 4 months, contacts within 21 days: IAP STG Ch 113. Age-split doses and maxima: Children's Mercy dosing page (the CDC page itself could not be opened).
- Tetanus immunoglobulin 500 units at any age, metronidazole and diazepam doses for newborn and child: MSF tetanus page read. Magnesium 75 mg/kg (5 g): WHO 2010 text read.
- Botulism immunoglobulin 50 mg/kg: PMC11539782. No aminoglycosides: PMC11322261.
- Schedule, Td for DPT from 7 years, true reasons to stop: same as `imm-schedule-catchup-aefi`.

Reviewer (26 Dec 2026):
- Confirmed: antitoxin 20,000, 40,000 and 80,000 units and macrolide doses (WHO 2024 text); infusion times (MSF); IAP Ch 129 doses, contacts by 30 kg, case counts; IAP Ch 113. Tetanus immunoglobulin, metronidazole, diazepam and the wound table (MSF tetanus page).
- Magnesium decided: keep WHO 75 mg/kg (at most 5 g; WHO 2010 text, which gives no separate child dose). The adult trial figure of 40 mg/kg is now named beside it, so the two notes agree. A study of 27 children used 100 mg/kg (PubMed 30460880). Limited to intensive care, with calcium ready.
- Corrected: botulism immunoglobulin "50 mg/kg" to "follow the lot": label 50 mg/kg, FDA letter 20 mg/kg for Lot 8. Magnesium added to drugs to avoid in botulism (same as `botul-descending-paralysis`). Newborn metronidazole second dose after 24 hours, immunoglobulin split between 2 sites (MSF).
- Added: `b-dpt-pcomp` (IAP Ch 113), `b-dpt-grade` (Ablett, World J Emerg Surg 2011), `b-dpt-gradep`.
- Kept: benzathine by 30 kg (IAP), not 6 years (CDC, medicine note).
- UNCHECKED: magnesium over 30 minutes (recalled from the adult trial). White count over 30,000 (same as `pertussis-whooping-cough`). Co-trimoxazole at most 160 mg trimethoprim a dose. Bed rest and ECG for 2 weeks. Same-day notification. First symptom to first spasm under 48 hours as a sign of severe disease.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Co-trimoxazole at most 160 mg trimethoprim a dose: Perth Children's Hospital monograph. A children's trial loaded magnesium 100 mg/kg, then 40 mg/kg an hour (PMID 30460880, abstract), above the WHO 75 mg/kg. The 30-minute run time is still not found in print.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-diphtheria-membrane | https://pmc-oa-opendata.s3.amazonaws.com/PMC13819038.1/cureus-0018-00000118897-i01.webp | Diphtheria: grey-white tonsillar membrane in four patients (Figure 1) | Photo: Cureus 2026;18(10):e118897, CC BY 4.0, via PMC | 2968f7f6f9b7438cb3e879b992a624d1c0876722ac9395589a1fdb36fd0c450b | after `b-dpt-pic`: The membrane in its early and thick forms |
| paed-pertussis-malignant-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC12335740.1/cureus-0017-00000087648-i01.jpg | Chest X-ray in malignant pertussis: perihilar infiltrates, hyperinflation (Figure 1) | X-ray: Cureus 2025;17(7):e87648, CC BY 4.0, via PMC | fde82b543f41f212dff6954f94f4687d52249e2d9a382b4d5920b6db50e700b6 | after `b-dpt-pcomp`: What the film shows in severe infant pertussis |
| paed-tetanus-botulinum-toxin | https://pmc-oa-opendata.s3.amazonaws.com/PMC9095541.1/204_2022_3271_Fig1_HTML.jpg | How tetanus and botulinum toxins enter and travel in nerve cells (Figure 1) | Diagram: Arch Toxicol 2022;96(6):1521-1539, CC BY 4.0, via PMC | d52c315cd2692df1d54d02681af93de6c0bbdccc3dd8ea89f2932ccf9307f881 | after `b-dpt-bot`: Why tetanus locks and botulism limps |
