# Media plan: ear-staging-surgery (topic 1 of 2, Perez & Brady 8e chapter 45, Ear)

## Coverage map (whole chapter, against the licensed 8e text read 22 Dec 2026)

Topic 1 = ear-staging-surgery (`ears`); topic 2 = ear-rt-dose-limits (`earr`). Chapter is about 13k tokens: 2 topics.

| 8e sub-heading | Where it is taught |
| --- | --- |
| Anatomy: external, middle, inner ear; canal length, cartilage and bone; relations | ears b-ears-anat |
| Anatomy: blood supply, cranial nerves | left out: not a radiation decision (facial nerve course kept in b-ears-anat, b-earr-neck) |
| Anatomy: lymphatic drainage | ears b-ears-lymph; earr b-earr-neck |
| Epidemiology (pinna 6% of skin cancers; canal/middle ear about 1 per million; age, sex) | ears b-ears-path (sex ratios left out: low value) |
| Clinical presentation: external ear (BCC vs SCC, helix, nodal rate 10-15%, parotid first) | ears b-ears-pinna, b-ears-path; earr b-earr-pinna-results |
| Clinical presentation: EAC (symptoms, nodal ~20%, cartilaginous vs bony canal spread, Fig 45.2 routes) | ears b-ears-delay, b-ears-lymph, b-ears-spread (own table) |
| Diagnostic workup (Table 45.1), CT vs MRI, bone scan not useful, audiology | ears b-ears-workup (own table; PET-CT added from current practice) |
| Pathologic classification (SCC 85%, rare types, carcinoid, endolymphatic sac tumour) | ears b-ears-path |
| Prognostic factors (external vs middle ear, facial palsy, nodes, margins, SEER nomogram) | ears b-ears-prog (nomogram left out: no practice use) |
| Staging: AJCC 8 (Table 45.2) | ears b-ears-stage-why (pinna only; own short wording) |
| Staging: modified Pittsburgh (Table 45.3) | ears b-ears-pitt (own table), b-ears-pitt-pearl |
| General management: external ear (RT, Mohs, surgery recurrence, nodes, interstitial Ir-192, Table 45.4) | ears b-ears-pinna; earr b-earr-pinna-choice, b-earr-pinna-results (own selection of facts, not the table) |
| General management: EAC and middle ear (surgery + PORT, Pfreundner doses, 1 cm margin, partial temporal bone resection) | ears b-ears-tbr, b-ears-choose, b-ears-port-ind, b-ears-evid |
| Middle ear and temporal bone: resections, PORT, limited surgery + RT, SBRT, carbon ions, chemotherapy, CRT meta-analysis | ears b-ears-tbr, b-ears-chemo, b-ears-alg; earr b-earr-unres |
| RT techniques: pinna (fields, margins, fractionation, 66 Gy) | earr `h-earr-pinna` |
| RT techniques: EAC fields, IMRT, definitive CTV1-3, postoperative CTVs (Chen), marginal failure, electrons/wedge pair, immobilisation, water bolus | earr `h-earr-vol`, b-earr-pinna-tech |
| Palliative RT, re-treatment, HDR | earr b-earr-fu, b-earr-schedules |
| Results of therapy (Table 45.5, Fig 45.7) | ears b-ears-prog, b-ears-outcome, b-ears-evid (own selection; full table left out) |
| Normal tissue complications (OAR list, Table 45.6, QUANTEC cochlea, Zaider-Amols model, Schuette) | earr `h-earr-oar` (Zaider-Amols curve-fitting left out: modelling detail, not a planning number) |
| Sequelae (surgery: facial nerve, vertigo, deafness; RT: cartilage necrosis, ORN 10%, meningitis, implants, ototoxicity meta-analysis, 4% necrosis, xerostomia 30%) | ears b-ears-choose, q-ears-ltbr; earr b-earr-late-table, b-earr-hearing |

## Media per section

- `h-ears-anat`: 1 picture, b-ears-mri-img (contrast MRI of a T4 canal SCC; PMC11374347 Fig 4, CC BY 4.0, 750 x 707). Wanted later: a coronal temporal bone CT of canal erosion.
- `h-ears-stage`: none; the Pittsburgh table carries it. Wanted later: a CC BY CT series showing T1 to T4.
- `h-ears-surg`: 1 picture, b-ears-tbr-img (3D CT after LTBR and STBR variants; PMC8470502 Fig 4, CC BY 4.0, 745 x 743).
- `h-ears-port`: none; evidence table.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| ear-eac-scc-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC11374347.1/cureus-0016-00000066188-i04.jpg | Contrast MRI of external auditory canal squamous cell carcinoma invading the temporal bone (Figure 4) | Scan: Cureus 2024;16(8):e66188, CC BY 4.0, via PMC | e2e40cf920c537aaddf02ff28a71ed73d92d115a94f3c77d2b9f84fa709a5de3 |
| ear-tbr-3d-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC8470502.1/cancers-13-04556-g004.jpg | 3D CT reconstructions after lateral and subtotal temporal bone resection (Figure 4) | Scan: Cancers (Basel) 2021;13(18):4556, CC BY 4.0, via PMC | 2bd35831f043fcfbf1855f8ec890205392d7b53f4c0238ff99514c9d36ff95f8 |

## Drafting notes (builder, 22 Dec 2026)

