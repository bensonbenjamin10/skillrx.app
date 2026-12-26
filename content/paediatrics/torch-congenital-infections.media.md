# Media plan: Infections from the womb and birth: TORCH and beyond

- `h-tor-think`: none. Signs, doses and decisions are tables or an algorithm; no picture needed.
- `h-tor-virus`: none. Signs, doses and decisions are tables or an algorithm; no picture needed.
- `h-tor-treat`: none. Signs, doses and decisions are tables or an algorithm; no picture needed.
- `h-tor-later`: none. Signs, doses and decisions are tables or an algorithm; no picture needed.

## Coverage map

- Congenital and perinatal infections (chapter 149): `b-tor-how` to `b-tor-base`, `b-tor-hsv` to `b-tor-exp`, `b-tor-sypsign` to `b-tor-sypf`
- Rubella (chapter 294): `b-tor-clue`, `b-tor-rub`, `b-tor-acq`, `b-tor-prev`, `b-tor-india`
- Cytomegalovirus (chapter 302): `b-tor-cmv` to `b-tor-cmvtx`, `b-tor-acq`
- Toxoplasmosis (chapter 336): `b-tor-tox` to `b-tor-case`, `b-tor-acq`
- Left out: HIV-exposed baby (hiv-exposed-infected-child); group B streptococcus and listeria (nsepsis-meningitis); care of the mother (obstetrics)

## Verify

Confirmed while building:
- Signs, tests, aciclovir 10/14/21 days, HBIG, IVIG 400 mg/kg, hearing schedule, valganciclovir 16 mg/kg and ganciclovir 6 mg/kg, toxoplasma doses (IAP STG 2022 TORCH, text and flow charts read). Herpes forms, ages, 60% with blisters in brain disease (IAP STG 2022 herpes).
- Six months of valganciclovir, isolated hearing loss, no lumbar puncture for CMV (consensus, PMC10999471). Start up to 13 weeks (PMC13036300). Neutrophils 500 and 750, weekly for 6 weeks (PMC12292696); 19% neutropenia (PMC12840555).
- Hearing loss 30 to 70% with signs, 10 to 15% without (PMC11832646).
- Syphilis: groups, doses, 10 days, missed day rule, follow-up (CDC 2021 page read; NACO 2024 as in the obstetrics note).
- Pyrimethamine load, 1 mg/kg, sulfadiazine 50 mg/kg twice a day, folinic acid (PMC13345883, PMC13350488, PMC6470622).
- Oral aciclovir 300 mg/m2 for 6 months (PMC12591367). Rubella shedding for 1 year (PMC7123921). Indian rubella figures (PMC13546868).
- HBIG 100 IU: obstetrics newborn note.
Reviewer (26 Dec 2026):
- Confirmed: IAP flow charts for CMV, herpes, hepatitis B and toxoplasma seen as pictures; 12 months of treatment also without signs (French group 2019, PMC6470622; Merck Manual); steroid if CSF protein is 1 g/dL or more or the macula is involved (IAP, PMC9427446), at 1 mg/kg/day (PMC7033996); toxoplasma IgG from the mother through the first year (Merck Manual); rubella passing in up to 90% in the first 12 weeks (PMC12156454); Indian rubella figures (PMC13546868); valganciclovir start to 13 weeks (PMC13036300).
- Corrected: "early infection passes less often", now for CMV and toxoplasma only, as rubella passes readily in the first 12 weeks; rubella clearance, to two tests 1 month apart after 3 months (Kentucky and Washington state health sheets); toxoplasma blood counts, from every 1 to 2 weeks to day 15 then monthly, stop below 800/mm3 (PMC6470622); 12 months for all, now named as French and US advice, since IAP leaves mild disease open.
- Added: varicella immunoglobulin 125 units, 62.5 at 2 kg or less (as in the measles and varicella note; PMC6570487 prints double); HBIG volume 0.5 mL (vaccine note); 4 vaccine doses under 2 kg (IAP: preterm).
UNCHECKED (standard teaching, not opened):
- Folinic acid for 1 week after the end; 6-week watch after recurrent maternal herpes; rubella isolation of 7 days; chikungunya watch of 7 days; rare rubella harm after 18 weeks; NACO text itself.
- IAP prints benzylpenicillin every 12 hours for the whole 10 to 14 days; NACO and CDC change to every 8 hours after day 7. The note follows NACO.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-ccmv-ct-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC12534527.1/cureus-0017-00000092581-i04.jpg | Congenital CMV: CT and MRI of the brain at 51 days (Figure 4) | CT and MRI: Cureus 2025;17(9):e92581, CC BY 4.0, via PMC | 85ff7845fd51c3d4553a7a46200640ef72a2586928dc48a24049dcdd0424a036 | after `b-tor-cmv`: CMV calcium hugs the ventricles |
| paed-rubella-cataract | https://pmc-oa-opendata.s3.amazonaws.com/PMC10284667.1/cureus-0015-00000039355-i01.jpg | Bilateral total cataract in congenital rubella syndrome (Figure 1) | Photo and ultrasound: Cureus 2023;15(5):e39355, CC BY 3.0, via PMC | 3c08a91bac12580e856cd1bdb259625b0e86c8c2e724ff2bf772d69fc9dedca2 | after `b-tor-rub`: The white pupil of rubella cataract, and the cost of late surgery |
| paed-syphilis-periostitis-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC12676640.1/ajtmh.25-0344f1.jpg | Periostitis and metaphyseal bands in congenital syphilis, left arm film (Figure 1) | X-ray: Am J Trop Med Hyg 2025;113(6):1165-6, CC BY 4.0, via PMC | 39fb547db2b9192fdf9d42389d6a39cc6fb878867e2872379e6a5449bd2e0a3e | after `b-tor-sypsign`: The bone changes behind pseudoparalysis |
| paed-toxoplasmosis-ct | in library | Congenital toxoplasmosis: brain calcification and ventriculomegaly on CT (Figure 1) | CT: Biomedica 2026;46(4):525-9, CC BY 4.0, via PMC | 6721cf5a15875e629a8a1e9a726227ae1069ccdeffc39798afdc165fa3743b02 | after `b-tor-tox`: Scattered calcium, to set beside the CMV picture |
