# Media plan: bladadj-postop-rt (topic 1 of 1, chapter 70 Adjuvant and Neoadjuvant Radiation Therapy for Locally Advanced Bladder Cancer, Perez & Brady 8e)

## Coverage map (chapter 70 sub-headings -> where taught)

| Chapter sub-heading | Where in this note |
| --- | --- |
| Opening (survival 10-40%, a third fail in the pelvis, chemo-unfit patients) | `h-ba-risk` b-ba-intro |
| Early clinical studies of postoperative RT (2D era, Zaghloul 1992) | `h-ba-evidence` b-ba-early |
| Incidence of locoregional failures (SWOG 8710, BA06, Penn, PROMETRICS, Korea, TMC) | `h-ba-risk` b-ba-intro, b-ba-lrf-tbl (BA06 named without its percentage: the 46-58% figure is hard to place; see Verify) |
| Rationale for adjuvant RT (chemo does not control pelvis, salvage fails, 60 Gy vs bowel, morbidity, IMRT/protons) | `h-ba-risk` b-ba-intro, b-ba-salvage; `h-ba-plan` b-ba-tech |
| Studies utilizing adjuvant RT (NCDB 2019; Cairo phase III, phase II, RT vs chemo, SCC subgroup) | `h-ba-evidence` b-ba-trials-tbl, b-ba-trials-read |
| Identifying patients most likely to benefit (Penn/SWOG, validations, Carmona, Reddy, Murthy) | `h-ba-risk` b-ba-risk-intro, b-ba-risk-tbl, b-ba-other-models, b-ba-nodes-trap |
| Pattern of recurrence in the pelvis (Baumann 2013 site rates, Reddy, Murthy bed 29%) | `h-ba-targets` b-ba-pof, b-ba-pof-tbl, b-ba-pof-more |
| Adjuvant radiation planning and delivery (dosimetric comparison, consensus CTV/OAR, Table 70.1 bed borders, Chicago validation, Table 70.2 tips, IBIS update, dose, IMRT toxicity series) | `h-ba-targets` b-ba-atlas, b-ba-bed-tbl, b-ba-ibis, b-ba-bed-pearl; `h-ba-plan` b-ba-alg, b-ba-sim, b-ba-contour, b-ba-dose-tbl, b-ba-twice, b-ba-tech; `h-ba-tox` b-ba-tox-tbl, b-ba-neob |
| Latest studies (Ghent 2022, Table 70.3, Cairo 2024, NRG GU001, BART, GETUG-AFU 30) | `h-ba-evidence` b-ba-trials-tbl, b-ba-gu001, b-ba-india-bart; `h-ba-tox` b-ba-tox-tbl |
| Preoperative radiation therapy (six trials, Awwad, meta-analysis, rationale, RACE IT) | `h-ba-evidence` b-ba-preop |
| Adjuvant immunotherapy (CheckMate 274, IMvigor010 and ctDNA, sequencing with RT, S1806, AMBASSADOR, ASTRO project) | `h-ba-evidence` b-ba-io; `h-ba-tox` b-ba-io-rt |
| Conclusions and ongoing studies (who to offer, Table 70.4 trial designs, IBIS meta-analysis) | `h-ba-plan` b-ba-alg; `h-ba-evidence` b-ba-gu001, b-ba-india-bart; summary |
| Left out | Bladder-Aid (Milan) and Emory single-arm designs kept only as dose rows; El-Monim 2D trial (Table 70.4) left out as superseded 2D technique; reference list. |

Cross-referred (not repeated): "Muscle-invasive bladder cancer: trimodality bladder preservation, the evidence and choosing patients" (perioperative systemic therapy, NIAGARA, CheckMate 274 eligibility) and "Bladder chemoradiation: sensitisers, BCON, 55 Gy versus 64 Gy, target volumes and adaptive radiation". The SCC block in "Bladder radiation: toxicity, follow-up, salvage, palliation and uncommon histologies" already points to chapter 70.

## Media per section

- `h-ba-risk`: none. Tables carry it.
- `h-ba-evidence`: none. Trial table carries it.
- `h-ba-targets`: none placed. Wanted: a CC BY axial CT atlas of the nodal and cystectomy bed CTV (the 2016 consensus paper is IJROBP, not CC BY).
- `h-ba-plan`: 1 picture, b-ba-plan-image (VMAT vs proton plan with DVH, postoperative bladder, Emory phase II secondary analysis).
- `h-ba-tox`: none. Nothing to see.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| bladder-postop-vmat-proton-plan | https://pmc-oa-opendata.s3.amazonaws.com/PMC8768898.1/i2331-5180-8-3-1-f02.jpg | VMAT and proton plans with DVH for postoperative bladder radiation (Figure 2) | Plan: Int J Part Ther 2021;8(3):1-10, CC BY 3.0, via PMC | dafdffe54fc560806edfc401a8099cd31bcfc0b0b5947eade756db485da7d849 |

