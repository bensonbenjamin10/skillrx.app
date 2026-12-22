# Media plan: saliv-histology-staging (topic 1 of 3, Perez & Brady 8e chapter 49, Salivary Glands)

## Coverage map (chapter 49 sub-headings, licensed 8e text read 22 Dec 2026)

| Chapter sub-heading | Where it is taught |
|---|---|
| Anatomy: parotid (VII, lobes, no capsule, intraparotid nodes, drainage) | saliv-histology-staging `h-sv1-anatomy`: b-sv1-parotid |
| Anatomy: submandibular, sublingual, minor glands | b-sv1-smg (SMG-sparing proton remark left out: not a salivary cancer point) |
| Epidemiology (site shares, malignant fraction, age, sex, children, radiation, smoking/Warthin, occupation, second cancers) | b-sv1-site-table, b-sv1-site-pearl, b-sv1-risk. Left out: Inuit diet, hairdressers, breast-cancer association and second-cancer hazard ratios (single studies, no management impact) |
| Natural history (local, nerve, nodes, Lloyd minor score, Table 49.1 risk, distant metastases, survival after metastasis) | b-sv1-spread; nodal risk scores in saliv-postop-rt `h-sv2-neck` (b-sv2-neck-risk, b-sv2-score-table, b-sv2-score-use) |
| Clinical presentation (parotid, deep lobe, parapharyngeal, SMG/sublingual, minor sites, Table 49.2) | b-sv1-signs, b-sv1-palsy-pearl; minor intraoral site table reduced to the malignant-fraction column in b-sv1-site-table |
| Diagnostic workup: major glands (US, FNAB/core, CT, MRI, PNTS imaging, DWI/perfusion, PET) | b-sv1-imaging-table, b-sv1-pns-mri, b-sv1-biopsy (DWI/DCE left out: unvalidated per chapter); Milan System added (newer) |
| Staging: AJCC/UICC 8th | b-sv1-t-table, b-sv1-extrapar |
| Diagnostic workup: minor glands; no own staging system | b-sv1-biopsy, b-sv1-minor-stage |
| Pathologic classification (cell types, WHO, subtypes, grading, ADCC patterns, MEC, acinic, ex-PA, SCC secondary, PLGA, SDC, EMC, myoepithelial, basal cell, oncocytic, cystadeno, mucinous, sebaceous, MASC, cribriform) | `h-sv1-histo`: b-sv1-who, b-sv1-grade-table, b-sv1-mec, b-sv1-adcc, b-sv1-sdc, b-sv1-others, b-sv1-scc-trap. Myoepithelial carcinoma added by the reviewer to b-sv1-others (poor outlook, 5-year DFS ~40%). Rarer types (oncocytic, cystadenocarcinoma, mucinous, sebaceous, cribriform, sclerosing polycystic adenoma, mucinous myoepithelioma) left out: rare, no RT decision differs; grouped into the behaviour table where relevant |
| Prognostic factors: general (Table 49.5), markers (HER2, Ki-67, p53, ploidy) | b-sv1-prog-table, b-sv1-mec (Ki-67), b-sv1-sdc (HER2). p53 and DNA ploidy left out (not used clinically) |
| Prognostic factors: major glands (NKI score, nerve, pain, age, skin, grade) and minor glands | b-sv1-prog-table, b-sv1-nki |
| General management (Table 49.6 indications, chemoradiation, high-LET) | saliv-postop-rt `h-sv2-port`: b-sv2-ind-table, b-sv2-mn, b-sv2-chemo; high-LET in saliv-particles-recurrence `h-sv3-unresect` |
| Parotid surgery (superficial/total, VII preservation, grafting, proximal margin, resectability, neck dissection, levels) | `h-sv2-surgery`: b-sv2-parotidectomy, b-sv2-vii; neck in `h-sv2-neck` b-sv2-levels |
| Submandibular and sublingual surgery; minor gland surgery; ADCC after simple excision | b-sv2-parotidectomy, b-sv2-excision |
| RT technique: pleomorphic adenoma | saliv-particles-recurrence `h-sv3-recur`: b-sv3-pa, b-sv3-pa-recur, b-sv3-pa-rt, b-sv3-pa-alg |
| RT technique: parotid (volumes, scar, PNI paths, Chen 50 Gy, doses, neck, 3D/wedge/electron techniques, IMRT, cochlea) | `h-sv2-pni` (b-sv2-path-table, b-sv2-pni-rules, b-sv2-pni-evidence) and `h-sv2-dose` (b-sv2-dose-table, b-sv2-ctv, b-sv2-technique, b-sv2-india). Plan-comparison dose numbers from the figure left out (single case) |
| RT technique: submandibular (Mallik >56 Gy, named nerve, focal PNI to mandibular foramen) | b-sv2-pni-rules, b-sv2-ctv |
| RT technique: sublingual; minor glands (nerve paths, skull base, IMRT, neck, doses) | b-sv2-path-table, b-sv2-score-use, b-sv2-dose-table; elective skull base for sinonasal sites and optic-sparing IMRT in b-sv2-ctv (reviewer) |
| Results: surgery +/- PORT (Tables 49.7-49.9, Armstrong, Dutch RR, margins, histology groups, PLGA, SDC, EMC, basal cell, minor oral vs sinus, timing, children) | b-sv2-evidence, b-sv2-gain, b-sv2-noport; histology outcomes in b-sv1-grade-table and b-sv1-others. Per-series results tables left out (heterogeneous retrospective series; message carried in text) |
| Results: primary RT (photon control, Florida by T, dose response) | b-sv3-photons |
| Particle therapy (RTOG-MRC, Stannard, Douglas, Spratt, IMNT, Gamma Knife boost, proton boost, Heidelberg carbon, Japan carbon vs protons, protons) | b-sv3-let, b-sv3-rtogmrc, b-sv3-neutron-series, b-sv3-carbon, b-sv3-modality-table, b-sv3-proton-trap. Spratt 27-patient photon series left out (small, selection bias, as the chapter says) |
| Systemic therapy (adjuvant CRT, RTOG 1008, GORTEC; palliative chemo; lenvatinib; AR; HER2; NTRK, BRAF, RET; KEYNOTE-158) | b-sv2-chemo (adjuvant); `h-sv3-systemic`: b-sv3-when, b-sv3-chemo, b-sv3-target-table, b-sv3-testing |
| Sequelae (VII, Frey, first bite, xerostomia, trismus, ear, cochlea, Garden complications, optic, QoL) | `h-sv3-late`: b-sv3-surgical, b-sv3-ear, b-sv3-oar-table, b-sv3-other-late |
| Treatment of recurrence (surgery + PORT, ADCC, SBRT reirradiation, protons serial vs parallel, high LET) | b-sv3-carc-recur |

