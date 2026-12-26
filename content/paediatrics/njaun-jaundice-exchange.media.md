# Media plan: The yellow newborn: when to worry, phototherapy and exchange

- `h-nj-tell`: none. Skin colour teaches badly in a photograph and worse in darker skin, which is a point of the note.
- `h-nj-check`: none. Skin colour teaches badly in a photograph and worse in darker skin, which is a point of the note.
- `h-nj-treat`: none. Skin colour teaches badly in a photograph and worse in darker skin, which is a point of the note.
- `h-nj-brain`: none. Skin colour teaches badly in a photograph and worse in darker skin, which is a point of the note.

## Coverage map

- Physiology, causes by age, breast milk: `b-nj-phys`, `b-nj-cause`, `b-nj-breast`
- Haemolytic disease (chapter 140): `b-nj-rh`, `b-nj-g6pd`, `b-nj-ivig`; fetal treatment left to obstetrics
- Tests, risk factors, lines, phototherapy, exchange: `b-nj-tests` to `b-nj-ebt`
- Encephalopathy, kernicterus, follow-up: `b-nj-abe`, `b-nj-kern`
- Left out: neonatal cholestasis in full (own note in PLAN.md)

## Verify

Confirmed while building:
- AAP 2022 by its AAFP summary, AAP questions page and MDCalc page (rates of rise, escalation, stopping, IVIG 0.5 to 1 g/kg). IAP STG 2022 and ICMR STW read. Exchange volume 160 and 180 mL/kg: PMC3168121.

Reviewer (25 Dec 2026)

Confirmed:
- All eight NICE CG98 figures in `b-nj-nice` against the NICE threshold table for 38 weeks or more (guideline PDF and full guideline); mg/dL conversions reworked. Recheck 4 to 6 hours after starting, feeding breaks up to 30 minutes: NICE CG98.
- Skin meter rule (within 3 mg/dL or 15 or more), G6PD falsely normal in an attack: AAFP summary of AAP 2022.
- Risk factors, albumin below 3 g/dL, escalation within 2 mg/dL, level every 2 hours, IVIG, stopping rule, rebound at 6 to 12 hours: hospital pathway based on AAP 2022 (Johns Hopkins All Children's, 2026).
- Blood for Rh and ABO disease, matched with the mother; BERA; light for day 1 or palms and soles: IAP STG 2022.
- Kramer values; no phenobarbitone; no sunlight; twice the blood volume of 80 to 100 mL/kg: ICMR STW.
- Double volume replaces about 85%; blood under 5 days old, irradiated: PMC8596394. Kasai before 60 days: PMC13885620. ASHA visits on days 3 and 7: PMC13841775. Anti-D 300 microgram: agrees with the obstetrics Rh note.

Corrected:
- Exchange question, option D: the danger in group B blood is anti-A in the plasma, not anti-B in the baby.
- Haematocrit of donor blood 45 to 60% to 50 to 60% (PMC8596394 uses 50 to 65%).
- No feeding breaks when close to the exchange line (NICE). Preterm chart needed under 35 weeks.
- Brain signs: "whatever the level" to "even below the line", with a search for sepsis and low glucose.
- Case: review within 24 hours of discharge under 38 weeks (IAP), not on day 2 to 3.

Removed: the claim that ASHA visits formally include a jaundice check in daylight.

UNCHECKED (plain standard teaching, no source opened):
- Late anaemia plan (haemoglobin every 1 to 2 weeks for 2 to 3 months, folic acid); 5 mL/kg portions over 1 to 2 hours; G6PD repeat timed at 3 months; bilirubin halved by exchange.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-phototherapy-home-bangladesh | https://pmc-oa-opendata.s3.amazonaws.com/PMC10868082.1/12887_2024_4584_Fig2_HTML.jpg | Health worker monitoring phototherapy at home in Bangladesh (Figure 2) | Photograph: BMC Pediatr 2024;24(1):123, CC BY 4.0, via PMC | c22df1ae5aaa478ce8ce8fd9b148050a836dc767660b931e6cb2b01108189384 | after `b-nj-how`: Skin exposure and white cloth around the light |
| paed-bilirubin-mri-acute | https://pmc-oa-opendata.s3.amazonaws.com/PMC10570546.1/fped-11-1192126-g002.jpg | Bright globus pallidus on T1 MRI in acute bilirubin encephalopathy (Figure 2) | MRI: Front Pediatr 2023;11:1192126, CC BY 4.0, via PMC | 468212727b69e72bbdd5fbc38296c15cc00ace509d04c8e1a0d5f7b91e01fa41 | after `b-nj-abe`: Early MRI target of bilirubin |
| paed-kernicterus-mri-6-months | https://pmc-oa-opendata.s3.amazonaws.com/PMC12191066.1/brainsci-15-00539-g002.jpg | MRI of chronic bilirubin encephalopathy at 6 months (Figure 2) | MRI: Brain Sci 2025;15(6):539, CC BY 4.0, via PMC | aec32aaef7f9522f78a2526d8c63e5f67e0993ab3798a2639a3143b1f59c2a63 | after `b-nj-kern`: The lasting scar, and the shift from T1 to T2 |
