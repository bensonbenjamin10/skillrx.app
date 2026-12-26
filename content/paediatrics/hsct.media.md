# Media plan: Bone marrow transplant in children: whom to send, and what to watch for after

- `h-hsct-who`: none. Indications and donors are tables; no picture needed.
- `h-hsct-early2`: none. The timeline and stages are tables; a rash picture would add little without a face-free licensed one.
- `h-hsct-later`: none. Follow-up and vaccines are a table and a list; no picture needed.

## Coverage map

- 177 Principles and indications: `b-hsct-what`, `b-hsct-ind`, `b-hsct-early`
- 178 Alternative sources and donors: `b-hsct-donor`, `b-hsct-pearl`
- 179 Graft-versus-host disease, rejection, veno-occlusive disease: `b-hsct-mg`, `b-hsct-steps`, `b-hsct-sos`, `b-hsct-case`; rejection in `b-hsct-early`
- 180 Infectious complications: `b-hsct-time`, `b-hsct-prev`
- 181 Late effects: `b-hsct-late`, `b-hsct-vac`
- Left out: conditioning regimens, graft manipulation, CAR T-cells, doses of ciclosporin and tacrolimus (transplant unit work)

## Verify

Confirmed while building:
- SOS criteria for children (two or more, no time limit; weight gain and refractory platelets the commonest first signs): PMC11756966, PMC11015489. Defibrotide 25 mg/kg/day in 4 doses: PMC13056525, PMC9990457.
- Stool stages in mL/kg/day and bilirubin stages: PMC12314575, PMC11798950. Grades agree with content/medicine/hct-stem-cell-transplant.
- Steroid-refractory definition at 3 and 7 days on 2 mg/kg/day: PMC12432062, PMC11510389.
- MMR and varicella from 24 months without GVHD or recent immunoglobulin: PMC12958788. Pneumococcal conjugate from 3 months, three doses a month apart, then a fourth: PMC11063500.
- Thyroid as a frequent late effect: PMC13793053. Late effects list: PMC8652149.
- India: over 100 centres, 2,500 transplants and 800 half-matched a year (PMC12727011). Bal Sewa Yojana Rs 10 lakh, 17 hospitals (PIB 2149694, 29 July 2025). Rare disease Group 1 (PIB annexure, August 2024) and Rs 50 lakh (PIB 1846230).
- Thalassaemia 2 to 10 years: IAP, as in thal-sickle. Aplastic anaemia: as in marrow-failure. Ganciclovir 5 mg/kg 12-hourly: as in virus-herpes-ebv.

Reviewer (26 Dec 2026):
- Confirmed: defibrotide 6.25 mg/kg as a 2-hour infusion every 6 hours (PMC9188533, PMC7372611).
- Confirmed: aciclovir for one year after a donor transplant (PMC13431506, PMC12976633; some units stop at day 100 when both are matched and low risk).
- Confirmed: Pneumocystis prevention for the whole period at risk (ECIL, J Antimicrob Chemother 2016 abstract). The 6-month minimum is UNCHECKED.
- Added: engraftment and graft failure definitions (PMC13781682), conditioning harms (busulfan seizures: PMC13893907), GVHD prevention with a calcineurin inhibitor and methotrexate (PMC13643674, PMC13737386).
- UNCHECKED (usual practice): defibrotide for at least 21 days (product label); weekly CMV PCR to day 100; inactivated vaccines from 6 to 12 months; lung function at every visit for 2 years; yearly TSH, eye and dental review; mesna with cyclophosphamide; radiation harms.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Defibrotide for at least 21 days: US label 2025.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-sos-doppler | https://pmc-oa-opendata.s3.amazonaws.com/PMC8741687.1/247_2021_5174_Fig4_HTML.jpg | Doppler of the hepatic veins in sinusoidal obstruction syndrome, during and after (Figure 4) | Ultrasound: Pediatr Radiol 2022;52(1):122-33, CC BY 4.0, via PMC | 5afe35e8da0200662262ef8753a773fbb295e1c8e1667077eae031b20a7f5e62 | after `b-hsct-sos`: What Doppler can show in sinusoidal obstruction syndrome, and that it reverses |
| paed-acute-gvhd-palms | https://pmc-oa-opendata.s3.amazonaws.com/PMC10264954.1/CCR3-11-e7545-g004.jpg | Acute skin graft-versus-host disease: palms, legs, sole and trunk (Figure 1) | Photo: Clin Case Rep 2023;11(6):e7545, CC BY 4.0, via PMC | 48ff933998d9cd862ffd6569739dedf6327007d1d34d263c1e415e2b54d6fcad | after `b-hsct-mg`: Look at the palms and soles first for acute GVHD on brown skin |
| paed-chronic-gvhd-mouth-nails | https://pmc-oa-opendata.s3.amazonaws.com/PMC13049386.1/gr3.jpg | Chronic graft-versus-host disease: mouth, nails and skin biopsy (Figure 3) | Photo: An Bras Dermatol 2026;101(2):501296, CC BY 4.0, via PMC | 0785293c181ac5867ef4513578721219ba7ccbdeba7ae07d7025fdb3e51f2612 | after `b-hsct-late`: The mouth and nail signs of chronic GVHD to look for in clinic |
