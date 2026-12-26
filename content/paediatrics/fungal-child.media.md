# Media plan: Fungal infection in children: thrush, tinea and the invasive fungi

- `h-fun-cand`: none. Faces of candida and the blood infection plan are tables; no pictures in this set.
- `h-fun-skin`: none. Ringworm by place and its drugs are tables; no pictures in this set.
- `h-fun-deep`: none. Hosts, first drugs and rare fungi are tables; no pictures in this set.
- `h-fun-drug`: none. Drug gaps are a table; no pictures in this set.

## Coverage map

- Candida (280): `b-fun-what` to `b-fun-inv`. Newborn candida in detail and fluconazole prevention: `nsepsis-meningitis`, same doses here
- Antifungal principles (279): `b-fun-class`, `b-fun-amb`
- Cutaneous fungal infections (707), Malassezia (282): `b-fun-tinea` to `b-fun-steroid`
- Cryptococcus (281): `b-fun-host`, `b-fun-deeptx`, `b-fun-csf`, `b-fun-case`
- Aspergillus (283), mucormycosis (289): `b-fun-host`, `b-fun-steps`, `b-fun-deeptx`
- Histoplasma (284), Sporothrix (288): `b-fun-deeptx`, `b-fun-world`
- Blastomycosis (285), coccidioidomycosis (286), Paracoccidioides (287), other fungi (291): one row each in `b-fun-world`, as they are hardly seen in India
- Left out: Pneumocystis (taught in `hiv-exposed-infected-child`); full treatment of ABPA

## Verify

Confirmed while building:
- Nystatin 100,000 units four times a day, 10 to 14 days (IAP STG 2022); 1 mL, 1 to 2 mL from 1 month, and the miconazole choking warning (HSE Ireland page).
- Fluconazole 6 mg/kg, at most 200 mg, for thrush; 12 mg/kg, at most 800 mg, in the blood (Perth Children's Hospital monograph). Gullet 6 to 12 mg/kg for 14 to 21 days (US pediatric opportunistic infection guideline, which allows 600 mg; the note keeps 400 mg).
- Caspofungin and micafungin doses, voriconazole by age (PMC13393635, PMC6315202); voriconazole oral at most 350 mg (PMC11163776). 14 days from the first clear culture, line out early (Global candidiasis guideline 2025).
- Ringworm: griseofulvin and terbinafine doses (IAP STG 2022); itraconazole 3 to 5 mg/kg/day, 4 weeks (IADVL ITART, PMC7413465).
- Cryptococcal meningitis in children (WHO 2022 doses as given in PMC13195516; flucytosine 25 mg/kg every 6 hours, PMC13058496). Pressure limits agree with `medicine/crypto-cryptococcosis`; timing of HIV drugs with `hiv-exposed-infected-child`.
- Histoplasmosis doses and 12 months (US pediatric opportunistic infection guideline). Sporotrichosis 6 to 10 mg/kg, at most 400 mg (IDSA).
- Mucormycosis 5 to 10 mg/kg/day (PMC13411086). ABPA cut-off 500 IU/mL (PMC13822698).

Reviewer (26 Dec 2026):
- Confirmed: plain amphotericin B never above 1.5 mg/kg/day (UK MHRA drug safety update on Fungizone). Saline 10 to 15 mL/kg a day against kidney damage (PMC12649196). Terbinafine in nails 6 and 12 weeks, griseofulvin dose and maximum (IAP STG 2022). Liposomal amphotericin B 3 mg/kg/day in febrile neutropenia, trial in 204 children (PMC9693760).
- Corrected: caspofungin 70 then 50 mg/m2 "over 1 month old" to "from 3 months"; 25 mg/m2 once a day under 3 months (PMC11672459, PMC13393635). Newborn amphotericin now named as plain (deoxycholate). Voriconazole: children of 12 to 14 years under 50 kg take the child dose, and the adult dose is written out (PMC13393635).
- UNCHECKED: griseofulvin for 6 to 8 weeks (IAP says 6). Itraconazole 200 mg a day as the ceiling for ringworm (adult dose). Daily shampoo for 1 week in pityriasis versicolor (reviews give daily or twice weekly for 2 to 4 weeks, PMC3798354). Blood culture misses about half of deep candida.
- "Many thousands" of mucormycosis cases in 2021: no figure given on purpose.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Griseofulvin for 6 to 8 weeks, at most 1 g a day: Perth Children's Hospital monograph (US label and Kinderformularium (Dutch paediatric formulary): 4 to 6 weeks). Itraconazole 200 mg a day: Kinderformularium (Dutch paediatric formulary).
- Griseofulvin 20 to 25 mg/kg/day in the note is above Perth and the Dutch formulary (both 10 to 20). Sources differ; the 1 g limit is the same.
