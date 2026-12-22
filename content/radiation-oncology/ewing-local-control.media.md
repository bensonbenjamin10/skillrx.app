# Media plan: ewing-local-control (topic 1 of 2, Perez & Brady 8e chapter 96, Ewing Sarcoma)

Chapter size: about 94k characters with references (about 16k tokens of text), so 2 topics. Topic 1 teaches the
disease, workup, risk, the local-therapy choice, doses, volumes and the pelvis, spine and chest wall. Topic 2
(ewing-metastatic-wli) teaches whole-lung RT, metastatic disease, relapse and late effects.

## Coverage map (chapter 96 headings -> where taught)

| Chapter heading | Where it is taught |
| --- | --- |
| Epidemiology | T1 b-ewl-epi |
| Pathology and cytogenetics (fusions, breakpoint not prognostic, WHO 2020 round cell sarcomas) | T1 b-ewl-path, b-ewl-path-image |
| Clinical presentation | T1 b-ewl-present |
| Diagnostic workup: local (radiograph, CT, MRI) | T1 b-ewl-workup |
| Diagnostic workup: systemic (LDH, PET-CT, marrow biopsy, CT chest, whole-body MRI, PET/MRI) | T1 b-ewl-workup. PET/MRI left out: investigational |
| Results of workup (sites, extraosseous, metastatic share and sites) | T1 b-ewl-sites |
| Prognostic features (Table 96.1) | T1 b-ewl-risk (own layout) |
| Results: localised disease, Table 96.2 trials and LC by modality | T1 b-ewl-choice-evid (AEWS1031 local-control analysis, newer than 8e), b-ewl-chemo. Table 96.2 trial-by-trial survival rows left out: historical; key trials named in text |
| Results after definitive RT (dose escalation, INTER-EWING-1, iEuroEwing, pelvis, protons) | T1 b-ewl-dose-evid, b-ewl-india-laskar, b-ewl-pelvis |
| Impact of postoperative RT (Jereb, Ozaki, Dunst, EE99 analysis, EE2012 rule, INTER-EWING-1 45 vs 54 Gy, COG 50.4 Gy, 30-44.8 Gy, interval after surgery, doxorubicin and LC) | T1 b-ewl-postop, b-ewl-ee99-postop. Left out: 30-44.8 Gy subclinical series (superseded by protocol doses); first IESS doxorubicin LC detail |
| Impact of systemic treatment (AEWS0031, EE2012, timing of RT, HDCT-BuMel R2Loc) | T1 b-ewl-chemo, b-ewl-hdct |
| Metastatic disease: lung only; other than lung; HDCT; Table 96.3 | T2 (see its media.md) |
| General management: biopsy | T1 b-ewl-workup (biopsy row) |
| General management: induction chemotherapy | T1 b-ewl-chemo |
| Primary tumour local treatment; North American vs European strategies; debulking; preoperative RT indications | T1 b-ewl-choice-evid, b-ewl-na-eu, b-ewl-debulk-trap, b-ewl-preop, b-ewl-alg |
| Consolidation chemotherapy (BuMel for poor-risk localised) | T1 b-ewl-hdct |
| Local therapy for metastases | T2 |
| RT techniques: primary tumour doses (Table 96.4), exclusive, adjuvant, preoperative RT | T1 b-ewl-dose (own table, COG vs Europe), b-ewl-preop, b-ewl-dose-evid |
| RT on metastatic sites (lung, bone, SBRT) | T2 |
| RT after HDCT with busulfan | T1 b-ewl-bumel; T2 b-ewm-wli-table (no WLI after BuMel) |
| Fractionation (hyperfractionation: Florida, CESS 86, SE-91) | T1 b-ewl-technique |
| Radiation volumes (POG 8346, GTV/CTV/PTV, ITV, MRI, corridor, growth plates, bladder) | T1 b-ewl-volumes, b-ewl-technique, b-ewl-boost-trap |
| Special sites: ribs (EICESS 92, French EE99 cohort, hemithorax doses) | T1 b-ewl-rib |
| Special sites: spine (45 Gy history, French cohort, 50.4/55.8 Gy, US series, BuMel and cord) | T1 b-ewl-spine |
| Treatment for relapses | T2 |
| Sequelae of treatment | T2 |
| Future considerations | T1 b-ewl-dose-evid (escalation trials), b-ewl-choice-evid (function choice). Left out: maintenance randomisation, HIBiSCus consortium (no practice change yet) |

