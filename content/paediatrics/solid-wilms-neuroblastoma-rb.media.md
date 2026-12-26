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

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-wilms-claw-ct | in library | Wilms tumour with IVC thrombus, liver and lung metastases, CT (Figure 1) | Scan: Cureus 2025;17(8):e91176, CC BY 4.0, via PMC | e0ca3d9101e3c479a6eeb00f5639eb88ead79a52fb9634ff67bf164140e69274 | after `b-sld-compare`: The claw sign and the places to look for spread |
| paed-neuroblastoma-mibg-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12125153.1/11604_2025_1732_Fig14_HTML.jpg | MIBG scan and CT of stage IV neuroblastoma in a 5-year-old (Figure 14) | Scan: Jpn J Radiol 2025;43(6):903-26, CC BY 4.0, via PMC | 723a975daf6ebd447f2e28eebfabf9caad763b41581b02fea4fee6f764875659 | after `b-sld-nbtests`: Calcium in the mass and MIBG spread to bone |
| paed-retinoblastoma-fundus | https://pmc-oa-opendata.s3.amazonaws.com/PMC10818191.1/gr2.jpg | Fundus photographs of six eyes with retinoblastoma at presentation (Figure 2) | Photo: Am J Ophthalmol Case Rep 2023;33:101988, CC BY 4.0, via PMC | 4e7a1389ac2af82d24299eef67be480e8cc5eb8920979c63f6a9d12a48905775 | after `b-sld-rbgroup`: What lies behind a white pupil |
| paed-ewing-femur-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13369217.1/256_2026_5238_Fig1_HTML.jpg | Femur X-rays in Ewing sarcoma: permeative lesion, onion-skin reaction, Codman triangle (Fig. 1) | Radiograph: Skeletal Radiol 2026;55(9):2195-217, CC BY 4.0, via PMC | 09f6a2ff22cabc8fcba9e4bc386c4a95fca10243a183336b37fe2a976f7c9346 | after `b-sld-bone`: The X-ray of a bone cancer that is taken for infection |
