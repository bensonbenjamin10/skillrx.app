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

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-tinea-capitis-siblings | https://pmc-oa-opendata.s3.amazonaws.com/PMC10988543.1/cureus-0016-00000055485-i01.jpg | Kerion-type scalp ringworm in three siblings (Figure 1) | Photograph: Cureus 2024;16(3):e55485, CC BY 4.0, via PMC | c90bf9a47022d9772ed579b1c4b1371ad293cdb8b00ceec2d5983cfb5668375e | after `b-fun-tinea`: Scaly, crusted bald patches, and a reason to check siblings |
| paed-koh-hyphae | https://pmc-oa-opendata.s3.amazonaws.com/PMC11074617.1/gr2.jpg | KOH mount of skin scales with branched septate hyphae and arthroconidia (Figure 2) | Micrograph: An Bras Dermatol 2024;99(3):475-9, CC BY 4.0, via PMC | bba5c1249f82dbe00dbc91ecbdbfd220b80da114cbe4e8e67a46f6bd8b175404 | after `b-fun-koh`: What a positive KOH mount looks like |
| paed-mucor-koh | in library | KOH mount, tissue section, culture and sporangia of Mucorales (Figure 2) | Micrograph: Clin Case Rep 2026;14(10):e73683, CC BY 4.0, via PMC | 51414718f29be3a2c4856968e6381a45e64151db448c6103ff4b86169430e75f | after `b-fun-host`: Broad ribbon threads mean Mucorales |
| paed-crypto-india-ink | in library | India ink mount of cerebrospinal fluid showing a budding, capsulated Cryptococcus neoformans yeast (Figure 3) | Micrograph: Front Med (Lausanne) 2026;13:1970390, CC BY 4.0, via PMC | 1e96a4d88bc3f95d8ec5ad80438c7d4c0bdd51634ca685c811dad58f3d1ecf19 | after `b-fun-csf`: The clear halo of Cryptococcus in CSF |
