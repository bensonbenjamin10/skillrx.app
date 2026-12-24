# Media plan: biobasic-survival-tcp (topic 1 of 3, chapter 3 Biologic Basics of Radiation Oncology, Perez & Brady 8e)

One line per level-1 section. No picture placed: a curves-and-calculation topic. Diagrams to draw ourselves later are listed.

- `h-bb1-assay`: none. Wanted later: own drawing of a multitarget survival curve marking D0, n, Dq and D1.
- `h-bb1-lq`: none. Wanted later: own drawing of single-dose versus effective multifraction survival curves, and of the flexure dose for α/β 3 and 10.
- `h-bb1-tcp`: none. Wanted later: own TCP-against-dose curves for 1, 2 and 4 cm tumours (SF2 0.5) and the TCP/NTCP therapeutic-ratio sketch.
- `h-bb1-kinetics`: none; the kinetics table carries it.

## Coverage map (chapter 3 sub-headings -> topic and section)

The chapter has no sub-headings in contents.json; these are the prose headings of the licensed chapter (PDF pp. 431-490).

| Chapter heading | Where it is taught |
| --- | --- |
| Opening (ionisation, ROS, DNA as target, antioxidant defences) | biobasic-damage-oxygen-death, h-bb2-dna (b-bb2-action) |
| Biophysics of tissue damage (photons, neutrons, charged particles, LET values, tracks per Gy) | biobasic-damage-oxygen-death, h-bb2-dna (b-bb2-action, b-bb2-let); RBE detail cross-referred to particle-physics-rbe |
| Complex or clustered DNA damage and repair (BER, NER, NHEJ, HR, alt-EJ, ATM/ATR/DNA-PK, γ-H2AX, PARP) | biobasic-damage-oxygen-death, h-bb2-dna (b-bb2-lesions, b-bb2-repair, b-bb2-sensing). Deeper repair biology belongs to chapter 2 |
| Oxygen and the severity of DNA damage (fixation, OER, pO2 curve, high LET; coronary artery aside) | biobasic-damage-oxygen-death, h-bb2-oxygen. Left out: coronary restenosis/heart OER aside (niche; no clinical decision rests on it) |
| Cell death mechanisms (apoptosis, mitotic catastrophe, necrosis, necroptosis, parthanatos, ferroptosis, autophagy, lysoptosis, methuosis, senescence) | biobasic-damage-oxygen-death, h-bb2-death (b-bb2-mc, b-bb2-death-table, b-bb2-sen). Lysoptosis and methuosis grouped under "rarer forms" by name only (laboratory findings) |
| Inflammation and radiation (cGAS-STING, DAMPs, MHC-I, abscopal, immune cell sensitivity, vessels and dose) | biobasic-damage-oxygen-death, h-bb2-death (b-bb2-inflam); detail cross-referred to rtimmune-mechanisms |
| Normal tissue: kinetics of injury versus regeneration (turnover, cell loss factor, blood counts) | biobasic-tissue-fractionation, h-bb3-normal (b-bb3-hier, b-bb3-blood) |
| Functional subunits and radiation tolerance; volume effect (P = 1 - (1 - p)^n, serial/parallel, skin and mucosa) | biobasic-survival-tcp, h-bb1-tcp (b-bb1-tr); full volume effect cross-referred to tol-dvh-ntcp |
| Latency of tissue effects (acute, subacute/consequential, late; fibrosis) | biobasic-tissue-fractionation, h-bb3-normal (b-bb3-latency, b-bb3-late) |
| Organ paragraphs: skin, head and neck, CNS, cardiovascular, lungs, GI | biobasic-tissue-fractionation, b-bb3-latency table (one row each); organ limits cross-referred to the tol- notes |
| Tissue tolerance to retreatment (remembered dose, interval, other stressors) | biobasic-tissue-fractionation, b-bb3-retreat, b-bb3-dental-trap |
| Prediction of normal tissue toxicities (patient factors, radiogenomics, REQUITE) | biobasic-tissue-fractionation, b-bb3-patient |
| Therapeutic use of normal tissue radiation (VT, preconditioning, keloid, HO, OA, vascular brachytherapy) | biobasic-tissue-fractionation, b-bb3-benign. Left out: ischaemic preconditioning (preclinical only) and intravascular brachytherapy (largely abandoned) |
| Tumour response: growth fraction, doubling time, labelling index, cell loss factor | biobasic-survival-tcp, h-bb1-kinetics |
| Mammalian survival curves and the random nature of cell killing (multitarget, D0, Dq, n, Poisson hits) | biobasic-survival-tcp, h-bb1-assay |
| LQ model, α/β, Table 3.1 of α/β values, isoeffect curves, BED | biobasic-survival-tcp, h-bb1-lq (β share, flexure dose, effective curve, own endpoint table); LQ basics and BED/EQD2 formulas cross-referred to rb-five-rs-lq and rb-bed-eqd2 (not repeated) |
| Tumour control probability (Poisson TCP, D10, tumour size, heterogeneity, TCP vs NTCP) | biobasic-survival-tcp, h-bb1-tcp |
| The Rs: repair (Elkind), dose-rate effect, reoxygenation, redistribution (incl. reverse dose-rate effect), repopulation (Hermens-Barendsen), radiosensitivity, reactivation of immunity | Five Rs basics in rb-five-rs-lq (not repeated). New here: biobasic-tissue-fractionation, h-bb3-rs (balance, repopulation hidden by shrinkage, dose rate, inverse dose-rate effect, sixth R); reoxygenation quantified in biobasic-damage-oxygen-death h-bb2-hypfrac. Hyperbaric oxygen and oxygen nanoparticles: cross-referred to tumpath-hypoxia-hif-angiogenesis (nanoparticles left out: preclinical) |
| Modification of dose fractionation: rationale, hypofractionation, SRS/SBRT history, prostate SBRT, hyperfractionation (1.2/1.05 gain, meta-analysis), LDR continuous irradiation | biobasic-tissue-fractionation, h-bb3-rs (b-bb3-hyperfx with our own derivation, b-bb3-doserate) and h-bb3-worked; trials cross-referred to rb-altered-fractionation and sbrt-radiobiology-sites. Left out: Gamma Knife history (in srs-platforms-dose) |