## Sections and media

- `h-ewl-dx`: 1 picture placed (b-ewl-path-image: H&E, CD99 and FISH of classic Ewing sarcoma and three look-alikes).
- `h-ewl-risk`: none. Risk table carries it.
- `h-ewl-choice`: none. Algorithm and table carry it.
- `h-ewl-dose`: none placed. Wanted later: a CC BY axial CT with GTV1/CTV1 and GTV2/CTV2 contours of a pelvic Ewing sarcoma.
- `h-ewl-sites`: 1 picture placed (b-ewl-pelvis-image: EE2012 vs AEWS1031 pelvic decision flowchart with dose table).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| ewing-cd99-fish-lookalikes | https://pmc-oa-opendata.s3.amazonaws.com/PMC8071040.1/jcm-10-01685-g005.jpg | Classic Ewing sarcoma and its round cell look-alikes: H&E, CD99 and FISH (Figure 5) | Micrograph: J Clin Med 2021;10(8):1685, CC BY 4.0, via PMC | 70f1651ccdde642898da27d6ba660108a20ddd7a919396b5a8562379502bc581 |
| ewing-pelvic-local-therapy-flowchart | https://pmc-oa-opendata.s3.amazonaws.com/PMC8071040.1/jcm-10-01685-g006.jpg | Local therapy decisions for localised sacral and pelvic Ewing sarcoma, EE2012 and AEWS1031 (Figure 6) | Flowchart: J Clin Med 2021;10(8):1685, CC BY 4.0, via PMC | 8c265fdd2617644f7fa8bae79d8d3f2bb0315483a4eefa9f69ecfc2c3e8abcca |

Licence checked on the S3 json (license_code "CC BY"), 22 Dec 2026. Sizes 716 x 431 and 717 x 1074.

## Verify

1. AEWS1031 local control (Ahmed SK et al., IJROBP, online 22 Nov 2025; via OncLive 24 Feb 2026): 588 patients; 5-year local failure 6% overall, surgery 5%, RT 8.4%, both 5.6%, P = .47. Newer than the 8e text (which quotes the 6% figure only).
2. Euro-EWING 2012 (Brennan, Lancet 2022): 3-year EFS 67% vs 61%, OS 82% vs 74% (ASCO Post Nov 2022). The 8e table gives 61/67 EFS only.
3. AEWS0031 (Womer JCO 2012): 5-year EFS 73% vs 65% (chapter).
4. R2Loc (Whelan JCO 2018): 3-year EFS 67% vs 53%, P = .023 (chapter). The chapter's later "10% difference ... 60% and 64%" sentence is unclear; not used.
5. AEWS1031 main result (Leavey JCO 2021): VTC added no EFS benefit. Exact EFS not stated in the note.
6. EE2012 RT rules taken from the Danish Sarcoma Group guideline that reproduces the EE2012 RT appendix (sundhed.dk, v2.0, 2023): definitive 54 Gy (boost to 59.4 for 8 cm or more or under 50% regression), postop 45/54 Gy, preop 50.4 Gy (45 if concern), spine 50.4 Gy, WLI 15/18 Gy by age 14, BuMel interval 10 weeks, cord 30 Gy, GI/bladder 45 Gy, cauda/sacrum 36 Gy, single lung V20 under 30% / V30 under 20%, CTV GTV + 1.5 to 2 cm (the chapter says 1 cm isotropic, 1.5 cm proximal-distal in limbs; note follows the chapter, with EE2012 1.5 cm along the limb axis).
7. AEWS1031 preop 36 Gy with postop boost (R1 to 50.4, R2 to 55.8): from the CC BY figure (PMC8071040 Fig 6); confirm against the AEWS1031 RT guidelines.
8. Laskar S et al., IJROBP 2022;113(5):996-1002: 95 patients, 55.8 vs 70.2 Gy, 5-year LC 49.4% vs 76.4% (P = .02), DFS 31.8 vs 46.7%, OS 45.4 vs 58.8% (P = .08). Newer than 8e chapter text (book cites dose escalation studies generally).
9. Foulon S et al., Eur J Cancer 2016 (EE99 postop RT): citation details (journal, year) from memory; chapter reports P = .02 and 8-year local relapse 12%.
10. Lung nodule definition (multiple of 5 mm or more, or one of 1 cm or more): protocol teaching from memory; confirm in EE2012/INTER-EWING-1 protocol.
11. Marrow biopsy omission when PET negative: chapter (recent studies); NCCN wording not checked.
12. Spinal series: French 75 patients, 5-year LC 78% (chapter); US 59 patients, 5-year local failure 3.6% (chapter).
13. Rib: EICESS 92 7-year EFS 63% vs 46%; French EE99 rib cohort OS 27% vs 68% with effusion (chapter). Hemithorax doses: chapter gives 12-15 Gy young / 15-18 Gy older; note uses the EE2012 age rule (15 under 14, 18 from 14).
14. Uniform vertebral body dose in young children: standard paediatric teaching (COG), not from the chapter.
15. Holding doxorubicin and dactinomycin during RT: protocol practice (AEWS1221 amendment mentions avoiding doxorubicin shortly after RT).
16. DuBois SG et al. Cancer 2015 (COG local control strategies) used as a reference in q-ewl-aews1031: citation from memory.
17. Originality: workup, risk, postoperative-rule and dose tables are our own layouts (COG vs Europe columns), not the book's Tables 96.1 or 96.4. No chapter sentence reused.

