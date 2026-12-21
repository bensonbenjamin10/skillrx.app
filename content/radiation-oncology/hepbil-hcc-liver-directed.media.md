# Media plan: hepbil-hcc-liver-directed (topic 1 of 3, chapter 66 Cancer of the Liver and Hepatobiliary Tract, Perez & Brady 8e)

One line per level-1 section. 1 picture placed (by the reviewer, 22 Dec 2026). The chapter's coverage map is below.

- `h-h1-liver`: none. Wanted later: our own drawn Couinaud segment diagram with the hepatic veins, marking the OARs next to each segment.
- `h-h1-bclc`: none. The BCLC table carries it.
- `h-h1-tace`: none. Wanted later: a CC BY planning CT showing retained lipiodol used as a matching surrogate.
- `h-h1-sirt`: none. Wanted later: a CC BY Tc-99m MAA SPECT-CT or post-treatment Y-90 PET/bremsstrahlung image.
- `h-h1-pvtt`: b-h1-pvtt-img (after b-h1-pvtt-rt): Indian (ILBS New Delhi) PVTT case, PET-CT, RT plan with GTV/PTV and response at 3 months and 1 year.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| hcc-pvtt-rt-plan-response | https://pmc-oa-opendata.s3.amazonaws.com/PMC11909637.1/tzaf002f1.jpg | Portal vein tumour thrombus in HCC: PET-CT, radiotherapy plan and response (Figure 1) | Scan: BJR Open 2025;7(1):tzaf002, CC BY 4.0, via PMC | b39b271e7799d1c2c913f9399126c3b35357c01e58983d762e98cb6923990ddc |

Licence checked from PMC11909637.1.json: license_code "CC BY". 700 x 817 px. Looked at: six axial PET-CT and CT panels with contours and isodose line; no faces, no vendor name. Sha256 not used by any other note.

## Coverage map (chapter 66 sub-headings -> topic and section)

Chapter read once from Drive (licensed 8e text, PDF pages 4305-4358), not saved. T1 = hepbil-hcc-liver-directed, T2 = hepbil-hcc-sbrt-protons, T3 = hepbil-biliary-gallbladder.

