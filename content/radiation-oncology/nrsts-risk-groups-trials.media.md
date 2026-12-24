# Media plan: nrsts-risk-groups-trials (topic 1 of 2, chapter 94 Nonrhabdomyosarcoma Soft Tissue Sarcoma in Children, Perez & Brady 8e)

Chapter size: about 18k tokens of text (23 PDF pages, a third of it references), so 2 topics. Topic 2: nrsts-rt-desmoid-late.

## Coverage map (whole chapter, every 8e sub-heading)

| 8e sub-heading | Where it is taught |
| --- | --- |
| Epidemiology (incidence, age mix, predisposition syndromes) | T1 `h-nr1-who`: b-nr1-epi, b-nr1-syndromes |
| Pathology: WHO 2020/2022 classes, Table 94.1 | T1 b-nr1-hist (our own selection of the types a radiation oncologist meets, with fusions and consequences); full WHO list left out: pathology reference, not resident RT content |
| Adipocytic | T1 b-nr1-syndromes (well-differentiated liposarcoma with Li-Fraumeni), b-nr1-pog (myxoid low grade by name). Myxoid liposarcoma RT: cross-ref stsrt-preop-postop-dose |
| Fibroblastic and myofibroblastic (desmoid, lipofibromatosis, DFSP, IMT, infantile fibrosarcoma, LGFMS) | T1 b-nr1-hist; T2 `h-nr2-special` (desmoid, infantile fibrosarcoma, DFSP, IMT drugs). Lipofibromatosis and giant cell fibroblastoma left out: no RT role |
| Fibrohistiocytic (plexiform fibrohistiocytic tumour) | Left out: local recurrence only, surgical disease |
| Vascular (KHE, Kasabach-Merritt, retiform, Dabska, composite, Kaposi, PHE, EHE, angiosarcoma) | T1 b-nr1-hist (angiosarcoma nodes), T2 b-nr2-targets (KHE sirolimus). Rest left out: dermatological or medical management |
| Perivascular (glomus, myopericytoma) | Left out: benign, surgical |
| Smooth muscle (EBV smooth muscle tumour, leiomyosarcoma) | T1 b-nr1-syndromes (immune deficiency, RB1) |
| Peripheral nerve sheath (MPNST and NF1, others) | T1 b-nr1-hist, b-nr1-syndromes, b-nr1-0332-lc, b-nr1-epssg |
| Tumours of uncertain differentiation (synovial, clear cell, epithelioid, ASPS, DSRCT, rhabdoid, PEComa, undifferentiated) | T1 b-nr1-hist, b-nr1-syndromes; T2 b-nr2-dsrct, b-nr2-targets |
| Clinical presentation (mass, 15% metastatic, nodal subtypes) | T1 b-nr1-present |
| Diagnostic workup (US, CT/MRI, biopsy, CT chest, PET) | T1 b-nr1-workup |
| Staging: POG and FNCLCC grading (Tables 94.2, 94.3), gene signatures | T1 b-nr1-pog, b-nr1-fnclcc, b-nr1-trap-grade, b-nr1-prog |
| Prognostic factors and COG risk tiers | T1 b-nr1-prog, `h-nr1-risk` |
| General treatment paradigms (Table 94.4) and low, intermediate, high risk | T1 b-nr1-0332-groups, b-nr1-0332-alg |
| General management: surgery (margins 5 mm vs 1 mm, re-excision, nodes) | T1 `h-nr1-surgery` |
| Chemotherapy (ifosfamide-doxorubicin, ARST1321 pazopanib) | T1 b-nr1-chemo, b-nr1-0332, b-nr1-1321 |
| Radiation therapy: indications, preop vs postop | T2 `h-nr2-indic` |
| Radiation dose and volumes (Tables 94.5, 94.6) | T2 `h-nr2-dose`, b-nr2-oar |
| Radiation technique (3D, IMRT, protons) | T2 b-nr2-tech |
| Site-specific: extremity, head and neck, chest, abdomen | T2 b-nr2-sites, b-nr2-dsrct |
| Boost for postoperative margin status | T2 b-nr2-boost |
| RT for metastases (SBRT, whole lung in synovial sarcoma) | T2 b-nr2-mets |
| Long-term toxicity | T2 `h-nr2-late` |
| Summary of trials: ARST0332, EpSSG NRSTS 2005 (Table 94.7), BERNIE, ARST1321 | T1 `h-nr1-risk`, `h-nr1-europe` |
| Future directions (INSTRuCT, MYKIDS, HEROES-AYA, COG blueprint) | T1 b-nr1-bernie (INSTRuCT, future COG trials); named European projects left out: research programmes, no practice content |
| Figures 94.1 to 94.4 | Not reproduced. Contouring principles taught in T2 b-nr2-vol and b-nr2-postvol |

