# Media plan: Herpes simplex, glandular fever, COVID-19 and HPV in children

- `h-vhe-hsv`: none. Mouth sores and forms are tables; no pictures in this set.
- `h-vhe-ebv`: none. Serology and care are tables; no pictures in this set.
- `h-vhe-cov`: none. Severity is a table; no pictures in this set.
- `h-vhe-rest`: none. Rare viruses and drugs are tables; no pictures in this set.

## Coverage map

- Herpes simplex (299): `b-vhe-what` to `b-vhe-acv`. Neonatal herpes is taught in `torch-congenital-infections`, encephalitis in `men-encephalitis-acute`; same doses here.
- Epstein-Barr virus (301): `b-vhe-ebvwhat` to `b-vhe-late`. Human herpesvirus 8 (304) and HTLV (323): `b-vhe-late`
- Coronaviruses (311): `b-vhe-covwhat` to `b-vhe-case`
- Human papillomaviruses (313): `b-vhe-hpv`, `b-vhe-warts`, `b-vhe-india`; vaccine doses as in `imm-schedule-catchup-aefi`
- Polyomaviruses (321), prions (324), lymphocytic choriomeningitis virus (318): `b-vhe-rare`, `b-vhe-sspe`
- Antiviral principles (292): `b-vhe-acv`, `b-vhe-drugs`
- Left out: COVID-19 vaccines for children (no current Indian text read); HIV drugs (their own note)

## Verify

Confirmed while building:
- Aciclovir oral 15 mg/kg five times a day for 7 days within 72 hours, sores 4 against 10 days, fever 1 against 3 (PMC2126953). At most 200 mg a dose: IAP STG 2022 (75 mg/kg/day, at most 1 g). 
- IV aciclovir 10 mg/kg from 3 months for eczema herpeticum, 20 mg/kg at 4 weeks to 3 months, at most 750 mg, over 1 hour; eye ointment 3% five times a day (Perth Children's Hospital monograph). Encephalitis doses agree with IAP and `men-encephalitis-acute`.
- Genital herpes 400 mg three times a day (CDC 2021 page).
- EBV: incubation, serology, prednisolone 1 mg/kg at most 60 mg, rupture 1 to 2 in 1,000 (IAP STG 2022). Hand, foot and mouth, herpangina (IAP STG 2022).
- COVID-19: dexamethasone 0.15 mg/kg at most 6 mg, aspirin at most 75 mg, no antivirals under 18, steroid taper, slower immunoglobulin, repeat echo, MIS-C criteria (MoHFW revised guideline, read through a page reader). Immunoglobulin at most 100 g, methylprednisolone 1 to 2 mg/kg/day (PMC10809493); same as `hf-myocarditis-cardiomyopathy`.
- Larynx papillomas: types 6 and 11 (PMC13270480, PMC13517885). LCM virus: chorioretinitis 84%, hydrocephalus 53% (PMC13809767).

Reviewer (26 Dec 2026):
- Confirmed: SpO2 bands 94% or more, 90 to 93%, under 90% (MoHFW guideline of 18 June 2021, so the caption now names 2021 and 2022). Dexamethasone 0.15 mg/kg once a day, at most 6 mg, for rapidly worsening moderate and all severe disease; aspirin, slow immunoglobulin, no antivirals under 18 (MoHFW revised guideline). An Odisha state protocol and PMC8565105 give dexamethasone twice a day: the note keeps the national once a day.
- Confirmed: aciclovir oral ceiling, encephalitis doses and prednisolone (IAP STG 2022). HPV doses (IAP-ACVIP 2025) and campaign date (PIB 2026).
- Confirmed: heterophile test often falsely negative in young children (PMC12595630 says under 5 years; the note keeps under 4).
- Corrected: IV aciclovir 20 mg/kg "at 1 to 2 months" to "under 3 months", to match the Perth monograph.
- UNCHECKED: spleen palpable in about half; no contact sport for 3 to 4 weeks (IAP says avoid, with no length). IV aciclovir for every infant under 1 year with eczema herpeticum and fever (cautious practice). Age limit of 2 to 3 years for warts acquired at birth. HTLV-1 rare in India (0.18% of donors in one series cited in PMC13735630).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-herpetic-whitlow | https://pmc-oa-opendata.s3.amazonaws.com/PMC8245730.1/gr1.jpg | Herpetic whitlow of the fingers in a child with AIDS (Figure 1) | Photograph: An Bras Dermatol 2021;96(4):477-81, CC BY 4.0, via PMC | 0de1c2f0c376f9c95cc1222761ab5ba037771bc9db340a7a04f699561bce82d9 | after `b-vhe-forms`: Recognise a whitlow by blisters and a pale edge, before anyone cuts it |
| paed-atypical-lymphocyte | https://pmc-oa-opendata.s3.amazonaws.com/PMC8489653.1/cureus-0013-00000017706-i01.jpg | Blood film with a reactive lymphocyte in EBV infectious mononucleosis (Figure 1) | Micrograph: Cureus 2021;13(9):e17706, CC BY 3.0, via PMC | 3bdd239de514a13af2ee58079f77cf26b754df3d047909373fbba5c46846d9a8 | after `b-vhe-tests`: What an atypical lymphocyte looks like |
| paed-misc-rash | https://pmc-oa-opendata.s3.amazonaws.com/PMC10149839.1/fped-11-1167828-g001.jpg | Maculopapular rash on the legs in MIS-C (Figure 1) | Photograph: Front Pediatr 2023;11:1167828, CC BY 4.0, via PMC | b1f7d18b14c9ca873fefd4b860fbb0a2381cd156230f186183594d9101728bbc | after `b-vhe-misc`: The rash is a clue, not a proof; look at the whole child |
| paed-sspe-eeg | https://pmc-oa-opendata.s3.amazonaws.com/PMC12936750.1/gr1.jpg | EEG with periodic slow complexes in subacute sclerosing panencephalitis (Figure 1) | EEG: IDCases 2026;43:e02528, CC BY 4.0, via PMC | bb62b86678441d35d95ccc06d1da063af5a037640fdb2e71640a8da698783f1f | after `b-vhe-sspe`: The periodic EEG pattern that names SSPE |