Newer than the 8e text and added: WHO 5th edition (2022) entities; Milan System 2nd edition (2023); ASCO 2021 guideline items (core biopsy, PET, elective neck for T3-T4 or high grade, no concurrent chemotherapy or adjuvant targeted therapy outside trials); RTOG 1008 eligibility and status (closed to accrual 2021, NRG page); molecular fusions (CRTC1-MAML2, MYB-NFIB, ETV6-NTRK3); trastuzumab-docetaxel and androgen blockade response rates; follow-up schedule from NCCN; QUANTEC limits.

## Media per section

0 pictures placed (one picture for the chapter, placed in saliv-postop-rt).
- `h-sv1-anatomy`: none. Wanted later: a drawn diagram of the parotid with the facial nerve plane and intraparotid nodes (diagram queue).
- `h-sv1-histo`: none placed. Wanted later: CC BY histology panels of adenoid cystic carcinoma (tubular, cribriform, solid); not searched within the cap.
- `h-sv1-workup`: none placed. Wanted later: MRI of a parotid tumour with facial nerve perineural spread at the stylomastoid foramen.
- `h-sv1-staging`: none; tables carry it.

## Verify

1. Site shares and malignant fractions (parotid ~70%/25%, SMG ~8-10%/~40%, minor ~20%/~65%, sublingual most): chapter (Spiro) and standard teaching.
2. Dutch nationwide series: clinical N+ 14%, occult 11%; distant metastasis ~1/3 at 10 years; ADCC ~40% at 10 years; ADCC 27% of reviewed cases.
3. WHO 5th edition (2022) new entities: microsecretory adenocarcinoma, sclerosing microcystic adenocarcinoma. Check the final list.
4. ADCC solid component of 30% or more as high grade (Perzin/Szanto convention); nodal rate 5% to 10%.
5. Salivary duct carcinoma: AR positive in nearly all; HER2 about a third; 5-year survival ~30% to 40% (chapter says ~30%).
6. Facial palsy at presentation 18% to 25% (chapter). "3 to 4 months" non-recovery rule for Bell palsy is clinical teaching, not from the chapter.
7. Milan System 2nd edition 2023, six categories.
8. ASCO 2021: PET for advanced high-grade disease (chapter states this); core biopsy if FNA inadequate (ASCO Post summary).
9. AJCC 8 T definitions and stage groups as in the chapter's table; check whether UICC 9th (2025) changed major salivary gland staging.
10. Children: 2% to 3% of salivary tumours, half malignant, survival >90% (chapter).
11. Pathology disagreement: 8 major of 101 intraoral tumours (chapter).
12. India block: no Indian trial data; pathway statements from ICMR/TMC guidance in general terms. Reviewer: add an Indian salivary series if one fits.

## Reviewer check (22 Dec 2026, independent reviewer; chapter 49 read once from Drive)

Coverage map checked against the chapter sub-headings: complete. Added: myoepithelial carcinoma (b-sv1-others); elective skull base for sinonasal minor gland cancers (saliv-postop-rt b-sv2-ctv); Mallik 2010 identified as a Tata Memorial Centre series and placed in the India block (saliv-postop-rt b-sv2-india), which answers item 12.
Originality: no copied sentences or tables found in this topic; b-sv1-biopsy reworded for accuracy.
- Item 1, 2, 4, 6, 10, 11: match the chapter text. Item 5: chapter gives SDC 5-year survival ~30%; note's "30% to 40%" kept as a range over older series.
- Item 8: ASCO 2021 recommends PET/CT for advanced high-grade disease (chapter cites ASCO). Core biopsy wording softened to "ASCO accepts FNA or core"; the exact ASCO wording on core-first vs FNA-first was not re-read (web search budget ran out).
- Item 9 (UICC 9th): not re-checked; AJCC/UICC 8th stays the named system.
- Item 3 and 7: standard WHO 2022 and Milan 2023 facts; not re-searched.