800 x 1170 px; licence_code "CC BY" in the PMC OA json, article states CC BY 3.0; no faces or brand names.

## Drafting notes (builder, 21 Dec 2026)

- Source: licensed Perez 8e chapter 70 (PDF pages 4539-4561), read once from Drive; not saved. Own words, own tables; the bed-border table restates Table 70.1 facts in our own wording and layout.
- Newer than the 8e: AMBASSADOR (NEJM 2025) and IMvigor011 (2025) named in b-ba-io; IBIS guidance flagged as superseding the NRG bed rule.

## Verify

1. Zaghloul 1992: 236 patients, pT3a-T4a; 37.5 Gy/1.25 Gy TID over 12 days vs 50 Gy/25; 5-year DFS 25/44/49%, pelvic control 50/93/87%; about 80% SCC.
2. Cairo phase II (JAMA Surg 2018): 120 patients; RT 45 Gy/30 BID (1.5 Gy) after cycle 2 of gem-cis; LRC 96 vs 69%; DFS 68 vs 56% (P .07); OS 71 vs 60% (P .11); late G3+ GI 6.7 vs 2.2%.
3. Cairo RT vs chemo (ASCO 2019): 123 patients, 2-year DFS 54 vs 47%; LRC 92 vs 69% and OS 61 vs 60% from book Table 70.3 (only "OS similar" used).
4. SCC subgroup: 77 patients, OS 71 vs 43% (abstract, IJROBP 2019 suppl).
5. Cairo 2024 (IJROBP 120:658-666): 122 patients, 3-year LRRFS 81 vs 71% (P .0457); DFS 59 vs 50%, OS 47 vs 44% NS.
6. Ghent (Fonteyne, Eur Urol Focus 2022): 72 patients, 50 Gy/25; 2-year local relapse-free 83%; acute G3+ GI 7%; SIB to 64 Gy for positive nodes as read from Table 70.4 (garbled layout; check protocol NCT02397434).
7. NCDB (Fischer-Valuck 2019): OS HR 0.87 as read from Table 70.3; check the paper's HR.
8. NRG GU001: chapter Table 70.4 calls it phase III, n = 185; I believe it was a randomised phase II. Note avoids the phase label. Check ClinicalTrials.gov NCT02316548.
9. BART: 153 patients; IMRT 50.4/28, SIB 54-56 Gy to bed if R+; acute G3 1.6% RT vs 4.2% observation (chapter wording; looks inverted but kept as reported), late G3-4 8.4% RT vs 10.5% obs; about 90% periop chemo. Efficacy results: not published as of the 8e; check whether reported since (ASTRO 2025/2026).
10. GETUG-AFU 30 (Bladder-ART, NCT03333356): status after the 8e.
11. Penn/SWOG groups 8/20/41% (SWOG) and 8/19/41% (Penn); PROMETRICS 565 patients; Korea 398.
12. Murthy 2021: 7/22/35%; bed 9 of 31 failures despite negative margins.
13. Baumann 2013 site rates (pT3 R0: CI 9.7, obturator 8.8, int/ext iliac 7.0, bed 2, presacral 0.7; R+: int/ext iliac 18.5, obturator 16.5, CI 9, bed 13.1, presacral 5.5); 76% and 91% coverage.
14. IBIS: bed for all pT3-4/pN+ except margin-negative neobladder; nodes per NRG prostate nodal atlas to aortic bifurcation, 7 mm not cropped off bowel. Primary IBIS publication not seen; wording from the 8e.
15. MRC/EORTC BA06 pelvic recurrence 46-58% (chapter) not used; check against Griffiths JCO 2011.
16. IMvigor011 (ctDNA-guided adjuvant atezolizumab, 2025) positive for DFS and OS in ctDNA-positive patients; AMBASSADOR DFS benefit (NEJM 2025). From knowledge, newer than the 8e.
17. NCCN: adjuvant RT 45-50.4 Gy "may be considered" for pT3-4 or pN+; category not stated in the note.
18. CTCAE v5 grade 3 diarrhoea and small bowel obstruction definitions.
19. Follow-up schedule (CT every 3-6 months for 2 years; B12 with ileal diversion) from NCCN survivorship, general.
20. Emory proton comparison numbers (mean PBM 26.5 to 16.1 Gy; small bowel 21.7 to 12.8 Gy) from the PMC8768898 abstract; the figure's single patient shows 21.13/13.57 and 25.98/18.43.
21. EQD2 of 45 Gy/1.5 Gy at alpha/beta 10 = 43.1 Gy (calculated).