## Drafting notes (builder, 22 Dec 2026)

- Source: licensed Perez 8e chapter 3, read once from Drive; nothing saved. Own words, structure and tables; the α/β table is our own selection of endpoints with rounded ranges and our own "what follows" column, not the book's Table 3.1.
- Book point corrected or reworded: the chapter writes the potential doubling time as "TD = Tc/GF" and a cell loss factor with ϕ > 1 meaning regression; the note uses the standard Steel definitions (Tpot = λTs/LI; φ = 1 - Tpot/Td).
- All numbers computed by script (/tmp/build-biobasic): multitarget S(6 Gy) = 0.071 (approx. 0.073); β share 16.7% and 40%; effective D0 2.885 Gy, D10 6.64 Gy; TCP 10^9 clonogens SF2 0.5: 30 fx 0.931 -> 39.4%, 32 fx 0.233 -> 79.2%, 34 fx 0.058 -> 94.3%; log2 8 = 3, log2 10 = 3.32; Tpot 3.33 d, φ 0.944; serial 1 - 0.99^10 = 9.6%, 1 - 0.99^100 = 63.4%.

## Verify

1. Flexure dose Df about α/β ÷ 10 (Withers' rule, as in the chapter's Figure 3.8 caption).
2. D0 for X-rays "roughly 1 to 2 Gy" for most mammalian cells (Hall and Giaccia).
3. Ranges in b-bb1-ab-endpoint (rounded from the chapter's Table 3.1 and Hall): mucosa/skin 7 to 12+; late skin 2 to 3.5; cord 2 to 5 (cervical lower than lumbar); lung 2 to 4.5; lens 1 to 2; bladder late 5 to 10 (animal); prostate 1.5.
4. Subclinical disease 10^5 to 10^6 cells controlled by 45 to 50 Gy in most patients (Fletcher; Withers).
5. Kinetics table values: Tc 1 to 3 days; Tpot head and neck 2 to 10 days, often 4 to 5; Td about 2 to 3 months; φ often over 70% (Steel 1977; Begg).
6. Begg AC et al. Radiother Oncol 1999;50:13-23: pretreatment Tpot/LI not predictive in about 476 head and neck patients (note says "nearly 500").
7. PET-NECK: Mehanna H et al. N Engl J Med 2016;374:1444-54, PET-CT at 12 weeks.
8. ICMR-NCDIR NCRP report 2020: most head and neck and cervix cancers locally advanced at diagnosis (no percentage given in the note).
9. Withers, Taylor, Maciejewski IJROBP 1988;14:751-9 (FSU model).

## Reviewer check (22 Dec 2026, separate agent)

- Chapter 3 re-read once from Drive (copy deleted). Coverage map checked against the chapter's prose headings: complete; nothing added. No copied sentences, tables or captions found (the α/β table is our own selection; the TCP example uses 10^9 clonogens, not the book's 10^10).
- Every worked number recalculated: multitarget S(6 Gy) 0.0712 (approx. 0.073), Dq 2.08 Gy, q-bb1-dq 3.22 Gy; β share 16.7% and 40%; effective D0 2.885 Gy, D10 6.64 Gy; TCP 39.4/79.2/94.3%; serial 9.6% and 63.4%; Tpot 80 h = 3.33 d, φ 0.944; q-bb1-phi 0.95. All correct.
- Item 1: confirmed by the chapter (Figure 3.8 caption: Df about one tenth of α/β).
- Item 6 (Begg 1999): reworded to what the paper supports, pretreatment Tpot did not significantly predict local control and no kinetic measure was strong enough to select patients; the earlier "Tpot and LI did not predict outcome" overstated LI. Web search was unavailable in this pass (shared budget used up), so the 476-patient figure and LI detail rest on recall; "nearly 500" kept. Web-checked 22 Dec 2026 (below).
- q-bb1-regress stem now states the 3 cm starting size that option D refers to; q-bb1-phi option B explanation corrected (80/4 = 20, the ratio inverted).

## Web check (22 Dec 2026, search restored; separate agent)

- Item 6, Begg 1999: **confirmed** (Radiother Oncol 1999;50:13-23, PMID 10225552): 476 patients from 11 centres;
  Tpot no trend for local control (p 0.8); LI univariate p 0.02, lost in multivariate analysis; "relatively weak
  predictor". The note's wording matches. No edit.