- Own words, own tables. Book's Table 45.3 and 45.5 restated as own short tables with different columns.
- Where the 8e differs from newer sources: (1) the 8e says margins and PNI did not track survival; newer surgical series show a positive margin is a strong adverse factor (b-ears-prog says so). (2) The 8e cites the SBRT and carbon-ion series with reference numbers shifted by one (text ref 66 = Zhang 1999; the SBRT series is Murai, Cancer Control 2016, ref 67; carbon ions are Koto, ref 68) and cites the CRT meta-analysis as ref 70 (Nakagawa) although it is Takenaka, Head Neck 2015 (ref 83). Notes attribute them to Murai, Koto and Takenaka.

## Verify

1. Pittsburgh history: Arriaga 1990 original; Moody 2000 modification adding facial paresis to T4; Hirsch 2002 revision. Check which paper added facial palsy, and the 2002 change.
2. Pittsburgh stage grouping: T1 N1 = III; T2-T4 N1 = IV (Moody 2000).
3. Moody 2000: 32 patients (number not checked).
4. Ogawa 2007: 87 patients, 9 institutions (institution count not checked).
5. Stage-wise 5-year OS ranges in b-ears-outcome and b-ears-prog (80-100 / 70-90 / 50-70 / 20-40%): pooled impression, check against Takenaka 2015 and the 2023 meta-analysis (PMC10094887).
6. "Positive margin roughly halves survival" (b-ears-margin-pearl): check against PMC10486369 (Cancers 2023) and Ihler 2015.
7. UK national guideline (Homer, J Laryngol Otol 2016;130 S2): LTBR minimum for T1-T2; PORT for all but clear-margin T1. Not verified against full text.
8. WHO 2004 CSOM report: India in the highest prevalence group (over 4%).
9. Canal nodal rate 10-20% at presentation (8e gives about 20%).
10. Endolymphatic sac tumour link with VHL (standard; included from knowledge).
11. Morita 2016 figures from 8e Table 45.5 (OP 100%, RT 81%, CRT 52%, OP+CRT 56%).
12. Japanese TPF / intra-arterial CRT 5-year survival near 50% for T4 (approximate).

## Reviewer check (independent reviewer, 22 Dec 2026; 8e chapter read once)

Coverage map checked against the 8e sub-headings: complete. Added: the 8e's local excision with a 1 cm margin for outer canal lesions versus LTBR as today's minimum (b-ears-tbr), and bone scan and angiography (b-ears-workup). Originality: no sentence, table or caption copied; outcome and Pittsburgh tables are own wording.

Verify results:
1. Pittsburgh: Moody, Hirsch and Myers (Am J Otol 2000;21(4):582-588; 32 patients) validated Arriaga 1990 and proposed the modification that put facial paresis in T4 (the earlier version, as reprinted by Gaudet 2010, had facial paralysis in T3). Higgins and Antonio (Otol Neurotol 2010; 348 pooled patients) confirmed that survival with facial palsy matches T4, "in accordance with the PITT-2000 system". Hirsch 2002 is a short revision letter; the note credits Moody 2000. CONFIRMED.
2. Stage grouping with nodes (T1 N1 III; T2-T4 N1 IV): Moody 2000; kept. Moody 2-year survival 100/80/50/7% for T1-T4 added to b-ears-evid.
3-4. Ogawa 2007: 87 patients, 1984-2005, 5-year OS 55%, DFS 54%; institution count not stated in the abstract, so "9 centres" changed to "several Japanese centres". DFS 83% clear margin, 55% positive, 38% gross residual (S+RT group): added to b-ears-prog.
5. Survival by T stage: FIXED. Replaced the builder's pooled ranges with the J Clin Med 2023;12(7):2490 meta-analysis (15 series, 282 patients): 5-year OS 82.6% T1, 80.2% T2, 62.2% T3, 32.0% T4; overall 61.8%. 8e gives 40-60% with combined therapy and about 70% for early stage (consistent).
6. Positive margin: "roughly halves survival" not supported as stated. FIXED to "doubles to triples the risk of death": J Clin Med 2023 HR 2.38 (univariate); Gore, Cureus 2022 pooled 825 patients OR 3.7 for death at 5 years; Cancers 2023;15(17):4289 (40 patients) 7 of 9 positive-margin patients recurred, DFS HR 16.5. Ihler 2015 not opened.
7. UK guideline: real title is "Management of lateral skull base cancer: United Kingdom National Multidisciplinary Guidelines", J Laryngol Otol 2016;130(S2):S119-S124 (titles fixed). It says LTBR is the minimum operation for T1-T2; "most T2-T4 SCCs will require post-operative RT"; T1 and selected T2 without adverse histology (especially PNI) with proven clear margins may not need it. FIXED in b-ears-port-ind, algorithm, summary and card (the builder had T2 as optional, and only T1 observable).
8. Chen WY: the paper is IJROBP 2012;82(4):1485-1493 (not 2010), 11 patients, National Taiwan University; marginal failures at the preauricular space/glenoid fossa, ear canal apex/glenoid fossa, and postauricular/parotid. FIXED year in both notes.
9. Takenaka, Head Neck 2015;37(7):1073-1080: 752 patients, pooled 5-year OS 57%; preoperative CRT 85.7%, definitive CRT 43.6% vs surgery with or without RT 53.5%. CONFIRMED; 8e cites it as ref 70 (Nakagawa) in error.
10. Morita 2016 numbers match 8e Table 45.5. WHO CSOM, VHL and Japanese T4 CRT figure not rechecked (left as builder's).
