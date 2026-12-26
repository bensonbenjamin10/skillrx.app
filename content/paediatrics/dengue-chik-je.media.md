# Media plan: Dengue, chikungunya and Japanese encephalitis in children

- `h-dcj-see`: none. Phases and tests are tables. A chart of temperature, platelets and haematocrit by day could be added later.
- `h-dcj-fluid`: none. Rates are a table and an algorithm.
- `h-dcj-chik`: none in this set.
- `h-dcj-je`: none. An MRI of the thalami in JE could be added later.

## Coverage map

- Dengue (chapter 315): `b-dcj-leak` to `b-dcj-disch`
- Arboviral infections (chapter 314): chikungunya `b-dcj-versus` to `b-dcj-chikneo`; JE and acute encephalitis `b-dcj-jewhat` to `b-dcj-case`; Zika `b-dcj-rare`
- Yellow fever (316), Ebola and other haemorrhagic fevers (317), hantavirus lung syndrome (319): `b-dcj-rare`
- Left out: West Nile and the American encephalitis viruses (rare in Indian children); full care of encephalitis (men-encephalitis-acute); Chandipura virology

## Verify

Confirmed while building:
- Shock rates: 10 mL/kg over 1 hour with normal BP, 20 mL/kg over 15 minutes with low BP, and both step-downs: ICMR Standard Treatment Workflow dengue (October 2019) downloaded and read. They match DOSES.md and shock-sepsis-arrest-pals.
- Warning-sign rates 5 to 7, 3 to 5, 2 to 3 and 5 to 10 mL/kg an hour; whole blood 10 or packed cells 5 mL/kg; discharge list: IAP STG 2022 dengue, flowcharts read. IAP gives shock boluses as 10 to 20 mL/kg over 30 minutes; the note follows ICMR.
- Platelets below 10,000: ICMR workflow; NCVBDC 2023 as in the reviewed medicine note arbo-dengue-management. WHO 2025 against prophylactic platelets and steroids: same note.
- Dengue in infants and maternal antibody: PMC12996452. Qdenga licence, July 2026: PMC13650901; ages from the medicine note.
- Newborn chikungunya, about half infected, brain disease and later palsy: PMC12998554, PMC11169065, PMC5108125.
- JE deaths 18% in Indian children, sequelae 30 to 50%: PMC13191991, PMC13485019. Chandipura 2024 figures: PMC13742930.
- Aciclovir 20 mg/kg 8-hourly for 14 to 21 days, head up 15 to 30 degrees: IAP STG 2022 encephalitis. Seizure, sugar, doxycycline and ceftriaxone doses: DOSES.md and shock-sepsis-arrest-pals.
- JE vaccine ages: NIS on disk; catch-up to 15 years: imm-schedule-catchup-aefi. Hantavirus deaths 30 to 50%: PMC9584593.

Reviewer (26 Dec 2026):
- Confirmed: every shock rate and step-down re-read on the ICMR workflow; blood 10 and 5 mL/kg on the IAP flowchart; same as shock-sepsis-arrest-pals and DOSES.md.
- Corrected: the algorithm sent a child with normal BP straight to colloid; it now gives 10 to 15 mL/kg over the next hour first, as the table and ICMR do. Infants at risk 4 to 11 months, now 4 to 12 (PMC12655081; PMC12996452 says 5 to 12).
- Confirmed: furosemide 0.1 to 0.5 mg/kg (WHO 2012, in the medicine note); caesarean birth does not prevent newborn chikungunya (PMC12998554).
- Added: severe dengue definition (IAP STG 2022) and the old haemorrhagic fever grades; doses of 3% saline and mannitol, same as men-encephalitis-acute; paracetamol 1 g maximum on the card.
- UNCHECKED: paracetamol at most 1 g a dose; furosemide at most 20 mg; newborn chikungunya onset on days 3 to 7 and breastfeeding; children's joint pain settling in 1 to 3 weeks; mannitol upper figure 0.5 g/kg; yellow fever vaccine from 9 months; Ebola 21 days (all standard teaching).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-dengue-leak-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC10537978.1/40249_2023_1141_Fig4_HTML.jpg | Bedside ultrasound: signs of plasma leakage in suspected dengue (Figure 4) | Ultrasound: Infect Dis Poverty 2023;12:90, CC BY 4.0, via PMC | 2d0d17aa49361f843bf855e74fb02e75e639ea85856b3e5a737606c97de39559 | after `b-dcj-leak`: See the leak that the haematocrit suggests |
| paed-dengue-recovery-rash | in library | Dengue convalescent rash, white islands in a sea of red, on the hand and legs (Figure 1) | Photo: IDCases 2024;38:e02072, CC BY 4.0, via PMC | 885576a6bdf33f3c15eef4ea2669bdda260877a1fbdb4863cc13b85687fe4809 | after `b-dcj-phase`: Recognise the rash of the recovery phase |
| paed-je-thalamus-mri | in library | MRI in Japanese encephalitis, bilateral thalamic T2 hyperintensity and restricted diffusion (Figure 4) | MRI: Pract Neurol 2026;26(5):e004299, CC BY 4.0, via PMC | 6415fc8eb25a6dc7a4b8c063f75fd108003170054fb3f8efbc1b619213cab647 | after `b-dcj-jewhat`: Thalamic change on MRI points to JE |