| Chapter sub-heading | Where it is taught |
|---|---|
| Introduction (WHO 2019 classification of liver and biliary tumours) | T1 `h-h1-liver` b-h1-intro (HCC share); T3 b-h3-sites. WHO benign-tumour list left out: not radiation practice |
| Primary liver cancer: topographic anatomy (Couinaud) | T1 b-h1-couinaud |
| Epidemiology; clinical presentation and management overview | T1 b-h1-intro; detail cross-referred to medicine note "Hepatocellular carcinoma: risk, surveillance and diagnosis" |
| HCC risk factors (HBV, HCV, cirrhosis, alcohol, aflatoxin, hereditary, NAFLD/MASLD, Budd-Chiari, gene table 66.1) | Cross-referred to the medicine note (risk factors); HBV relevance to RT in T1 b-h1-india and T2 b-h2-cp-decline. Gene table left out: no RT decision depends on it |
| Prevention and surveillance (tables 66.2-66.3) | Left out: covered by the medicine note "Hepatocellular carcinoma: risk, surveillance and diagnosis" |
| History-taking and diagnosis (non-invasive criteria, LI-RADS, biopsy and seeding, WHO subtypes table 66.4) | Cross-referred to the medicine note; LI-RADS treatment response after SBRT in T2 b-h2-response |
| Staging (BCLC table 66.5, AJCC, Okuda, CLIP) | T1 `h-h1-bclc` (b-h1-bclc-intro, own table using BCLC 2022) |
| General management; surgical resection (Child-Pugh table 66.6, ICG, portal hypertension, ALBI) | T1 b-h1-cp (own table), b-h1-cp-class, b-h1-albi, b-h1-surgery |
| Liver transplantation (Milan, downstaging, bridging) | T1 b-h1-surgery, q-h1-milan |
| Percutaneous ablation (PEI, RFA) | T1 b-h1-ablation |
| Intra-arterial therapies (TACE, DEB-TACE, TARE) | T1 `h-h1-tace`, `h-h1-sirt` (SARAH, SIRveNIB, SORAMIC, DOSISPHERE-01, LEGACY, TRACE added) |
| Conventional radiotherapy and its indications | T1 b-h1-bclc-table ("where radiation fits"); T2 b-h2-history |
| Radiation tolerance of the liver (classic and non-classic RILD, RTOG 84-05, QUANTEC) | T2 `h-h2-rild` |
| Radiation doses (table 66.7: Stillwagon, Order, Seong, Dawson); HBV reactivation | T2 b-h2-history (Dawson over 70 Gy); older RTOG I-131 antiferritin series left out as historical; HBV in T2 b-h2-cp-decline |
| Treatment volumes (Lawrence NTCP model, QUANTEC mean dose, Liang Child A 23 Gy, ICG-based guideline table 66.8) | T2 b-h2-quantec; ICG approach in T1 b-h1-albi (described, table not reproduced) |
| SBRT (prospective studies table 66.9, meta-analysis, response assessment) | T2 b-h2-sbrt-series, b-h2-response |
| Simulation; tumour contouring; motion management; planning and prescription | T2 `h-h2-technique` (b-h2-sim, b-h2-motion, b-h2-volumes, own dose/BED table) |
| Dose and organs at risk (QUANTEC 700 cc, ASTRO 2022 table 66.10) | T2 b-h2-quantec, b-h2-constraints (own selection), b-h2-oar |
| Acute and late complications | T2 b-h2-oar |
| SBRT and RFA | T1 b-h1-ablation; T2 b-h2-sbrt-series (Wahl, Kim PBT vs RFA added) |
| Combined TACE and RT (Guo, Cheng, Wu, Tazawa, meta-analysis) | T1 b-h1-tace-limit (meta-analysis); single-institution series left out as superseded by the meta-analysis and START |
| START-type trial (Yoon: TACE-RT vs sorafenib for macrovascular invasion) | T1 `h-h1-pvtt` b-h1-start |
| Particle therapy (PBT vs TACE, CIRT) | T2 b-h2-protons; T1 b-h1-tace-rcts (Bush) |
| Systemic treatment (chemo, sorafenib, lenvatinib, second-line, RTOG 1112, immunotherapy, IMbrave150, HIMALAYA) | T1 b-h1-systemic; RTOG 1112 in T2 b-h2-1112; anti-angiogenic pause in T2 b-h2-cp-decline |
| Areas of failure and cause of death | T1 b-h1-surgery (intrahepatic recurrence) |
| Future study (MR-linac) | T2 b-h2-volumes |
| Other primary liver tumours (sarcoma, haemangioma) | T1 b-h1-intro (one sentence; haemangioma low-dose RT) |
| Hepatoblastoma | T1 b-h1-intro (one phrase); paediatric detail left out: belongs to the paediatric chapters |
| Biliary tract cancer; cholangiocarcinoma anatomy, epidemiology, risk factors | T3 b-h3-sites, b-h3-risk |
| Diagnosis (table 66.12, CA 19-9, CEA) | T3 b-h3-workup |
| Pathology (subtypes, IDH) | T3 b-h3-sites; IDH in b-h3-systemic |
| Pathways of spread | T3 b-h3-nodes |
| Staging (AJCC 8 tables 66.13; MEGNA) | T3 b-h3-tnm (own condensed table). MEGNA score left out: not better than AJCC 8 |
| General management; ICC; perihilar (Bismuth, Mayo transplant); distal | T3 b-h3-recur, b-h3-bismuth, b-h3-mayo, b-h3-meta (NCDB distal) |
| Systemic chemotherapy (S0809, BILCAP, ABC-02, ABC-06, gem-S1) | T3 `h-h3-adjuvant`, b-h3-systemic |
| Targeted therapy; immunotherapy (FIGHT-202, ClarIDHy, TOPAZ-1, KEYNOTE-966) | T3 b-h3-systemic |
| Radiation therapy (palliative failure rates, SBRT review) | T3 b-h3-icc-def, b-h3-advanced-rt |
| Treatment volumes (GTV/CTV/PTV, Socha, Marinelli) | T3 b-h3-adj-vol |
| Radiation doses (S0809-based, SIB, brachytherapy, Jefferson vs Amsterdam, Tao, hypofractionation) | T3 b-h3-adj-vol, b-h3-icc-def, b-h3-brachy |
| Acute and late complications (duodenal dose over 55 Gy) | T3 b-h3-tox |
| Future directions (SBRT plus immunotherapy) | T2 b-h2-1112-trap (principle); left out for biliary: no results |
| Adenocarcinoma of gallbladder; gallbladder cancer treatment | T3 b-h3-risk, b-h3-nodes, b-h3-workup, b-h3-advanced-rt, b-h3-india |

Added beyond the chapter (task focus or newer evidence): BCLC 2022 changes, ALBI formula, SARAH, SIRveNIB, SORAMIC, DOSISPHERE-01, LEGACY, TRACE, Y-90 physics and lung limits, Vp classification, Wei 2019 neoadjuvant RT for PVTT, NRG GI003, Hong 2016 protons, Kim 2021 protons vs RFA, Wahl 2016, ASCOT (JCOG1202), ASCO 2019 guideline, Darwish Murad 2012, India blocks (INASL Puri II, Lewis survey, Gangetic belt GBC, Sharma 2010, TMC neoadjuvant work).

Book vs newer sources: the 8e text states RTOG 1112 results from the abstract; the note uses the full report (Dawson, JAMA Oncol 2025) and its numbers agree. Its Table 66.11 is a misplaced prostate erectile dysfunction table (a book error); nothing taken from it. The chapter says "the BCLC staging system (Table 66.5)" with Child-Pugh A-B for stages A to C; BCLC 2022 uses "preserved liver function", which the note follows.

