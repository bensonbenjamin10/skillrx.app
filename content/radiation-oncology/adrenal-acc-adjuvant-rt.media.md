# Media plan: adrenal-acc-adjuvant-rt (topic 1 of 2, Perez & Brady 8e chapter 83, Adrenal Cancer)

## Coverage map (chapter 83 headings -> where taught)

Built from the licensed 8e chapter (read once, 22 Dec 2026; the chapter is short, about 9k tokens, so 2 topics). The
contents file has no sub-headings for this chapter, so the map uses the chapter's printed headings.
T1 = adrenal-acc-adjuvant-rt, T2 = adrenal-pheo-mets-sbrt.

| Chapter heading | Where it is taught |
| --- | --- |
| Anatomy (relations of each gland, arteries, single vein by side, lymph drainage incl. retrocrural and liver) | T1 b-acc-anat, b-acc-neigh |
| Epidemiology: adrenal cortical tumours (incidence, bimodal age, sex and function, hereditary syndromes) | T1 b-acc-epi (Lynch and FAP added from ESE-ENSAT 2018), b-acc-present. Left out: US case counts and death share (epidemiology detail) |
| Epidemiology: adrenal medulla tumours (ganglioneuroma, neuroblastoma, phaeochromocytoma prevalence, malignancy rate, MEN2, VHL, NF1) | T2 b-ph-what, b-ph-genetics (VHL 25% from the book added by reviewer). Neuroblastoma and ganglioneuroma left out here: taught in the neuroblastoma notes (nbl-*) |
| Natural history (function share, side, size, incidentaloma under 4 cm, spread, survival; Table 83.1 TNM) | T1 b-acc-present, b-acc-tnm (own layout from AJCC 8th/ENSAT), b-acc-tnm-old (book grouping differs); T2 b-ph-what for malignant phaeochromocytoma spread |
| Clinical presentation: cortical (Cushing, virilisation, child vs adult, non-functioning) | T1 b-acc-present |
| Clinical presentation: phaeochromocytoma (inherited vs sporadic site, bilaterality, size over 4 cm, triad, normotension) | T2 b-ph-present, b-ph-genetics |
| Diagnostic workup and staging (metastases commoner, biopsy only after metanephrines, hormone screen, Table 83.2, CT, MRI, angiography, FDG PET, chest CT) | T1 b-acc-biopsy, b-acc-hormones, b-acc-imaging; T2 b-ph-trap, b-ph-imaging, b-am-who |
| Workup: phaeochromocytoma (metanephrines, drug interference, OctreoScan, bone scan) | T2 b-ph-present, b-ph-imaging (OctreoScan replaced by DOTATATE PET, said so) |
| Workup: hyperaldosteronism (ARR, confirmatory tests, open adrenalectomy for malignant, adrenal vein sampling) | T1 b-acc-hormones (ARR only). Detail left out: taught in medicine note "Aldosterone excess and other mineralocorticoid states" (adrenal-aldosteronism); not a radiation topic |
| Workup: Cushing (ACTH, DHEA-S, dexamethasone; large inhomogeneous mass suspicious) | T1 b-acc-hormones, b-acc-present |
| Pathologic classification (size, repeat imaging intervals, Table 83.3, phaeochromocytoma histology, FNA limits) | T1 b-acc-path (Weiss, Ki-67, WHO 2022 grade added), b-acc-imaging (repeat-imaging intervals updated to ESE-ENSAT 2023); T2 b-ph-what. Table 83.3 connective tissue tumours (myelolipoma etc.) left out: benign, no radiation role |
| General management: incidentaloma follow-up, surgery (OA vs MIA, margin, en bloc, thrombus, lymphadenectomy), debulking, neoadjuvant chemo | T1 b-acc-surg, b-acc-imaging |
| General management: adjuvant risk groups, Ki-67, mitotane (response rates, Terzolo, levels, toxicity), chemo (EDP-M), radiation role | T1 b-acc-risk, b-acc-mitotane (measurable-disease response 14-36% added by reviewer; ADIUVO added), b-acc-chemo (FIRM-ACT added), b-acc-mito-rt, b-acc-rt-evidence (Magee 1987 10-year survival added by reviewer), b-acc-rt-ind (spill row added: book vs ESE-ENSAT) |
| General management: phaeochromocytoma surgery, blockade, perioperative risk, recurrence, bilateral, debulking, MIBG, CVD | T2 b-ph-prep, b-ph-mets, b-ph-mibg, b-ph-mibg-tips. Perioperative mortality and morbidity percentages left out (old surgical series) |
| Radiation therapy techniques: roles, Kimpel 2023, doses (50-60, 45, 45-54 Gy), volumes incl. contralateral para-aortic and interaortocaval, IMRT/VMAT, timing 12 weeks, SBRT primary and metastatic, palliation, bone hypofractionation | T1 b-acc-rt-vol, b-acc-rt-dose, b-acc-oar, b-acc-kidney; T2 b-am-evidence, b-am-dose, b-am-tech, b-am-oar |
| Radiation therapy for phaeochromocytoma (palliative only in 8e) | T2 b-ph-ebrt (newer Mayo data, said so) |
| Follow-up (phaeochromocytoma 6-monthly for 3 years, then yearly) | T2 b-ph-follow (Endocrine Society lifelong yearly added); ACC follow-up in T1 b-acc-tox from ESE-ENSAT (the chapter gives none) |

