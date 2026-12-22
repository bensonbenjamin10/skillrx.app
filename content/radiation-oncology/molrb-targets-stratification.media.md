# Media plan: molrb-targets-stratification (topic 3 of 3, chapter 2 Molecular Cancer and Radiation Biology, Perez & Brady 8e)

## Coverage map

The chapter-wide coverage map (every sub-heading → the topic and block that teaches it, or why it was left out) is at
the top of `molrb-dna-damage-repair.media.md`. This note owns: the hallmarks of cancer and the emerging hallmarks,
principles of molecular cancer biology, all of "Molecular targets for radiotherapy" (RTK, EGFR, PI3K/AKT/mTOR,
Ras-Raf-MEK-ERK, VEGFR, immune checkpoints, Wnt, integrins, transcription factors), cancer stem cells, epigenetics,
antitumour immunity, radiation-induced gene expression, and molecular stratification toward personalised
radiotherapy.

## Media for this note

One line per level-1 section. 0 pictures placed; nothing in this material is a sign, film or slide that teaches.

- `h-mol3-hallmarks`: none. A hallmarks wheel is the obvious diagram and is ours to draw later; the chapter's version
  is not reproduced.
- `h-mol3-rtk`: none. Diagram wanted later: one RTK with the two cascades beneath it (RAS-RAF-MEK-ERK and
  PI3K-AKT-mTOR), with the drug classes marked at their points of action.
- `h-mol3-beyond`: none. Nothing to see; the India block and the text carry it.
- `h-mol3-strat`: none. The `b-mol3-strat-table` table carries it.

## Verify (builder, 22 Dec 2026)

1. Hallmarks: eight core, two enabling characteristics (genome instability, tumour-promoting inflammation) and the
   2022 additions (phenotypic plasticity, non-mutational epigenetic reprogramming, polymorphic microbiomes, senescent
   cells), per the chapter and Hanahan 2022.
2. "More than 700 cancer driver genes described; Cancer Gene Census as the curated list" and "four to seven somatic
   alterations required for a common cancer": the chapter's figures.
3. Chromothripsis "about 30% average prevalence across cancer types, above 50% in some entities": the chapter cites
   pan-cancer studies. We wrote "on average about a third"; the >50% entity-level claim is left out as too loose.
4. "Radiation doses of 1 to 2 Gy activate EGFR about as effectively as 0.1 to 1 nM EGF": the chapter's statement.
5. Cetuximab against cisplatin with radiation: the chapter reports lower locoregional control with cetuximab in
   unselected HNSCC. Consistent with RTOG 1016 and De-ESCALaTE in HPV-positive disease, as taught in
   `hnla-hpv-deescalation` and `hnla-postop-systemic`; this note deliberately does not restate those trials.
6. KRAS frequencies: about one third of all cancers; pancreas up to 90%, colorectum about 50%, lung about 30% (the
   chapter). **Newer than the 8e text and said so in the note:** mutation-specific KRAS G12C inhibitors (sotorasib,
   adagrasib) in lung cancer.
7. VEGF receptors named as in the chapter (VEGFR-1/Flt-1, VEGFR-2/KDR/Flk-1, VEGFR-3/Flt-4, neuropilins); radiation
   upregulates VEGF and VEGFR; no positive phase III with radiotherapy. The bevacizumab perforation/fistula/wound
   caution is from clinical practice, not the chapter.
8. Integrins: β1-integrin-mediated adhesion confers radio- and chemoresistance across many tumour lines, and
   adhesion prolongs G1 and G2 arrest with CHK1, CHK2 and CDK1 activation (the chapter). "Cell adhesion-mediated
   radioresistance" is the accepted term (Cordes and colleagues). Cilengitide's negative phase III in glioblastoma
   (CENTRIC, 2014) is ours, not the chapter's; reviewer may confirm the trial name if it is to be added.
9. Cancer stem cells: resistance, plasticity, the niche, markers CD44 (including CD44v6 antibody work), CD133, CD24;
   Notch, Hedgehog, Wnt/β-catenin; ipafricept (FZD8-Fc) phase I with stable disease only, demcizumab (anti-DLL4) with
   carboplatin-pemetrexed in non-squamous NSCLC with high response and grade 3 toxicity. All the chapter's; the note
   keeps only the conclusion that none is established with radiotherapy.
10. Nimorazole: the chapter cites preclinical and clinical work and its safety. "Improved locoregional control in
    head and neck cancer in the DAHANCA programme (DAHANCA 5) and standard in Denmark, not licensed in most
    countries" is ours from the trial literature. Consistent with `hnla-postop-systemic` and `bladrt-dose-technique`,
    which already name nimorazole. **Reviewer: check whether NIMRAD or a successor has reported.**
