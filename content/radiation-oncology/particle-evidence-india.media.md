# Media plan: particle-evidence-india (topic 3 of 3, Perez & Brady 8e chapter 20, Particle Therapy: Protons, Heavy Ions, and Neutrons)

Coverage map: see particle-physics-rbe.media.md (one map for the chapter).

## Media per section

0 pictures placed.
- `h-pe-select`: none; the ASTRO table and algorithm carry it.
- `h-pe-hncns`: none placed. Wanted later: a CC BY IMPT vs IMRT oropharynx dose comparison, or proton vs photon craniospinal dose wash (the existing hodgkin-paeds-photon-proton-dosebath picture could be reused in the lymphoma paragraph if its title and credit are copied exactly).
- `h-pe-body`: none; the trials table carries it.
- `h-pe-access`: none; text and India block.

## Verify

1. Oropharynx phase III (Frank SJ et al., Lancet): 440 patients (221 IMPT, 219 IMRT), 70 Gy/33; 3-year PFS 82.5% vs 83.0% (HR 0.88, non-inferior, margin 9 points); 5-year OS 90.9% vs 81.0% (HR 0.58, P = .045); G-tube dependence 26.8% vs 40.2%; dysphagia, xerostomia, lymphopenia lower (ASCO Post, January 2026). Publication year written as 2025 (PII S0140-6736(25)01962-2); confirm print year.
2. PARTIQoL (ASTRO 2024 LBA01): 450 men, 29 centres, EPIC bowel at 2 years no difference; 5-year PFS 93.4% vs 93.7% (ASCO Post, April 2025).
3. NRG BN001 proton cohort (ASTRO 2025): 193 patients; median OS 22.8 vs 22 months; HR 0.81 (70% CI), P = .11; photon escalation cohort no OS benefit.
4. RTOG 1308: 330 patients, accrual met 26 Sept 2023; co-primary OS and cardiac toxicity/lymphocyte reduction; readout expected December 2026 (NRG page).
5. Liao 2018 (JCO): passive scatter vs IMRT, no difference in pneumonitis or local failure at 12 months; design caveats (chapter).
6. Lin 2020 (JCO): total toxicity burden about 2.3x with IMRT, postoperative complications lower, PFS similar; stopped early (chapter: met criteria for early closure).
7. Yang 2022 (JCO) leptomeningeal: CNS PFS ~7.5 vs 2.3 months, OS ~9.9 vs 6.0 months (from memory; confirm).
8. Yock 2016 (Lancet Oncol): 59 children, 5-year grade 3-4 ototoxicity ~16%, no late cardiac/pulmonary/GI toxicity (from memory; confirm).
9. MD Anderson GBM phase II (Brown, Neuro Oncol 2021): no difference in cognitive failure; less fatigue; lymphopenia less (Mohan 2021). Confirm both.
10. Patel 2014 (Lancet Oncol) sinonasal meta-analysis direction (particles better OS and DFS than photons; vs IMRT DFS and LC better); numbers left out.
11. Holtzman 112 skull base chordoma, 5-year LC 74% (chapter); Dagan 143 sinonasal, LC 80%, grade 3 vision loss 6% (chapter).
12. ASTRO Model Policy 2022 Group 1 list as written (classic list); check whether the 2022 update added or moved any site (for example oesophagus, hypopharynx, thymic tumours).
13. Dutch LIPP thresholds: head and neck ΔNTCP ≥10% grade 2, ≥5% grade 3 (summed variants exist); confirm current version.
14. RADCOMP about 1,300 patients, endpoint major cardiovascular events; DBCG Proton trial (Denmark) ongoing.
15. COMPPARE cohort (chapter: 2,524 men in prospective cohorts) still reporting.
16. Cost figures (chapter): up to 10x build cost, 1-3x operating, carbon 4x protons; 130 facilities end 2023 (116 proton, 14 carbon); US 1-2% of RT courses.
17. India: Apollo first patient 2 Jan 2019, IBA Proteus Plus multi-room (ITN Online); ACTREC first two patients 15 Aug 2023, three IBA gantries, 60% free, private Rs 20-30 lakh (ACTREC news); ~1,000 patients in under three years (Free Press Journal headline, 2025).
18. ILROG lymphoma proton guidance (Dabaja, Blood 2018): best candidates young women with lower mediastinal disease.

## Reviewer check (22 Dec 2026)

- Verify 12 (ASTRO model policy): MAJOR fix. The note gave the 2017 "classic" Group 1 list and put oesophagus in Group 2. The 2022 ASTRO PBT model policy (astro.org PDF) Group 1 adds adolescents and young adults 22-39, wider genetic syndromes, medically inoperable cancers, primary bone tumours, craniospinal irradiation, nasopharynx and nasal cavity, oesophageal cancer, mediastinal tumours (thymic, mediastinal lymphoma, thoracic sarcoma), mesothelioma, intrahepatic biliary cancer, unresectable pelvic tumours with extensive nodes, single or transplanted pelvic kidney; it excludes IDH-wild-type glioblastoma from the CNS item. Breast, lung, prostate, pancreas, rectum, bladder, cervix stay Group 2. Fixed in b-pe-astro-table, b-pe-select-alg, b-pe-oeso, b-pe-lymphoma, b-pe-adultcns, p-pe2, c-pe-g1.
- Verify 13 (Dutch thresholds): confirmed in the national protocol (Langendijk, Int J Part Ther 2021;8(1):354-365, PMC8270079): ΔNTCP ≥10% grade ≥2, ≥5% grade ≥3, ≥2% grade ≥4; summed over two models 15%, 7.5%, 3%. Added to b-pe-dutch and c-pe-dutch.
- Verify 1 (Frank, Lancet): confirmed 440 (221/219), 3-year PFS 82.5% vs 83.0% (HR 0.88), 5-year OS 90.9% vs 81.0% (HR 0.58, 95% CI 0.34-0.99), G-tube 26.8% vs 40.2%, stage III-IV, 70 Gy/33 (ASCO Post, 20 Jan 2026).
- Verify 7 (Yang, JCO 2022;40(33):3858-3867): confirmed 42 proton CSI vs 21 photon IFRT; CNS PFS 7.5 vs 2.3 months; OS 9.9 vs 6.0 months; no difference in grade 3-4 adverse events (PubMed 35802849).
- Verify 8 (Yock, Lancet Oncol 2016): confirmed 59 patients; 5-year grade 3-4 ototoxicity 16% (45 evaluable); no late cardiac, pulmonary or GI toxicity (PubMed 26830377).
- Verify 11 (Holtzman 112, LC 74%; Dagan 143, LC 80%): match the chapter.
- One phrase in b-pe-cost reworded (matched the chapter's wording).
- Not re-checked: PARTIQoL, BN001, RTOG 1308 dates, India facts (builder's sources stand).