## Media by section

- `h-acc-basics`: none. Anatomy is carried by the text and the neighbours pearl; a labelled axial CT of both adrenal beds would help later (none found CC BY in the time cap).
- `h-acc-workup`: none placed. Wanted: CC BY CT or MRI of a large heterogeneous ACC with IVC thrombus.
- `h-acc-surgery`: none. Trials and risk groups; nothing to see.
- `h-acc-rt`: none placed. Wanted: a CC BY adrenal-bed IMRT plan with kidney and liver contours. The kidney-dose picture is in T2.

No pictures to import for this topic.

## Drafting notes (builder, 22 Dec 2026)

- Own words, own tables and layout throughout; no sentence, table or caption taken from the chapter. Staging table is rebuilt from AJCC 8th/ENSAT, not the chapter's Table 83.1.
- Cross-refers by exact title: "Phaeochromocytoma and paraganglioma: diagnosis, genetics and surgery" is used in T2; T1 relies on the medicine adrenal notes only through the coverage map.

## Verify

1. **Book vs current staging**: 8e Table 83.1 puts T3 N1 and T4 N1 in stage IV and T3 N1 also in stage III (garbled, older UICC/Macfarlane-Sullivan scheme). Current AJCC 8th and ENSAT 2008: stage III = T1-2 N1 or T3-4 any N; stage IV = M1. Note uses the current system and says so (b-acc-tnm-old).
2. ENSAT stage-specific 5-year disease-specific survival about 82%, 61%, 50%, 13% (Fassnacht, Cancer 2009) - rounded to 80/60/50/13.
3. AJCC 8th T4 wording: invasion of adjacent organs or tumour thrombus in the renal vein or vena cava.
4. Weiss criteria list and threshold of 3; WHO 2022 grade cut-off 20 mitoses per 50 HPF (the 2022 WHO text uses 10 mm²; check the exact unit).
5. Ki-67 cut-offs: Beuschlein 2015 groups (under 10, 10-19, 20 or more); ESE-ENSAT 2018 high risk Ki-67 over 10%; very high risk Ki-67 30% or more (from memory; verify the 30% figure).
6. Terzolo NEJM 2007: 177 patients; median RFS 42 vs 10 and 25 months.
7. ADIUVO (Terzolo, Lancet Diabetes Endocrinol 2023): 91 patients randomised, no RFS difference (5-year RFS about 79% vs 75%).
8. Mitotane target 14-20 mg/L; at least 2 years; higher hydrocortisone doses (CYP3A4 induction, raised CBG).
9. FIRM-ACT (Fassnacht NEJM 2012): 304 patients; response 23.2% vs 9.2%; PFS 5.0 vs 2.1 months; OS 14.8 vs 12.0 months (NS).
10. Berruti 2005 EDP-M phase II response 49% (as in the 8e chapter).
11. Fassnacht JCEM 2006: local recurrence 2/14 vs 11/14 with vs without adjuvant RT.
12. Sabolch (IJROBP 2011; 2015) lower local recurrence with adjuvant RT - no numbers given in the note.
13. ESE-ENSAT 2018 radiation suggestions: R1 or Rx and stage III case by case; start within 3 months; dose 50 Gy or more (from memory; check the exact wording and dose).
14. "Commonly 1 to 2 cm" CTV margin around the tumour bed: practice from series, no consensus guideline. Check.
15. QUANTEC kidney (Dawson 2010): bilateral mean under 15-18 Gy; V12 under 55%, V20 under 32%, V23 under 30%, V28 under 20%. Liver (Pan 2010): mean normal liver under 28 Gy (primary, Child-Pugh A) and under 32 Gy (metastases). Cord 50 Gy (0.2%). Bowel V15 under 120 cm³ (loops), V45 under 195 cm³ (bag).
16. Duodenum and stomach "about 54 Gy to small volumes" is institutional practice, not a guideline number.
17. Radiation nephropathy onset 6-18 months; RILD within about 3 months of RT.
18. ACC follow-up: ESE-ENSAT 2018 every 3 months for 2 years, then longer intervals to 5 years (and often to 10).
19. India block: mitotane imported and levels measured by few laboratories (from practice knowledge, not a published source; reviewer to confirm or soften).
20. Mitotane radiosensitisation (Cerquetti et al., in vitro) and safety of concurrent mitotane with RT: retrospective only.

