# Media plan: Scrub typhus, Indian tick typhus and their relatives

- `h-ric-think`: none. An eschar picture would help later; no picture in this set.
- `h-ric-two`: none. The two diseases are compared in a table.
- `h-ric-treat`: none. Doses and severe care are tables.
- `h-ric-other`: none. Rare diseases are tables.

## Coverage map

- Scrub typhus (275): `b-ric-family` to `b-ric-case`
- Spotted fever group (274): `b-ric-compare`, `b-ric-rare`, `b-ric-severe` (gangrene)
- Typhus group (276): `b-ric-family`, `b-ric-rare`
- Ehrlichiosis and anaplasmosis (277): `b-ric-rare`
- Q fever (278): `b-ric-qfever`, `b-ric-qdx`
- Left out: rickettsialpox and other spotted fevers not seen in India

## Verify

Confirmed while building:
- IAP STG 2022 rickettsial disease read whole: fever of 5 days, table of scrub typhus against Indian tick typhus, Weil-Felix 1:80 and 1:320, doxycycline 2.2 mg/kg twice a day (100 mg over 40 kg), 7 days or 10 if severe, chloramphenicol 50 to 100 mg/kg/day (at most 3 g), azithromycin 10 mg/kg (at most 500 mg) 5 days, fluoroquinolones not advised.
- DHR-ICMR 2015 (PMC4510721): doxycycline 4.5 mg/kg/day in 2 doses under 45 kg, azithromycin 10 mg/kg for 5 days, treatment at primary level.
- Eschar 46% in 67 Indian children (PMC13584906). Tooth colour: 0.92% of 1,025 children, 17 studies (PMC12411547). AES series 43.9% (PMC11606545) and 52.55% (PMC13031158).
- Q fever doses: CDC clinical guidance page read. INTREST: abstract facts agree with the medicine note.
- Agrees with DOSES.md and the notes on encephalitis, dengue, shock and fever without focus.

Reviewer (26 Dec 2026):
- Confirmed: doxycycline, azithromycin and chloramphenicol doses and limits (IAP STG 2022 read again); INTREST enrolled from 15 years and excluded children (PMC7614458), so two drugs in a child stay an extension, as the note says; sulfa drugs linked to worse spotted fever and no antibiotic after a tick bite (CDC MMWR 2016, RR-2); phase II antibody in acute and phase I in persistent Q fever (CDC MMWR 2013, RR-3).
- Corrected: ehrlichiosis course "7 to 10 days" to "until 3 days after the fever goes, at least 5 to 7 days", anaplasmosis 10 days if Lyme disease is possible (CDC 2016). Suspect list now says fever for 5 days or more, as its card did.
- Added: INTREST figures (33, 47, 48%; deaths 13, 11, 12%); co-trimoxazole dose under 8 years and 18 months for adult Q fever endocarditis (CDC).
- UNCHECKED: each IV drug run over at least 1 hour (standard teaching from product labels).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-scrub-eschar | in library | Scrub typhus eschar in the popliteal fossa (Figure 2) | Photo: Emerg Infect Dis 2026;32(12):2028-30, CC BY 4.0, via PMC | 743e8605b18d64d1b9721cc55778a27933c1e5694c3c79d59804c6d65e5c249c | after `b-ric-eschar`: The single most useful sign, and how small it is |
| paed-spotted-fever-limbs | https://pmc-oa-opendata.s3.amazonaws.com/PMC4169373.1/pntd.0003179.g003.jpg | Spotted fever rickettsiosis: discrete rash on forearms, palms, legs and feet (Figure 3) | Photo: PLoS Negl Trop Dis 2014;8(9):e3179, CC BY 4.0, via PMC | 5fabef335a540b4e3c57a3639e8ba5008c6b8f9e26bc4aa889186e8069fa7734 | after `b-ric-compare`: Limb rash with palms separates spotted fever from scrub typhus |
| paed-spotted-fever-soles | https://pmc-oa-opendata.s3.amazonaws.com/PMC4169373.1/pntd.0003179.g006.jpg | Spotted fever rickettsiosis: vasculitic rash on toes and soles (Figure 6) | Photo: PLoS Negl Trop Dis 2014;8(9):e3179, CC BY 4.0, via PMC | 2db7eed977524b7950e98753bb59731c0c9ac4886eb77dcf683efccfef9ea03d | after `b-ric-severe`: Dusky toes and soles warn of gangrene |
