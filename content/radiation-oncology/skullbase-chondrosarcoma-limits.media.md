# Media plan: skullbase-chondrosarcoma-limits (topic 2 of 3, chapter 42 Primary Base of Skull Tumors, Perez & Brady 8e)

Coverage map for the whole chapter: see skullbase-chordoma.media.md.

## Media per section

- `h-sbcs-path`: none placed. Wanted later: CC BY axial MRI of a petroclival chondrosarcoma beside a midline chordoma.
- `h-sbcs-tx`: none placed. Wanted later: a CC BY proton or carbon plan for skull base chondrosarcoma.
- `h-sbcs-oar`: none; the limits table and the worked example carry it. A DVH with brainstem surface and interior would help (draw later).
- `h-sbcs-tox`: none placed. Candidate seen: PMC13115542 (Diagnostics 2026, review of MRI changes after proton vs photon skull base RT); licence and image not checked within the picture cap.

## Verify

1. WHO 2020 bone: "atypical cartilaginous tumour" for appendicular sites only; skull base grade 1 stays chondrosarcoma grade 1.
2. Median age 51, 55% male (NCDB); Ollier/Maffucci about 1%; metastases under 2% at diagnosis (NCDB) and 0.5% later (systematic review).
3. Meta-analysis of 560 patients: surgery plus RT 91% 5-year freedom from progression; surgery alone 44% recurrence; benefit after GTR.
4. NCDB 718 patients: protons and dose of 60 Gy (RBE) or more associated with better OS.
5. PSI and CPO 251 patients, median 70 Gy (RBE), 7-year failure-free survival 93%; PSI 77 patients: 7.8% adverse effects, volume over 25 cm³, de-escalation proposal 64/68/70 Gy (RBE).
6. Heidelberg 101 patients: carbon median 60 Gy (RBE)/20 (5-year LC 90.5%) vs protons 70 Gy (RBE)/35 (100%).
7. Gamma Knife: Kawashima 51 patients (≥16 Gy 83% at 5 and 10 years; <15 Gy about 50%); NAGKC 46 patients (≥15 Gy 100% at 10 years vs 47%; ARE 7%). Sahgal IMRT 70 Gy/35, 88%.
8. PSI pattern of failure: GTV volume under 66 Gy (RBE) over 3 cm³: 86% vs 97% 5-year LC.
9. EPTN numbers (Lambrecht, Radiother Oncol 2018) as tabulated in Perez 8e Table 42.6: brainstem surface D0.03cc 60, interior 54; optic 55; brain V60 3 cm³; cochlea mean 45/32; pituitary 45/20; lens 10; retina 45; lacrimal 25; hippocampus D40% 7.3; skin 25. Check against the EPTN paper and its 2023 update (Eekers et al.), which may have changed some values.
10. Chordoma consensus column. **Reviewer CONFIRMED against the full text of Stacchiotti, Lancet Oncol 2015, Table 3 (standard fractionation)**: optic pathway D2 under 60; brainstem surface under 63 and **centre under 50** (was left out; now added); temporal lobe **dose to 2 mL (2 cm³) under 71** (the note had "D2%"; corrected); **cervical** cord surface 67 and centre 55 (lumbar or thoracic cord 63 and 54). For carbon hypofractionation the consensus gives separate limits (optic D2 under 40, brainstem Dmax under 40, temporal lobe DmaxV-1cc under 68.8), not taught here.
11. QUANTEC: partial brain 72 Gy about 5% necrosis; temporal lobe V60 over 5.5 cm³, V70 over 1.7 cm³ (single series); NPC OAR consensus (Lee 2019) temporal lobe D0.03cc 70 (72 acceptable).
12. Late effects: review of 818 (hypopituitarism 15%, hearing 7%, necrosis 4%, CN 2%, ORN 1%); 112 chordomas with protons (17%, 5%, 5%, under 3%).
13. RION: mean latency 31 months; PSI/CPO 289 patients 4.2% crude; Florida 148 patients 2% at 5 years, none under 60 Gy (RBE) max.
14. Florida brainstem 163 patients, median D0.03cc 63.5 Gy (RBE), grade 2+ 1.3% at 5 years.
15. Pentoxifylline 400 mg + vitamin E 400 IU twice daily; bevacizumab RCTs (Levin 2011; Xu 2018 in NPC); hyperbaric oxygen.
16. Cochlear mean 45 Gy -> about 19 dB high-frequency loss; mastoid mean over 30 Gy -> effusion.
17. Ivosidenib in IDH1-mutant chondrosarcoma (Tap, JCO 2020): mostly stable disease; investigational.
18. India block sources (reviewer: the ICMR soft tissue sarcoma document was dropped as not supporting the block; the unsupported "audiometry in most district hospitals" claim was replaced by advice to get a baseline audiogram): the ICMR soft tissue sarcoma document and TMC bone and soft tissue guideline are general; the CDSCO biosimilar list is cited for bevacizumab availability. Replace with a closer Indian source if one exists.

## Drafting notes (builder, 22 Dec 2026)

Worked EQD2 example and the two-phase EQD2 question use our own numbers (the book's example is different). Dose-limit table built in our own layout with an end-point column.

## Review (independent reviewer, 22 Dec 2026)

EPTN values in b-sbcs-limits match the chapter's Table 42.6 (Lambrecht 2018); the 2023 EPTN update could not be checked (search budget ran out). Worked EQD2 example (62 Gy in 37 to brainstem: 1.68 Gy per fraction, EQD2 about 57) and q-sbcs-eqd2 (42.75 + 19.25 = 62 Gy) recalculated: correct, and the numbers differ from the book's example. Card c-sbcs-bs now gives both EPTN and consensus brainstem limits. Rewritten in our own structure: b-sbcs-workup, b-sbcs-surg, b-sbcs-acute, b-sbcs-rion, b-sbcs-oto, b-sbcs-india.