## Reviewer check (independent reviewer, 22 Dec 2026)

Chapter 83 re-read once from Drive; coverage map checked heading by heading (additions marked "added by reviewer"
above). Originality: no copied sentence or table found; the anatomy block's fascia and lymph sentences sat close to the
book's wording and were rewritten.

Confirmed or corrected (sources):
- Item 1: the book's table is credited to UICC 8th but prints the UICC/AJCC 7th-edition grouping (stage IV = T3-4 N1 or
  M1); b-acc-tnm-old corrected (it had called it the pre-2009 Macfarlane-Sullivan scheme).
- Items 5 and 13, ESE-ENSAT 2018 text (ese-hormones.org PDF, R.5.2, R.7.2-R.7.7): low/moderate risk = stage I-II, R0,
  Ki-67 10% or less; high = stage III, R1 or Ki-67 over 10% (panel calls the split arbitrary); very high examples =
  Ki-67 over 30%, large vena cava thrombus, stage IV, R1. Radiation: suggest against routine use in R0 stage I-II;
  consider on an individualised basis with mitotane for R1, Rx or stage III; **not advised after widespread spill**;
  dose **50-60 Gy** to the tumour bed in about 2 Gy fractions; start **as soon as clinically possible** (not "within
  3 months", which is the guideline's mitotane timing). Mitotane at least 2 and not more than 5 years. Fixed: R1 was
  "Recommend", now "Consider, case by case"; spill split into its own row; dose and timing wording; q-acc-r1,
  c-acc-ind, c-acc-postop, algorithm and summary aligned.
- Genetic counselling for all: not found in the ESE-ENSAT text read; reworded to rest on the revised Chompret criteria
  (any ACC qualifies for TP53 testing).
- Kimpel, Br J Cancer 2023: five European centres, 80 patients, 132 lesions; best response CR 6, PR 52, SD 60, PD 14
  (objective about 44%); median time to lesion progression 7.6 months. Block had called it a German series with longer
  time to progression; corrected.
- Item 19 (India, mitotane): only the branded product (Lysodren, BMS India listing; sold through distributors such as
  GNH India) was found; no source for "imported only" or "few laboratories measure levels". Block softened to: costly
  specialty drug, confirm supply and cost, arrange where levels will be measured.
- Items 6-11, 15 checked against memory of the primary papers and unchanged (Terzolo 2007, ADIUVO, FIRM-ACT,
  Fassnacht 2006, QUANTEC kidney, liver, cord, bowel).