## Media per level-1 section

0 pictures placed. Europe PMC search timed out (22 Dec 2026); none essential.

- `h-nr1-who`: none. Histology table carries it. Wanted later: CC BY MRI of infantile fibrosarcoma or synovial sarcoma.
- `h-nr1-grade`: none. Grading table.
- `h-nr1-risk`: none. Risk table and algorithm (our own; the ARST0332 schema figure is not reproduced).
- `h-nr1-surgery`: none.
- `h-nr1-europe`: none. Comparison table.

## Verify

1. ARST0332 numbers: enrolled 2007 to 2012, 529 eligible and evaluable of 588 enrolled (38 ineligible, 21 treated on the wrong arm; Spunt 2020, PMC6946838, confirmed 22 Dec); 5-year EFS 88.9 / 65.0 / 21.2% and OS 96.2 / 79.2 / 35.5% by risk group (8e gives 89-91%, 65.0%, 79.2%, 21%, 36%).
2. ARST0332 low-risk definition includes high grade 5 cm or less with R1 (RT 55.8 Gy). The 8e prose says "high grade 5 cm or less with R0" in one place and lists R1 with adjuvant RT in Table 94.4; we follow Spunt 2020 (R0 or R1).
3. ARST0332 negative margin defined as 5 mm or more (8e); INSTRuCT more than 1 mm.
4. FNCLCC: 8e Table 94.3 scores necrosis 1 to 3 and gives grade 3 as 6 to 9; the published system (Trojani 1984, Guillou 1997) scores necrosis 0 to 2, totals 2 to 8. We use the published system, matching stsrt-staging-surgery-margins. Book misprint recorded.
5. POG grade 3 cut-offs: over 15% necrosis or over 5 mitoses per 10 HPF (Parham 1995).
6. Nodal rates epithelioid 18%, angiosarcoma 17%, clear cell 14% (8e, ref 51). ARST0332 nodal 4%, isolated nodal OS 86%.
7. ARST0332 local recurrence synovial 2.7%, MPNST 27.9%; 94% R0/R1 after neoadjuvant therapy; significant wound complications 11% (15 of 135 delayed-surgery patients; Spunt 2020, confirmed), the 8e says under 15%.
8. EpSSG NRSTS 2005 results: 91/98, 76/88, 66/76, 56/70 (EFS/OS) by group; MPNST OS 58%, EFS 43%. Doses 50.4 / 54 / 50.4 to 59.4 Gy.
9. Pooled low-risk synovial sarcoma: Ferrari A et al. Eur J Cancer 2017;78:1-6 (PMC5567853), 60 patients (36 ARST0332, 24 EpSSG), R0 and 5 cm or less, surgery alone: 3-year EFS 90%, OS 100%, all 8 events local. Confirmed 22 Dec (reviewer).
10. ARST1321 (Weiss, Lancet Oncol 2020;21(8):1110-1122, PMC7745646): near-complete response 58.3% (14/24) vs 22.2% (4/18) in the chemotherapy cohort, confirmed. **Book error fixed (reviewer, 22 Dec):** the 8e (from the 2022 ASCO abstract) gives "3-year EFS 76 vs 65%, p = 0.19"; the final report (Weiss, J Clin Oncol 2023, doi 10.1200/JCO.23.00045) gives 3-year EFS 52.5 vs 50.6% (p = 0.87) and 3-year OS 75.7 vs 65.4% (p = 0.19), so 76 vs 65 is OS. Note now says so. Wound complications higher with pazopanib (8e gives 50 vs 22%; cohort not clear, number left out).
15. **ARST1321 boost rules (reviewer, 22 Dec, Lancet Oncol 2020 methods and the protocol schema on ClinicalTrials.gov NCT02180867):** 45 Gy in 25 preoperatively; no boost after R0; R1 boost 16.2 Gy "highly recommended but optional"; R2 boost 21.6 Gy or re-resection required. The 8e says ARST1321 boosted only gross disease, with 19.8 Gy: contradicted by the primary source; notes corrected (b-nr1-1321, and in topic 2 b-nr2-dose, b-nr2-boost, q-nr2-dose, q-nr2-boost, summary). Non-chemotherapy cohort RT dose not verified, so the note no longer gives a number for it.
11. BERNIE: no EFS gain (8e gives 2-year EFS 41% in both arms; number left out).
12. NF1 lifetime MPNST risk about 10% (8e "around 10%"; literature 8 to 13%).
13. FNCLCC not recommended for MPNST, angiosarcoma, ASPS, clear cell and epithelioid sarcoma (WHO/CAP guidance; from knowledge).
14. Desmoplastic small round cell tumour fusion EWSR1::WT1, t(11;22)(p13;q12).
