# Media plan: Staph and strep: skin, toxins, bone and joint

- `h-stp-skin`: none. Depth and drugs are tables; no picture in this set.
- `h-stp-toxin`: none. Peeling illnesses are compared in a table. A picture of scalded skin would help later, with no identifiable child.
- `h-stp-bone`: none. An MRI of metaphyseal osteomyelitis would help later.
- `h-stp-others`: none. Germs and doses are tables.

## Coverage map

- Staphylococcus (227): `b-stp-layer`, `b-stp-ssss` to `b-stp-tssrx`, `b-stp-sab`, `b-stp-again`
- Cutaneous bacterial infections (706): `b-stp-layer` to `b-stp-nf`
- Osteomyelitis (725) and septic arthritis (726): `b-stp-bones` to `b-stp-xray`
- Group B strep (230): `b-stp-gbs`, `b-stp-india`; non-A, non-B strep (231) and Enterococcus (232): `b-stp-streps`
- Kingella (239): `b-stp-kk`, `b-stp-bug`
- Left out: staph pneumonia, endocarditis and strep throat in full (their own notes); erythrasma and other rare skin infections

## Verify

Confirmed while building:
- IAP STG 2022 scalded skin syndrome read: cefazolin 30 mg/kg 8-hourly (at most 2 g) 7 to 10 days, then oral for a week, no silver sulfadiazine, culture the focus. Its oral cefalexin "25 to 50 mg/kg/dose" is read as a daily dose, as in other sources.
- Canadian Paediatric Society table (May 2026): cefazolin 100 mg/kg/day, cefalexin 50 to 100 mg/kg/day, clindamycin (at most 1.8 g oral, 2.7 g IV a day), co-trimoxazole 8 to 12 mg/kg/day of trimethoprim (at most 320 mg), penicillin G 3 to 4 lakh units/kg/day (at most 240 lakh).
- Vanderbilt outpatient skin infection guideline (April 2026): mupirocin 5 days, 5 days for cellulitis and abscess, cefalexin at most 500 mg a dose, drain only under 1 cm.
- PIDS and IDSA courses: arthritis 10 to 14 days, osteomyelitis 21 to 28 (AAFP summary; St Louis guideline; PMC13368529). Cefazolin 50 mg/kg 8-hourly, at most 2 g: Queensland guideline; agrees with the surgery note.
- Newborn bone infection 4 to 6 weeks (PMC13297178). Kocher signs with CRP over 20, and their weakness in Kingella (PMC12566418). Penicillin for group B strep after day 7 (PMC9780763).
- Strep throat, cloxacillin, vancomycin and ceftriaxone doses agree with DOSES.md, the rheumatic fever note and the sore throat note.

Reviewer (26 Dec 2026):
- Confirmed: penicillin G for group B strep, 50,000 units/kg 12-hourly to day 7 then 8-hourly; meningitis 1.5 lakh units/kg 8-hourly to day 7 then 1.25 lakh 6-hourly; 10 and 14 days (AAP 2019, Table 1; UCSF 2025 dose card agrees). The table now gives the day of the change.
- Confirmed: Kocher under 0.2, 3, 40, 93.1 and 99.6% (PubMed 10608376); when to do an echo (PMC13649274); 5-day decolonisation (PMC13295813).
- Corrected: glomerulonephritis after skin infection "3 to 6 weeks" to "mostly 2 to 4 weeks (IAP), at times up to 6" (CDC says up to 3). Toxic shock "cloxacillin or vancomycin" to both together until cultures return, as MRSA is common.
- Added: pyomyositis treatment, staph food poisoning (CDC), ampicillin with gentamicin until group B strep is proved, no co-trimoxazole under 2 months.
- UNCHECKED: ampicillin 50 mg/kg 6-hourly for Enterococcus outside the heart; S. aureus in blood at least 2 weeks from the first clean culture; pyomyositis 2 to 3 weeks (IDSA 2014, recalled). The IDSA skin guideline is the 2014 edition.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-d-test-mrsa | https://pmc-oa-opendata.s3.amazonaws.com/PMC7787115.1/fsoa-07-361-g1.jpg | Positive D-test: inducible clindamycin resistance in MRSA (Figure 1) | Culture plate: Future Sci OA 2020;7(1):FSO361, CC BY 4.0, via PMC | b69972839aced65fd09c49ca6b2bbe07041f93f87896049a69a5c1d9c9d6555e | after `b-stp-skinrx`: Why erythromycin resistance matters before using clindamycin |
| paed-septic-hip-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC13788005.1/cureus-0018-00000118338-i01.webp | Hip ultrasound: joint effusion in presumed Kingella septic arthritis (Figure 1) | Ultrasound: Cureus 2026;18(10):e118338, CC BY 4.0, via PMC | 53866b7daafe63fdc3b894c29ec128f8fd219b76c63a684356643a2d1060fa53 | after `b-stp-kocher`: What a hip effusion looks like, and what it cannot tell you |
| paed-infant-humerus-osteomyelitis | https://pmc-oa-opendata.s3.amazonaws.com/PMC13135002.1/247_2026_6564_Fig6_HTML.jpg | Osteomyelitis and septic arthritis of the shoulder at 1 month, X-ray and MRI (Figure 6) | X-ray and MRI: Pediatr Radiol 2026;56(5):1018-1032, CC BY 4.0, via PMC | f3aa8949621ba288c19d200a96ead66c468dfdecffe5adbabffb538dfe73057f | after `b-stp-nbcase`: The baby who does not move an arm |
