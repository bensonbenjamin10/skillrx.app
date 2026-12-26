# Media plan: Syphilis, relapsing fever, chlamydia, trichomonas and flukes in children

- `h-spi-syph`: none. Stages, tests and drugs are tables; no pictures in this set.
- `h-spi-fever`: none. Bites, pictures and drugs are tables; no pictures in this set.
- `h-spi-chl`: none. Tables cover it; no pictures in this set.

## Coverage map

Light note: ten chapters, few Indian patients each.
- Syphilis (264): `b-spi-what` to `b-spi-warts`. Congenital syphilis in the newborn is taught in `torch-congenital-infections`; only the child found after 1 month is here, at the same dose.
- Nonvenereal treponemal infections (265): `b-spi-yaws`, `b-spi-india`
- Relapsing fever (267), Lyme disease (268), rat bite fever (766): `b-spi-bites`, `b-spi-bitetx`, `b-spi-jhr`, `b-spi-case`
- Leptospirosis: one line in `b-spi-bites`; doses are in `enteric-salmonella-brucella`
- Genital mycoplasmas (270): `b-spi-myco`
- Chlamydia trachomatis (272), psittacosis (273): `b-spi-chlam`, `b-spi-drops`
- Trichomoniasis (330): `b-spi-tv`
- Flukes (347): `b-spi-fluke`
- Left out: schistosomiasis (its own note in PLAN.md); fine detail of late Lyme disease (one treatment row, very rare in India)

## Verify

Confirmed while building:
- CDC STI guidelines 2021, MMWR text read: benzathine penicillin 50,000 units/kg, at most 2.4 million units; congenital syphilis after 1 month 50,000 units/kg every 4 to 6 hours for 10 days; chlamydia by age and weight; evaluation for abuse. NACO regimen and dose agree with `torch-congenital-infections`.
- Azithromycin 20 mg/kg for 3 days in infant chlamydia: IAP STG 2022, atypical pneumonia.
- Yaws azithromycin 30 mg/kg, at most 2 g; benzathine 0.6 and 1.2 million units (PMC8056381, PMC12751820). India certified yaws-free (PMC5863939).
- Trachoma in India, 8 October 2024 (WHO news page; PMC11668201). Azithromycin 20 mg/kg, tetracycline ointment 6 weeks under 6 months (PMC13414724).
- Tick-borne relapsing fever doses, 10 days, 4-hour watch, reaction in up to 50% (CDC page). Louse-borne single doses (MSF guideline).
- Lyme doses and maximums (CDC page).
- Rat-bite fever: child penicillin 20,000 to 50,000 units/kg/day for 5 to 7 days then oral; untreated deaths about 10% (PMC1797630). Two forms compared (MSD Manual).
- Metronidazole 45 mg/kg/day in 3 doses for 7 days, at most 500 mg a dose (KASIC guide quoting CDC; drugs.com gives AAP at most 2 g a day).
- Flukes (MSF guideline; Paragonimus 3 days in India, PMC3461730). CDC page: Fasciolopsis 75 mg/kg in 3 doses for 1 day.

Reviewer (26 Dec 2026):
- Confirmed: late latent syphilis in a child, 50,000 units/kg (at most 2.4 million units) weekly for 3 doses; neurosyphilis, IV benzylpenicillin every 4 to 6 hours for 10 to 14 days (US pediatric opportunistic infection table, PMC4169043). Congenital after 1 month, 50,000 units/kg every 4 to 6 hours for 10 days (CDC). Agrees with `torch-congenital-infections`.
- Confirmed: routine azithromycin did not prevent chronic lung disease in preterms (AZTEC; PMC13888163, PMC13018783). Fasciolopsis in Bihar children, Assam pigs (PMC9155878).
- Corrected (CDC chlamydia page): newborn eye, azithromycin 20 mg/kg for 3 days is an IAP dose; CDC lists it for pneumonia only and says eye data are few. Teenage genital chlamydia: doxycycline first, azithromycin second (was the other way round). Trichomonas: teenage boys 2 g once (CDC, recalled).
- Added: late signs of congenital syphilis (`b-spi-late`); later Lyme disease row (CDC pages: palsy and meningitis 14 to 21 days, arthritis 28 days, ceftriaxone 50 to 75 mg/kg, at most 2 g; heart block row recalled, same course); SAFE plan for trachoma.
- UNCHECKED: psittacosis for 10 to 14 days in children (used in adult series, PMC13719482; the CDC page gives no length and prefers a macrolide where a tetracycline is unsuitable). Adult ceiling of 4 million units a dose. Pneumonia in up to 1 in 5 exposed babies, raised eosinophils, half with earlier conjunctivitis. Fasciola repeat dose at 24 hours (MSF) against 12 hours (US label). Test of cure at 3 weeks. Steroid drops for syphilitic keratitis (standard teaching).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-syphilis-palms-soles | in library | Secondary syphilis rash on forearms, palms and soles (Figure 1) | Photo: Cureus 2026;18(4):e106619, CC BY 4.0, via PMC | 7f57b82636eb57532ca30684b41de14783d8d732fc19418d9315c26473e62168 | after `b-spi-stage`: Palms and soles must be looked at |
| paed-yaws-primary | https://pmc-oa-opendata.s3.amazonaws.com/PMC3510082.1/pntd.0001837.g001.jpg | Primary lesion of yaws on the lower limb (Figure 1) | Photo: PLoS Negl Trop Dis 2012;6(11):e1837, CC BY 4.0, via PMC | 3a334af6bd00bb93f73666a7174ede4e93a8b54ec42e9c59eb80a473162fc71a | after `b-spi-yaws`: The primary sore on a limb |
| paed-relapsing-fever-film | https://pmc-oa-opendata.s3.amazonaws.com/PMC4858251.1/pntd.0004522.g001.jpg | Borrelia recurrentis on a stained thin blood film (Figure 1) | Smear: PLoS Negl Trop Dis 2016;10(5):e0004522, CC BY 4.0, via PMC | da17e7ea5fa55f6fc4928919e4f90aa437ee2a8e2b9e833acd22f652a3d057c6 | after `b-spi-bites`: Spirals on a film sent for malaria |
| paed-paragonimus-egg | https://pmc-oa-opendata.s3.amazonaws.com/PMC10103015.1/cureus-0015-00000036169-i04.jpg | Egg of Paragonimus, the lung fluke (Figure 4) | Micrograph: Cureus 2023;15(3):e36169, CC BY 3.0, via PMC | 915b0b227d3a69e10a44829b8649992e60f7928943e42700aeaeb9c1951b9f65 | after `b-spi-fluke`: The test that separates lung fluke from TB |
