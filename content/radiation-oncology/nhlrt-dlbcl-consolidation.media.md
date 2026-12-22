# Media plan: nhlrt-dlbcl-consolidation (topic 1 of 3, chapter 85 Non-Hodgkin Lymphomas, Perez & Brady 8e)

One line per level-1 section. 1 picture placed (reviewer, 22 Dec 2026).

- `h-nd-workup`: none. Lugano and Deauville tables carry it. Wanted later: a CC BY fused coronal PET-CT pair (before and after R-CHOP) with a Deauville 4 residual.
- `h-nd-early`: none. Trials table and algorithm carry it.
- `h-nd-advanced`: none. Text only.
- `h-nd-dose`: b-nd-isrt-img, sagittal planning CT of a primary sacral DLBCL with pre- and post-chemotherapy GTVs, the CTV (36 Gy) and PTV (Cureus 2026, CC BY 4.0). Replaces the dose pearl, whose message now closes b-nd-dose-evidence. Wanted later: a neck IMRT plan sparing a salivary gland.
- `h-nd-special`: none. Wanted later: a CC BY scrotal field set-up photo (no faces).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| dlbcl-isrt-sacral-volumes | https://pmc-oa-opendata.s3.amazonaws.com/PMC13157823.1/cureus-0018-00000106791-i01.jpg | Involved-site radiotherapy volumes before and after chemotherapy in primary sacral DLBCL (Figure 1) | Scan: Cureus 2026;18(4):e106791, CC BY 4.0, via PMC | 413c4e3d398c423c8a66ac961a5c9f86db344dc7c0ff7241afcbce3f313610b0 |

## Coverage map (whole chapter 85, PDF pages 5560-5638; sub-headings from the chapter text, as contents.json lists only the chapter)

