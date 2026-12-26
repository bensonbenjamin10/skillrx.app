# Media plan: The suddenly limp child, and the bitten child: polio, AFP and rabies

- `h-plr-limp`: none. The approach is an algorithm; the four causes are a table.
- `h-plr-polio`: none. A hand, foot and mouth picture would help later, hands or feet only.
- `h-plr-bite`: none. Categories, vaccine plans and antibody doses are tables.
- `h-plr-late`: none. A child with rabies must not be shown.

## Coverage map

- AFP approach, differential, reporting, stools, treatment: `b-plr-def` to `b-plr-treat`
- Polio, VAPP, VDPV, vaccines in India (chapter 296): `b-plr-virus` to `b-plr-ivd`
- Non-polio enteroviruses (chapter 297): `b-plr-hfmd`, `b-plr-entero`
- Rabies prevention and disease (chapter 320): `b-plr-why` to `b-plr-care`, `b-plr-case`
- Animal and human bites (chapter 765): `b-plr-wash`, `b-plr-germs`, `b-plr-abx`
- Left out: Guillain-Barre syndrome in detail, viral meningitis, myocarditis and snake bite (their own notes in PLAN.md); parechovirus, polio surgery and post-polio syndrome, which are rare in a child's clinic.

## Verify

Confirmed while building:
- AFP definition, two stools 24 hours apart within 14 days (up to 60), 8 to 10 g, 3 days to the laboratory, 3 contacts, 60-day examination, rate of 2 per 100,000 and 80% good stools: GPEI 2026 guidance read. It says to keep stools at 4 to 8 C; the medicine note says 2 to 8 C, so this note says "kept cold".
- Two type 3 vaccine-derived viruses in India in 2025 (one ambiguous, one immunodeficiency-related): Global Commission report, 27th meeting, read. Wild type 1 still in Pakistan and Afghanistan: same report, and GPEI news of July 2026.
- Polio vaccine schedules and the 4 to 30 day window agree with `imm-schedule-catchup-aefi`.
- Rabies categories, wash, IM and skin schedules, days 0 and 3, 3-month rule, antibody doses, pre-exposure plan: IAP STG 2022 read. Five IM doses: IAP-ACVIP 2025 read. They agree with the medicine note `rabies-exposure-pep-clinical`. Monoclonal doses: PMC13411875 (it gives Twinrab as 100 IU/mL and IAP prints 600, so the note says to read the vial).
- Bite antibiotic 22.5 mg/kg twice a day, at most 875 mg: Royal Children's Hospital Melbourne page read (5 days there; 3 to 5 days in IDSA 2014, as in the medicine bites note).
- IVIG 0.4 g/kg for 5 days, no steroid: IAP STG 2022 Guillain-Barre syndrome. Hand, foot and mouth course: IAP STG 2022.

Reviewer (26 Dec 2026):
- Confirmed: national rabies plan (NCDC expert group minutes, 8 January 2019): skin 2-2-2-0-2, muscle 5 doses, days 0 and 3 after a past course with no antibody, wound wash only within 3 months, human 20 and horse 40 IU/kg. NCDC 2015: antibody up to day 7, delayed loose stitches, 10 days for dogs and cats only. Jerks, fast pulse and fast breathing as warning signs in hand, foot and mouth disease: PMC6443074. Polio and rabies vaccine lines agree with `imm-schedule-catchup-aefi`.
- Corrected in the AFP table (GPEI global AFP guidance 2024, Table 1.2): polio to full weakness 3 to 5 days to 1 to 3 days; Guillain-Barre "up to 4 weeks" to hours to 10 days, at times 4 weeks; myelitis and nerve injury to hours to 4 days; polio bladder "brief trouble" to normal; fever in nerve injury "no" to often; fever in myelitis "sometimes" to rarely.
- Corrected: "the plan can be cut short" to skipping the day 14 muscle dose and giving day 28 (NCDC 2015). Rats: house rats only; ask about wild rodents (NCDC 2015, IAP).
- Added: reflex row, brain fluorescent antibody and Negri bodies, choice in penicillin allergy (IDSA, recalled).
- UNCHECKED: the full text of the 2019 rabies guideline and the 2026 Indian surveillance guideline (sites refuse access); "count to 20" check; repeating an oral polio dose given in severe diarrhoea; type 2 as the usual vaccine-derived virus. No maximum dose is stated for rabies immunoglobulin, because IAP gives none.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-afm-cord-mri | in library | MRI: anterior horn T2 lesions of the cervical cord in EV-D68 acute flaccid myelitis (Figure 1) | MRI: BMC Infect Dis 2020;20:125, CC BY 4.0, via PMC | fe7c644c1d2af265e96c055b72012f7b30f1957a9177203fb1c3eecbc37a641a | after `b-plr-entero`: Anterior horn damage explains a limp limb with normal feeling |
| paed-eva71-brain-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC10100469.1/12887_2023_3980_Fig1_HTML.jpg | MRI in severe enterovirus A71 infection: midbrain, pons and cortex (Figure 1) | MRI: BMC Pediatr 2023;23:172, CC BY 4.0, via PMC | 764f20429720be2071d29a26c79c6e2f6b23e2dba5cea7fafdff92694c641a07 | after `b-plr-hfmd`: Why jerks and a fast pulse in HFMD need an ICU |
| paed-rabies-negri | in library | Rabies brain histology with Negri bodies (Figure 2) | Histology: Pathogens 2026;15(7):715, CC BY 4.0, via PMC | b6b18c2f7e595e54796fea054160a9cc02e6124f22fa0590abc9cb33c63e7f21 | after `b-plr-rabies`: Exam picture of rabies, and its limits |
