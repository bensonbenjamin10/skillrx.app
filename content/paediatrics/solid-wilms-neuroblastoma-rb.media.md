# Media plan: The belly lump, the white pupil and the painful bone: solid tumours in children

- `h-sld-belly`: none. Comparison and stage are tables, with one algorithm. A CT with the claw sign would help later.
- `h-sld-nb`: none. Faces, stage and risk are tables, with one case. No picture of a child's face.
- `h-sld-eye`: none. Two tables. A white pupil without the face would help later.
- `h-sld-sarc`: none. Two tables. Films of onion-skin and sunburst bone would help later.

## Coverage map

- Neoplasms of the kidney (548): `b-sld-find` to `b-sld-otherkid`
- Neuroblastoma (547): `b-sld-nbwhat` to `b-sld-nbrisk`
- Retinoblastoma (551): `b-sld-rbwhat` to `b-sld-rbindia`
- Soft tissue sarcomas (549): `b-sld-rms`, `b-sld-rmsrx`
- Neoplasms of bone (550): `b-sld-bone`, `b-sld-night`, `b-sld-bonerx`
- Left out: non-rhabdomyosarcoma soft tissue sarcomas and benign bone tumours (specialist; space). Hepatoblastoma and germ cell tumours are in lymphoma-histiocytosis. Late effects are in leukaemia-all-aml.

## Verify

Confirmed while building:
- NICE NG12 (page read 26 Dec 2026): abdominal mass or visible haematuria within 48 hours, absent red reflex by suspected cancer referral, bone sarcoma film within 48 hours.
- Indian Wilms survival 48% to 89% from a systematic review, quoted in PMC11649054.
- Opsoclonus-myoclonus: tumour in 50% of children: PMC5604058, PMC11806606.
- Urine HVA and VMA: 88% and 82% sensitivity of a spot sample: PMC13262757.
- Rhabdomyosarcoma at Tata Memorial: 221 children, 5-year survival 55.5%, 62.6% without spread: PMC10151086.
- Wilms stages, COG and SIOP routes, ICMR consensus schedule, INRG stages and risk groups with outcome, cord compression, retinoblastoma genetics, mimics and the AIIMS series, FOXO1, osteosarcoma and Ewing work-up: agree with our reviewed notes in content/radiation-oncology (wilms-staging-cog, nbl-staging-risk, nbl-mibg-emergency-late, rb-eye-classification-genetics, rb-eye-radiation, rms-biology-risk-groups) and content/orthopaedics (bonetum-gct-osteosarcoma-ewing).

Reviewer (26 Dec 2026):
- Confirmed: kidney ultrasound every 3 months to the 7th birthday in Wilms predisposition (AACR 2024 update, PMC11611621); "about 7 years" made exact. Trisomy 18 goes on to 12 years (not in the note).
- Confirmed: bone cancer with spread, 20 to 30% survive 5 years (PMC13287958).
- Confirmed: AIIMS series, 600 children, 29 months, 27.7% outside the eye (our reviewed note rb-eye-classification-genetics).
- Corrected: low-risk neuroblastoma "L1" to "L1 without MYCN amplification".
- Added: `b-sld-otherkid` (clear cell sarcoma, rhabdoid tumour, mesoblastic nephroma, renal cell carcinoma; first two agree with wilms-staging-cog) and `b-sld-rbgroup` (groups A to E, agree with rb-eye-classification-genetics).
- UNCHECKED: high-risk neuroblastoma "about half to two thirds live 5 years"; ages of mesoblastic nephroma and clear cell sarcoma (standard teaching).
- UNCHECKED: dexamethasone dose in cord compression, so none is stated.