## Reviewer checks (22 Dec 2026, independent reviewer; chapter 96 read once from Drive)

- Coverage map checked against the chapter headings: complete. Added: preoperative RT for a poor early response (under half shrinkage), AEWS1031 preop rules (surgery within 2 weeks, not for planned R2), COG hemithorax dose.
- Verify 1 (Ahmed 2025) CONFIRMED: Ahmed SK, Binitie O, Krailo M et al., IJROBP online 22 Nov 2025 (doi 10.1016/j.ijrobp.2025.11.010); 588 patients; 5-year local failure 6% overall, 5% / 8.4% / 5.6%, P = .47 (OncLive 24 Feb 2026).
- Verify 2 (Euro-EWING 2012) CONFIRMED: Brennan, Lancet 2022;400:1513-21 (PubMed 36522207): 640 patients, 3-year EFS 61% VIDE vs 67% VDC/IE, HR 0.71. OS 74% vs 82% is from the full paper / ASCO Post (not in the abstract).
- Verify 7 (AEWS1031 preop) CONFIRMED from the AEWS1031 protocol (clinicaltrials.gov NCT01231906, section 17.7.2.1): preop 36 Gy at 1.8 Gy; postop boost 14.4 Gy for microscopic and 19.8 Gy for gross residual; surgery within 2 weeks of RT; not when R2 is a likely outcome. Note and card updated.
- Verify 8 (Laskar) CONFIRMED (PubMed 35568246): 95 patients (47/48), 63% pelvic, median 9.7 cm, 5-year LC 49.4% vs 76.4% (P = .02), DFS 31.8% vs 46.7% (P = .22), OS 45.4% vs 58.8% (P = .08), MSTS 29 both arms.
- Verify 9 (Foulon) CONFIRMED and CORRECTED (PubMed 27176931; Eur J Cancer 2016;61:128-36): the analysis included only good responders (<10% viable) in EE99-R1, 599 patients, 24% PORT (median 45 Gy), sHR 0.43, P = .02, 8-year LR 11.9%. The note had said "even in good responders" and "any viable tumour"; rewritten. The abstract's subgroup wording ("larger than 200 ml ... and 100% necrosis") conflicts with the chapter ("less than 100% necrosis"), so the note names only the 200 mL subgroup.
- Verify 10 (lung nodule definition) CORRECTED: EE2012 protocol v5.0 section 8.2.8: one nodule >1 cm or more than one >0.5 cm = metastases; solitary 0.5-1 cm or multiple 0.3-0.5 cm doubtful (biopsy). COG AEWS1031 and AEWS1221 (protocol text): solitary >=0.5 cm or multiple >=0.3 cm unless biopsy negative. The note now gives both; q-ewl-lungct and c-ewl-lungct updated.
- Hemithorax: AEWS1221 protocol section 17.7.2.3: 15 Gy (12 Gy under 6) at 1.5 Gy with heterogeneity correction. Added to b-ewl-rib and c-ewl-rib.
- q-ewl-spine stem changed: BuMel eligibility for an unresected tumour is by volume (200 mL or more), not by necrosis on a biopsy.
- Originality: no chapter sentence reused; b-ewl-volumes POG 8346 sentence reworded further.