| Chapter sub-heading | Where it is taught |
| --- | --- |
| Introduction; WHO 2022 and ICC entities | nhlrt-dlbcl-consolidation b-nd-entities |
| Epidemiology | Left out: US incidence and mortality figures; not resident-level for RT decisions |
| Etiology: immune disorders, infectious agents, environmental and occupational | b-nd-entities (one-line risk factors); H. pylori and C. psittaci in nhlrt-indolent-malt b-nf-malt-bio; EBV in nhlrt-tcell-nk b-nt-nk-bio; occupational exposures left out (no RT relevance) |
| Pathology; Table 85.1 WHO vs ICC | b-nd-entities (summary only; full classification left out as a pathology list) |
| Clinical presentation, evaluating, staging; Table 85.2 Lugano | b-nd-workup, b-nd-lugano, b-nd-lugano-notes |
| Response assessment; Table 85.3 Deauville; interim PET | b-nd-deauville, b-nd-pet-timing, b-nd-dv4-trap |
| Follow-up and routine surveillance | Partly: FL surveillance logic in nhlrt-indolent-malt (no routine imaging; relapse after early FL is distant); gastric MALT endoscopic follow-up b-nf-gastric-fu. General 3-6-monthly visits left out as generic |
| Large B-cell lymphomas (overview) | b-nd-entities |
| DLBCL NOS: pathology (GCB/ABC, double expressor) | b-nd-ipi |
| DLBCL: clinical presentation | b-nd-workup (extranodal share), b-nd-adv-intro |
| DLBCL: prognostic factors, Table 85.4 IPI | b-nd-ipi, q-nd-ipi; FLIPI in nhlrt-indolent-malt b-nf-flipi |
| Clinical management; R-CHOP vs DA-EPOCH-R | b-nd-adv-intro |
| Stage I-II DLBCL; Table 85.5; pre-rituximab trials (SWOG, ECOG, GELA) | b-nd-early-history, b-nd-early-trials, b-nd-swog |
| Rituximab/PET era trials (LYSA/GOELAMS, FLYER, S1001) | b-nd-early-trials, b-nd-lysa, b-nd-flyer-s1001, b-nd-early-alg (+ OPTIMAL>60, newer than the chapter, b-nd-optimal) |
| Stage III-IV DLBCL (RICOVER-60/noRTh, UNFOLDER, British Columbia) | b-nd-ricover, b-nd-unfolder, b-nd-bc, b-nd-adv-indications |
| Relapsed and refractory DLBCL (Parma, ASCT RT, CAR-T, bridging RT) | b-nd-relapse, b-nd-bridge |
| Palliation | b-nd-palliation |
| RT dose and field design (BNLI, Duke 20 Gy, ILROG ISRT, technique) | b-nd-isrt, b-nd-dose-table, b-nd-dose-evidence, b-nd-technique |
| High-grade B-cell lymphomas (double/triple hit, HGBL NOS) | b-nd-dh |
| PMBCL (DA-EPOCH-R, IELSG-37, thymic rebound) | b-nd-pmbcl |
| T-cell/histiocyte-rich LBCL; mediastinal grey zone | b-nd-dh |
| Primary testicular DLBCL | b-nd-testis |
| Follicular lymphoma: pathology, presentation, prognosis (FLIPI, FLIPI-2, m7-FLIPI), PET | nhlrt-indolent-malt b-nf-fl-bio, b-nf-fl-present, b-nf-flipi |
| FL stage I-II; Table 85.6 series; SEER; ILROG; LymphoCare; adjuvant systemic (TROG 99.03); surveillance | b-nf-series, b-nf-ilrog, b-nf-trog, b-nf-fl-trap |
| FL stage III-IV (watch and wait, GELF, BR, R2, PRIMA) | b-nf-advanced, b-nf-gelf |
| Relapsed, refractory, transformed FL (transplant) | b-nf-advanced (transformation); transplant details left out (haematology, no RT decision) |
| FL radiation dose and field size (BNLI, FoRT, ILROG CTV) | b-nf-bnli, b-nf-fort, b-nf-dose-table, b-nf-fl-ctv |
| Marginal zone lymphomas: pathology, presentation, prognostic factors | b-nf-malt-bio, b-nf-other-mzl |
| MZL clinical management; gastric MALT antibiotics; RT dose and field design (gastric, orbital, thyroid, parotid) | b-nf-hp, b-nf-gastric-rt, b-nf-gastric-fu, b-nf-gastric-alg, b-nf-orbit, b-nf-other-mzl |
| Splenic MZL; nodal MZL | b-nf-other-mzl |
| Mantle cell lymphoma: pathology, presentation, MIPI, management, RT | b-nf-mcl, b-nf-mcl-rt |
| PTCL: pathology (PTCL-NOS, ALCL, ENKTL) | nhlrt-tcell-nk b-nt-ptcl-intro, b-nt-alcl, b-nt-nk-bio |
| PTCL: clinical presentation (incl. BIA-ALCL, cutaneous ALCL) | b-nt-ptcl-intro, b-nt-alcl, b-nt-nk-present |
| PTCL: prognostic factors (PIT, ALK, PINK, PINK-E) | b-nt-ptcl-intro, b-nt-alcl, b-nt-pink |
| PTCL: clinical management; NK/T (JCOG0211, Korean CCRT, sequential, CLCG, advanced) | b-nt-ptcl-rx, b-nt-nk-biology-rx, b-nt-seq, b-nt-clcg, b-nt-advanced, b-nt-alg |
| PTCL/NK RT dose and field design | b-nt-ptcl-rx, b-nt-dose, b-nt-ctv |
| Lymphoid proliferations with immune deficiency (PTLD) | b-nt-ptld, b-nt-ptld-rt |
| Cutaneous lymphomas, PCNSL, primary cutaneous DLBCL leg type | Left out: other chapters (ch 86; CNS lymphoma is in "Meningioma, primary CNS lymphoma, ependymoma and other adult brain tumours: when to irradiate, how much and where") |

Reviewer check (22 Dec 2026): every chapter sub-heading above was found in the chapter text and is taught where stated; nothing a resident needs was missing. Minor chapter details deliberately left out: CAR-T phase II response rates (JULIET, ZUMA-1, TRANSCEND), the gastric half-beam-block 3D arrangement, allogeneic transplant in FL.

## Drafting notes (builder, 22 Dec 2026)