11. MGMT promoter methylation predicting temozolomide benefit (the chapter calls MGMT a mismatch repair gene; it is
    more accurately a direct-reversal alkyltransferase, so our note says "a repair enzyme" and describes the
    function rather than repeating the classification). IDH1 R132 hypermethylation and neoantigen vaccine work are
    the chapter's. **Newer than the 8e text and said so:** vorasidenib for grade 2 IDH-mutant glioma (INDIGO, NEJM
    2023) and the WHO 5th edition (2021) classification.
12. Radiation-induced gene expression: JUN, FOS, JUNB, EGR1 early; NF-κB antiapoptotic and radioresistance-mediating,
    activated through IKK, ATM required for chronic activation; TGF-β1 induced and activated from a latent matrix
    store, driving p21, p27, collagen and TIMP and radiation fibrosis; TNF-α from bronchiolar epithelium. All the
    chapter's. Consistent with `rtse-fatigue-fibrosis`, which names TGF-β signalling.
13. Stratification: HPV status, tumour volume as a surrogate for CSC number, hypoxia gene signatures and
    methylome-based hypoxia classifiers, CSC marker panels, DKTK-ROG biomarker panels, reoxygenation during treatment
    predicting better control, CellSearch (EpCAM) as the only FDA-cleared CTC platform with RareCyte in studies, and
    the prostate SNPs rs17599026 (5q31.2, urinary frequency) and rs7720298 (5p15.2, decreased stream) plus breast SNPs
    for induration and lymphoedema: all the chapter's. The rsIDs are kept here, not in the note, because no clinical
    decision uses them. Circulating tumour HPV DNA in surveillance is ours, newer than the chapter.
14. "HPV-positive postoperative locoregional control approaching 100% in some series" is the chapter's figure; the
    de-escalation detail is left to `hnla-hpv-deescalation` (E3311: 50 vs 60 Gy).
15. India block: Indian-manufactured biosimilars (trastuzumab, bevacizumab, rituximab, cetuximab); NCG
    resource-stratified guidance; the priority of completing radiotherapy on time with concurrent cisplatin over an
    unproven targeted agent. The closing sentence about a cheap generic intervention beating an expensive one at TMC
    is deliberately unspecific. **Reviewer: either name the trial precisely or cut that sentence.**
16. Originality: all prose, both tables, the algorithm and the summary are ours. The hallmark table adds a
    "radiation link" column the book does not have and does not reproduce any of its figures or captions.

## Reviewer checks (independent reviewer, 22 Dec 2026)

- Item 15, the unnamed TMC sentence: **named**. It now cites the TMC trials that show cheap beating expensive in head
  and neck cancer: oral metronomic methotrexate and celecoxib against intravenous cisplatin (Patil, Lancet Glob Health
  2020) and low-dose nivolumab 20 mg every 3 weeks with metronomic therapy (Patil, JCO 2023; 1-year survival about 16%
  to 43%), plus nimotuzumab added to weekly cisplatin chemoradiation (Patil, JCO 2019) as India's one positive targeted
  radiosensitiser trial. Wording and figures match `hypo-advanced-preservation`, `reirr-evidence-by-site` and
  `hnla-postop-systemic`.
- Item 10, nimorazole: **NIMRAD has reported** (Thomson, IJROBP 2024; negative in unfit patients treated with IMRT
  alone). `b-mol3-hypoxia`, `c-mol3-nimo` and the summary now say so, consistent with `modif-hypoxia-sensitisers`
  and `chemort-drugs-toxicity`. "Nimorazole is not marketed here" was removed (not verified); replaced with "no
  Indian trial and no case for it outside a trial".
- **Book against newer evidence:** the chapter says phase III results of antiangiogenic drugs with radiotherapy are
  "awaited". Bevacizumab with temozolomide chemoradiation in newly diagnosed glioblastoma (AVAglio and RTOG 0825,
  NEJM 2014) improved progression-free but not overall survival; `b-mol3-vegf`, `c-mol3-vegf` and the summary now
  say so. `c-mol3-vegf` also carried a stray PTEN/AKT clause, removed.
- `b-mol3-egfr-clinic`: the direct comparison is now named (ARTSCAN III, Gebre-Medhin, JCO 2021, the chapter's
  reference) with RTOG 1016 and De-ESCALaTE for HPV-positive disease, and Bonner 2006 as the starting point.
- Originality: `b-mol3-egfr` (1 to 2 Gy against EGF), `b-mol3-egfr-clinic` (twenty years without superiority),
  `b-mol3-ras` (inhibitors tested as monotherapy), `b-mol3-vegf` (little adult angiogenesis) and `b-mol3-hn-strat`
  (choosing the panel) paraphrased the book closely and were rewritten.
- Coverage: tumour size limit without vessels (about 1 mm) and oxygen diffusion distance (100 to 200 micrometres) added
  to the hallmark table.
