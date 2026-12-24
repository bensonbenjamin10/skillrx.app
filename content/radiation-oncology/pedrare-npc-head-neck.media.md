# Media plan: pedrare-npc-head-neck (topic 1 of 3, chapter 99 Rare Tumors in Children, Perez & Brady 8e)

## Coverage map (chapter 99, Rare Tumors in Children, PDF pages 6284-6344)

Topics: T1 = pedrare-npc-head-neck, T2 = pedrare-liver-gi-gct, T3 = pedrare-lch-endocrine-skin. Built from the licensed 8e chapter text (read 22 Dec 2026), sub-heading by sub-heading. Chapter about 37k tokens with references (about 25k without), so three topics; the chapter is a survey of many tumours, so each topic groups them by body region and by how radiation is used.

| Chapter sub-heading | Where it is taught |
| --- | --- |
| Introduction | T1 b-pnpc-epi (context); T2 b-phb-gi "treat by adult guidelines" principle |
| Nasopharyngeal carcinoma in childhood (epidemiology, WHO 5th, EBV, HLA, diet, Table 99.1 EBV titres) | T1 b-pnpc-epi, b-pnpc-path, b-pnpc-ebv (our own table, built around plasma EBV DNA, which replaces the book's antibody table) |
| NPC: Clinical presentation | T1 b-pnpc-present |
| NPC: workup and staging (CT, MRI, PET, EBV DNA, TNM/Ho/Kyoto) | T1 b-pnpc-workup, b-pnpc-stage (AJCC 9th named; full T/N cross-referred to npc-staging-workup) |
| NPC: Treatment (Int-0099, GP induction, ARAR0331, GPOH NPC-2003, interferon-beta, checkpoint trials) | T1 b-pnpc-adult, b-pnpc-arar, b-pnpc-dose, b-pnpc-tech |
| NPC: Radiation therapy (dose-response, Habrand, COG 45/61.2/70.2) | T1 b-pnpc-dose, b-pnpc-dose-pearl, b-pnpc-tech |
| NPC: Late effects | T1 b-pnpc-late |
| Carcinoma of the oropharynx and salivary glands (incl. larynx, papillomatosis, HPV) | T1 b-pnpc-hnscc |
| Esthesioneuroblastoma | T1 b-pnpc-enb, b-pnpc-enb-tx |
| Juvenile nasopharyngeal angiofibroma (Table 99.2 Radkowski) | T1 b-pnpc-jna (staging in our own short form), b-pnpc-jna-tx, b-pnpc-jna-trap, b-pnpc-jna-image |
| Lung cancer: bronchogenic carcinoma | T1 b-pnpc-lung |
| Pleuropulmonary blastoma (Figure 99.1) | T1 b-pnpc-ppb, b-pnpc-ppb-types, b-pnpc-ppb-rt |
| Breast tumors (adenocarcinoma, secretory, phyllodes, rhabdomyosarcoma, metastases) | T1 b-pnpc-breast |
| GI tumours, hepatobiliary, GCT, DSRCT | T2 (see its map) |
| LCH, endocrine, thyroid, vascular, skin, melanoma | T3 (see its map) |
| References | left out |

## Media per level-1 section

1 picture placed (reused; already in the library).

- `h-pnpc-bio`: none. Wanted later: a CC BY MRI of adolescent NPC with retropharyngeal and bilateral level II nodes.
- `h-pnpc-tx`: none. The dose table carries it. Wanted later: an IMRT or proton dose distribution for paediatric NPC.
- `h-pnpc-hn`: 1 placed (b-pnpc-jna-image, after the JNA trap): axial CT with the Holman-Miller sign.
- `h-pnpc-chest`: none. Wanted later: CT of type I (cystic) versus type III (solid) PPB.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| jna-holman-miller-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13099449.1/gr1.jpg | Holman-Miller (antral) sign of juvenile nasopharyngeal angiofibroma on axial CT (Figure 1) | Scan: Radiol Case Rep 2026;21(7):2777-81, CC BY 4.0, via PMC | 8f3691bed0ea1f752176ac854024f8458214023a98665908b30b231f38e283de |

Reused from hnrare-angiofibroma-sft (same file, same title and credit copied exactly); it already has an image-register row, so no new row was added. 666 x 664 px, licence_code "CC BY".

## Drafting notes (builder, 22 Dec 2026)

- Source: Perez & Brady 8e ch 99 (Wu and Krasin). Own words and own tables (EBV marker table, dose table, ENB treatment table, PPB types table are our layouts, not the book's Tables 99.1-99.2).
- Coverage set checked: Int-0099, Zhang 2019 GP induction, ARAR0331, GPOH NPC-2003, NPC-Nivo, St Jude late effects, Kadish/Morita, Hyams, Demiroz 2011, Hollen 2015, JNA RT series (Chakraborty, Mallick, Lee 2002), IPPBR, DICER1, secretory carcinoma ETV6-NTRK3.
- Additions beyond the book (resident-level): plasma EBV DNA as the main marker; Fanconi anaemia and mucoepidermoid carcinoma; Holman-Miller sign and no clinic biopsy for JNA; DICER1 syndrome tumours; ETV6-NTRK3; Indian NPC belt.

## Verify

1. ARAR0331 high dose for stable disease: the 8e text says 70.2 Gy; the trial report may give 71.2 Gy. Note says "about 70 Gy". Check Rodriguez-Galindo JCO 2019.
2. ARAR0331 numbers: 111 patients, 5-year EFS 84.3%, OS 89.2%, stage IIB 100%, III 82.8%, IV 82.7%; local 3.7%, distant 8.7% (from the 8e text).
3. GPOH NPC-2003 (Römer 2022): EFS 93.6%, OS 96.7% at median 73 months; doses 45/54/59.4 Gy (8e text).
4. Book difference: 8e calls JNA a "malignant vascular tumor"; note states benign but locally aggressive (WHO).
5. Esthesioneuroblastoma doses (54-60 Gy postoperative; about 66 Gy gross) from proton and photon series; check against NCCN ethmoid sinus guidance.
6. JNA 30-36 Gy controls about 80-90% (Lee, Laryngoscope 2002 UF series; 8e: no evidence above 36 Gy).
7. PPB registry survival (91/71/53%) and age bands per type; ARAR2331 is a planned study.
8. NCCN NPC: induction then chemoradiation listed as preferred for stage III-IVA (check current version wording).
9. Northeast India NPC incidence (NCRP 2020): Nagaland, Manipur, Mizoram among the highest; no numbers given.
10. Secretory carcinoma ETV6-NTRK3 and its age range (WHO breast 5th edition).

## Review (independent reviewer, 22 Dec 2026)

Chapter 99 read once from Drive; Coverage map checked against every sub-heading: complete.

- 1 CONFIRMED, FIXED: ARAR0331 stable-disease dose is **70.2 Gy** (Rodriguez-Galindo, JCO 2019, PMC6920031: methods "patients with stable disease received 70.2 Gy"; results: 18 of 97 received 70.2 Gy). The abstract prints 71.2 Gy, an internal slip. Note now gives 70.2 Gy and says so; stage I 61.2 Gy and IIA 66.6 Gy with radiation alone added. Cross-note: npc-imrt-technique (another builder's file) still says 71.2 Gy; align it.
- 2 CONFIRMED (same paper): 111 patients, 5-year EFS 84.3%, OS 89.2%; IIB 100%, III 82.8%, IV 82.7%; local 3.7%, distant 8.7%, combined 1.8%.
- 3 CONFIRMED: Römer, Cancers 2022 (PMC8909003): combined 66 patients EFS 93.6%, OS 96.7% at median 73 months; 45 Gy then 54 Gy (CR) or 59.4 Gy.
- Epidemiology: the 8e "80 per 100,000" in South China is not supported by registry data; replaced with 20 to 30 or more in men in Guangdong and Hong Kong.
- JNA Radkowski stage I now includes the paranasal sinuses (Ib), as in the source staging.
- Originality: no copied sentences or tables found.