## Drafting notes (builder, 22 Dec 2026)

- Source: Perez & Brady 8e chapter 66 (read in context, not saved); own words, own tables. No sentence or table copied; the constraint table is our own selection of the ASTRO 2022 liver rows in a different layout.
- No active lesson in this chapter.

## Verify

1. Child-Pugh INR bands (under 1.7, 1.7 to 2.3, over 2.3) and ALBI cut-offs (-2.60, -1.39).
2. BCLC 2022 stage definitions (stage A "single any size or 2-3 nodules each 3 cm or less"; B subgroups).
3. Tabrizian JAMA Surg 2022 downstaging outcomes (chapter gives 10-year 61.5% vs 52.1%; note states "approach").
4. ASTRO 2022 wording: EBRT for 1 to 3 tumours not candidates for curative therapy (strength of recommendation not stated in note).
5. PRECISION V (DEB-TACE no ORR gain; chapter).
6. Huo and Eslick JAMA Oncol 2015;1:756: 25 trials, about 2,600 patients (patient number from knowledge).
7. Bush IJROBP 2016;95:477: 69 patients, 70.2 Gy(RBE)/15; final report 2023 (citation from knowledge; check).
8. Comito, Curr Oncol 2022: SBRT vs repeat TACE after incomplete response; better LC, no OS difference (from knowledge; check design and numbers).
9. Sapir IJROBP 2018: 2-year LC about 91% vs 23% (from knowledge; check).
10. Y-90: half-life 64.1 h, mean range 2.5 mm, max 11 mm; lung limits 30 Gy single / 50 Gy cumulative.
11. SARAH (459 ITT; 8.0 vs 9.9 months), SIRveNIB (360; 8.8 vs 10.0), SORAMIC negative, DOSISPHERE-01 (71% vs 36%; 26.6 vs 10.7 months), LEGACY (ORR 88%, 3-year OS about 87%), TRACE (TTP about 17 vs 10 months); "a fifth to a quarter never received SIRT" (check exact per trial).
12. Salem, Gastroenterology 2016;151:1155 reference for the lung-shunt question (check citation).
13. PVTT 10 to 40% at diagnosis; Vp definitions (JSH; Kudo Liver Cancer 2021 citation to check).
14. START (Yoon JAMA Oncol 2018;4:661): numbers agree with the chapter.
15. Wei, J Clin Oncol 2019: 18 Gy/6 neoadjuvant before hepatectomy, 2-year OS about 27% vs 9% (from knowledge; check).
16. India: INASL Puri II (Kumar, J Clin Exp Hepatol 2020;10:43) statement that most present at BCLC C or D with frequent PVTT (check wording); Lewis survey "about a third used liver SBRT" (the pancrt note confirms 37% for pancreatic SBRT; liver figure to check).
17. Systemic: SHARP 10.7 vs 7.9, REFLECT 13.6 vs 12.3, IMbrave150 67.2% vs 54.6% and PFS 6.8 vs 4.3, HIMALAYA 16.43 vs 13.77 (chapter).
18. Haemangioma RT dose (chapter: 13 to 30 Gy; note says roughly 15 to 30 Gy).

## Reviewer (22 Dec 2026, a different agent; chapter 66 read once from Drive, copy deleted)

Coverage map checked against the chapter: complete. Originality: no sentence, table or caption copied; tables are own layouts of facts.
- 8 Comito: confirmed (Curr Oncol 2022;29:8802): 40 patients, closed early for slow accrual; LC median not reached vs 8 months (p 0.0002); OS no clear difference; no grade >3 toxicity. Numbers added.
- 9 Sapir: confirmed (IJROBP 2018;100:122): 209 patients, retrospective with propensity (IPTW) weighting; "matched series" corrected; 91% vs 23% 2-year LC as widely cited; no OS difference.
- 7 Bush: "final report" wording removed (could not confirm a 2023 final report); 2016 result kept.
- 11 "a fifth to a quarter never received SIRT" changed to "roughly 20 to 30%" (SARAH about 22%, SIRveNIB about 28%).
- 15 Wei: confirmed (JCO 2019;37:2141): 164 patients, Cheng type II-III PVTT (first-order branch or main trunk), 18 Gy/6 (3 Gy), 2-year OS 27.4% vs 9.4%. Note said "Vp2 to Vp3": corrected; algorithm node widened.
- 16 Lewis survey: confirmed (Indian J Cancer 2021;58:532): 71 respondents, 29 practised liver SBRT, 32% formally trained. "About a third of Indian radiation oncologists used liver SBRT" and the barrier list were not supported: rewritten. INASL Puri II citation confirmed (J Clin Exp Hepatol 2020;10:43-80).
- Picture source series: Sahai, BJR Open 2025 (ILBS, 24 patients, 12-31.5 Gy in 4-5 Gy fractions) added to India block.
