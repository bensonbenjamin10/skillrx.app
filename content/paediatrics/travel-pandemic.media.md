# Media plan: The travelling child, the next pandemic, and antiparasitic drugs

- `h-trav-before`: none. Vaccines and tablets are tables; no picture needed.
- `h-trav-after`: none. The clock and the algorithm carry it.
- `h-trav-world`: none. Definitions, a phase table and a drug table.

## Coverage map

Light note (rare or administrative topics).
- Travel advice (218): risk check, vaccines, yellow fever, malaria, diarrhoea, altitude: `b-trav-ask` to `b-trav-india`; fever on return: `b-trav-clock` to `b-trav-case`
- Pandemics (214): levels of alarm, what a unit does, harm to children: `b-trav-pand` to `b-trav-kids`
- Principles of antiparasitic therapy (325): `b-trav-drugs`, `b-trav-prin`
- Left out: treatment of each parasite, malaria treatment, COVID-19 and MIS-C, influenza doses, care after a bite (their own notes in PLAN.md)

## Verify

Confirmed while building:
- CDC Yellow Book pages for children, travel vaccines and malaria (stored copies read Dec 2026): early MMR at 6 to 11 months, yellow fever from 9 months and never under 6, azithromycin 10 mg/kg for 3 days, acetazolamide 1.25 mg/kg every 12 hours (max 125 mg), DEET 20 to 30%, atovaquone-proguanil weight bands and stop times, doxycycline 2.2 mg/kg (max 100 mg).
- Doxycycline 1.5 mg/kg and mefloquine 5 mg/kg (max 250 mg) with times: IAP malaria STG 2022, the same as our malaria note. The IAP and CDC doxycycline doses differ: both are shown.
- Yellow fever rules in India (designated centre, not under 9 months, valid from 10 days, quarantine up to 6 days, exemption letter gives no immunity): ihpoe.mohfw.gov.in vaccination page and the health ministry guideline of 20 Jan 2025.
- Hajj 1447H (2026) meningococcal rule: Saudi Ministry of Health PDF read.
- Health Regulations: WHO news of 19 Sept 2025. The pathogen-sharing annex of the Pandemic Agreement was unfinished in July 2026 (PMC13830616), so the Agreement is not taught.
- Rabies before a bite: agrees with our note `polio-afp-rabies`. Artesunate 3 mg/kg under 20 kg: DOSES.md.

Reviewer (26 Dec 2026):
- Confirmed: fever clock (CDC Yellow Book tables: dengue and chikungunya within 14 days, typhoid 3 to 60, falciparum mostly 6 to 30, hepatitis A 15 to 50, amoebic abscess weeks to months). Our three bands are a simplified form.
- Confirmed: malaria tablets, doses and times (IAP malaria STG 2022, chemoprophylaxis section).
- Corrected: "a measles dose before the first birthday does not count" (US rule) to "before 9 months", as in `imm-schedule-catchup-aefi` and `measles-rubella-mumps-varicella`. Card changed too.
- Corrected: repeat smears "at 12 to 24 hours, up to 3" to "every 12 to 24 hours, up to 3 over 48 hours" (CDC: 2 or 3 times over 24 to 48 hours).
- Added: Japanese encephalitis, polio and influenza row; danger signs of altitude illness.
- UNCHECKED: azithromycin maximum of 500 mg for travel diarrhoea (agrees with DOSES.md; CDC page gives none); net rather than repellent under 2 months; ivermectin from 15 kg (agrees with `worms-filaria-hydatid`); drug mechanisms; hepatitis A extra dose from 6 months (US advice).

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Azithromycin 10 mg/kg, at most 500 mg: Perth Children's Hospital monograph.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-malaria-two-species | in library | Peripheral smear with gametocytes of P. vivax and P. falciparum (Figure 2) | Smear: Cureus 2026;18(7):e113330, CC BY 4.0, via PMC | 4f82ff5d494a30a3c9c615d46961afd25301c3e8ff47ca80f2a2eb4ab364a0e0 | after `b-trav-steps`: Tell vivax from falciparum on the film, and look for both |
| paed-schistosoma-egg | https://pmc-oa-opendata.s3.amazonaws.com/PMC13209931.1/pathogens-15-00536-g003.jpg | Egg of Schistosoma haematobium with a terminal spine in urine (Figure 3) | Micrograph: Pathogens 2026;15(5):536, CC BY 4.0, via PMC | 70e6e23c5bc3b999af264bd93e07828391748b3d34a2d3e4767766a92c942e4f | after `b-trav-clock`: The terminal spine names S. haematobium |
