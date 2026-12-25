# Media plan: Typhoid, other Salmonella, brucellosis and leptospirosis in children

- `h-ent-suspect`: none. Clues and tests are tables; no pictures in this set.
- `h-ent-treat`: none. Doses and the algorithm carry it; no pictures in this set.
- `h-ent-nts`: none. A table; no pictures in this set.
- `h-ent-zoo`: none. Tables; no pictures in this set. A picture of conjunctival suffusion without a face would help later.

## Coverage map

- Salmonella (244): typhoid `b-ent-what` to `b-ent-after`, non-typhoidal `b-ent-ntstab`, vaccine `b-ent-vacc`
- Brucella (253): `b-ent-bruc`, `b-ent-bructx`, `b-ent-rif`
- Leptospira (266): `b-ent-lepto`, `b-ent-leptotx`, `b-ent-leptodx`, `b-ent-leptoprev`
- Left out: carrier treatment doses (lengths only, in `b-ent-after`); Shigella (the diarrhoea note)

## Verify

Confirmed while building:
- IAP enteric fever STG read whole: cefixime 20, ceftriaxone 100, azithromycin 20 mg/kg/day with maximums, length, dexamethasone, day 7 and day 10 rules, relapse 5 to 20%, carriers.
- NCDC-ICMR 2025 (web fetch): azithromycin first by mouth for 7 days, cefixime 10 to 14 days, co-trimoxazole 10 mg/kg of trimethoprim for 2 weeks, ceftriaxone 10 to 14 days.
- Typhoid conjugate vaccine one dose from 6 months, no booster: IAP-ACVIP 2025.
- Brucellosis and leptospirosis doses with maximums: MSF Clinical guidelines pages read. Co-trimoxazole with rifampicin under 8 years also in PMC11340890.
- Leptospirosis incubation, IgM from day 5, Faine score 25: IAP STG.

Not followed in the IAP leptospirosis STG, on purpose: doxycycline 5 to 10 mg/kg/day (MSF 4 to 4.4) and penicillin 50,000 to 100,000 units/kg/day (MSF 200,000). Both look out of line with other guidance.

Reviewer (26 Dec 2026):
- IAP enteric fever and leptospirosis STGs reopened: doses, maximums, lengths, steroid, day 7 and day 10 rules agree.
- Confirmed: infants under 3 months get a blood culture and a third-generation cephalosporin when a bacterial cause is suspected (IDSA 2017, page read); no antibiotic for well children (IDSA; Canadian Paediatric Society). Salmonella meningitis 4 weeks or more (PMC13478797, quoting AAP). Bone 4 to 6 weeks (PMC7173613). Ceftriaxone 100 mg/kg/day (PMC7367361). Meropenem 20 mg/kg a dose (PMC6378779).
- Corrected: zinc for every well child -> up to 5 years.
- Added: Widal cut-off 1:160 and carrier treatment lengths (IAP).
- UNCHECKED: 10 to 14 days for non-typhoidal blood infection (no agreed length; studies used 8 days to 6 weeks); co-trimoxazole max 320 mg trimethoprim a day; meropenem max 1 g a dose; fever settling in 4 to 7 days; Brucella titre 1:160; Brucella relapse mostly in the first 6 months.
