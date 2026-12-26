# Media plan: Kawasaki disease, vasculitis and fevers that keep coming back

- `h-kwd-see`: none. Signs, mimics and the incomplete-disease path are tables and an algorithm.
- `h-kwd-treat`: none. Doses and Z scores are tables.
- `h-kwd-vasc`: none. Vessel sizes are a table.
- `h-kwd-auto`: none. No pictures in this set.

## Coverage map

- Kawasaki disease (208): `b-kwd-what` to `b-kwd-case`
- Vasculitis syndromes (210): `b-kwd-size`, `b-kwd-taka`, `b-kwd-vascrx`; Behcet (202): `b-kwd-behcet`
- Periodic fevers (204): `b-kwd-period`, `b-kwd-colch`; interferonopathies (205), sarcoidosis (209), amyloidosis (206): `b-kwd-rare`
- Left out: IgA vasculitis in detail (gn-haematuria-iga-hsp teaches it), nephritis pathology (same note), MIS-C treatment beyond recognition (now rare)

## Verify

Confirmed while building:
- ICMR workflow Kawasaki disease, July 2024 (PDF read): signs, 7 days in infants, laboratory list, CRP 3 mg/dL, ESR 40, IVIG 2 g/kg over 10 to 12 hours, aspirin 80 to 100 then 3 to 5 mg/kg/day, clopidogrel 0.2 to 1 mg/kg/day, resistance at 36 hours, pulse 10 to 30 mg/kg, infliximab 5 mg/kg.
- IAP STG 2022 Kawasaki disease (on disk): criteria, 10 to 15% resistance, Z score bands, echo times, INR 2 to 3, dual therapy in giant aneurysm.
- AHA 2024 high-risk group: ACC summary page read, and PMC13744991. White cells 15,000 and minor echo changes: PMC13454392. Aneurysm rate 25 to 30% to 5 to 7%: PMC13423158.
- Canadian Paediatric Society page read: live vaccines at 11 months, flu vaccine, aspirin 30 to 50 mg/kg/day accepted, prednisone 2 mg/kg (maximum 60 mg). Infliximab 10 mg/kg in KIDCARE: PMC12752327.
- Takayasu prednisolone 1 to 2 mg/kg, maximum 60 mg: PMC12482566. High BP in Indian children: PMC13720589. ANCA cyclophosphamide 500 to 750 mg/m2, rituximab 375 mg/m2: PMC13596060, PMC13650347. PFAPA dose: PMC13756372. Behcet 3 of 6: PMC13871244. Blau: PMC13875052. Colchicine by age: as in the medicine note (EULAR 2016).

Differences flagged: ICMR prints enoxaparin 1 mg/kg a day; the treatment dose is 1 mg/kg 12-hourly (DOSES.md). IAP prints Z scores with "mm".

Reviewer (26 Dec 2026):
- Confirmed: IVIG ceiling 70 to 100 g (University of North Carolina pathway 2025, PMC12816553); clopidogrel maximum 75 mg (Children's Mercy pathway); MIS-C 2 to 6 weeks after COVID (PMC13735992); blood counts twice a week for 4 to 6 weeks in cyclic neutropenia (PMC12608406); TNF blocker in DADA2 (PMC13441179). AHA 2024 text read: high risk, resistance at 36 hours, aspirin 30 to 50 mg/kg/day, infliximab 10 mg/kg, prednisolone maximum 60 mg, live vaccines at 11 months.
- Enoxaparin: the ICMR once-daily figure is wrong for treatment. 1 mg/kg 12-hourly, 1.5 under 2 months, agrees with DOSES.md and the thrombosis note.
- Corrected: IVIG now has its ceiling in the dose; enoxaparin has its maximum and young-infant dose; PAN "no nephritis" to no glomerulonephritis; cyclophosphamide maximum 1.2 g (PMC11740589).
- Added: block `b-kwd-ivigsafe` (haemolysis and blood group, lean weight: AHA 2024, PMC7146618).
- UNCHECKED: JAK inhibitors in interferonopathies (specialist use, no dose given).