- Source: licensed Perez & Brady 8e chapter 85 read once in full (text, tables and figure captions); own words, own tables (our trials table has different columns and adds OPTIMAL>60; Lugano and Deauville tables restated with a radiation-relevance column).
- Newer than the 8e text, used and flagged: OPTIMAL>60 (PET-guided omission, first reported 2022); IELSG-37 final result (the chapter had preliminary data); POLARIX (pola-R-CHP); ZUMA-7 and TRANSFORM named (chapter cites them unnamed); NCCN dose ranges (30-36 Gy after CR, 36-50 Gy after PR, 40-55 Gy alone) shown beside the chapter's preferences (20-30 Gy in advanced CR, 40-44 Gy in PR).
- Cross-reference by title (not repeated): medicine notes "Lymphoma: classification, biopsy, Lugano staging and the IPI" and "Lymphoma types and treatment: DLBCL, follicular, mantle cell, MALT and Burkitt"; PCNSL in the CNS note named above.

## Verify (reviewer, 22 Dec 2026: chapter 85 read once in full; items checked against the chapter and primary sources)

1. OPTIMAL>60: FIXED. Not "first reported ASH 2022": interim result 2017 (ASCO abstract), final analysis presented at ICML 2025, full paper not found. Design restated: RT only to bulky sites still PET-positive; PET-negative bulk observed; comparison is the historical RICOVER-60 bulky cohort (VJHemOnc interview with L. Thurner, June 2025; Seminars Radiat Oncol 2025 editorial). No numbers given.
2. UNFOLDER: FIXED. Full report now exists (Thurner L et al. HemaSphere 2023;7(7):e904): 695 ITT, 467 RT-eligible; 3-year EFS 84% vs 68% (P = .0012), but PFS 89% vs 81% (P = .22) and OS 93% vs 93% not significant; IWC (non-PET) response. Block, question, card and summary updated; the 8e text still calls it abstract-only.
3. IELSG-37: FIXED to the full report, Martelli M et al. J Clin Oncol 2024;42(34):4071-83: 545 enrolled, 268 in CMR randomised (132 observation, 136 RT 30 Gy); 30-month PFS 96.2% vs 98.5%; 5-year OS 99% both; non-randomised DS4 (mostly irradiated) 5-year PFS 95.8%, DS5 60.3%. The 8e text had the 2023 abstract only.
4. FLYER, LYSA/GOELAMS, S1001, SWOG S8736/S0014, ECOG 1484, GELA 93-4, RICOVER-noRTh, British Columbia (Freeman 2021), Parma, IPI 73/51/43/26%: confirmed against the chapter (FLYER n 592 randomised; the chapter says 558).
5. BNLI (Lowry 2011) 30 vs 40-45 Gy and 24 vs 40-45 Gy: confirmed. Duke 20 Gy phase II is Kelsey IJROBP 2019 (98% freedom from local recurrence); citation added.
6. NCCN B-cell doses (CR 30-36, PR 36-50, refractory or RT alone 40-55, with transplant 20-36, testis 25-30, FL/MZL 24-30, MCL 24-36): checked against a payer policy that reproduces NCCN B-cell v5.2022 (RadMD/NIA NHL guideline, 2024). MCL row FIXED from 30-36 to 24-36 Gy. NK/T row FIXED (see nhlrt-tcell-nk Verify 6).
7. IELSG-10: chapter scrotal dose 26-30 Gy; NCCN prophylactic testis 25-30 Gy; note's "about 25-30 Gy" kept.
8. Bridging RT: the EQD2 39 Gy finding is Sim 2021 (IJROBP 111(3 suppl):S13, abstract), not the 2019 paper; reference added. Post-apheresis timing and 36-40 Gy in 3 Gy fractions match the chapter.
9. India block: NexCAR19 (talicabtagene autoleucel) CDSCO approval October 2023, unchanged. Statements on younger and bulkier presentation are general Indian teaching (not separately sourced).
10. Consistency with hodg- topics: ISRT built from the pre-chemotherapy extent, displaced normal tissue excluded, ITV and PTV added (Specht 2014 for HL, Illidge 2014 for NHL): consistent. Testicular RT dose consistent with testis-stage2-nsgct-late (about 30 Gy).
11. Originality: no sentence, table or caption copied; trials table has our own columns; the Deauville and Lugano tables are restated with a radiation column.
