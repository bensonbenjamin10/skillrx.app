# Media plan: hdrphys-planning-optimisation (topic 3 of 3, chapter 23 The Physics and Dosimetry of High-Dose Rate Brachytherapy, Perez & Brady 8e)

## Coverage map (Perez & Brady 8e, chapter 23, PDF pages 1740-1792; sub-headings read from the licensed chapter, 22 Dec 2026)

Topics: T1 = hdrphys-afterloader-sources, T2 = hdrphys-qa-emergencies, T3 = hdrphys-planning-optimisation. Existing notes cross-referred by title, not repeated: "HDR afterloading: quality assurance, radiation protection and emergencies" (ph-hdr-safety), "Brachytherapy sources, source strength and calibration" (ph-bt-sources), "The TG-43 dose formalism, dose-rate classes and implant systems" (ph-tg43).

| Chapter sub-heading | Where it is taught |
|---|---|
| Nature of HDR brachytherapy (history, stepping source) | T1 `h-hpa-why` b-hpa-history |
| Advantages (uniformity, optimisation, stability, normal-tissue displacement, outpatient, small size, no delays, intraoperative, staff safety) | T1 b-hpa-gains |
| Disadvantages (radiobiology, error hazard, stuck source, personnel, economics) | T1 b-hpa-costs (US dollar cost figure left out: dated, US-only) |
| HDR fractionation | T1 b-hpa-fractions, b-hpa-sum-trap (BED arithmetic cross-referred to rb-bed-eqd2) |
| High-dose rate devices: remote afterloaders | T1 `h-hpa-unit` b-hpa-parts, b-hpa-run, b-hpa-stepping (vendor model list left out: commercial, changes yearly) |
| Sources (construction, Ir-192, Co-60) | T1 `h-hpa-sources` b-hpa-capsule, b-hpa-compare, b-hpa-equiv, India block |
| Applicators | T2 `h-hpq-commission` b-hpq-applicator, image, b-hpq-ring-trap |
| Operation: personnel roles; daily QA; treatment planning calculation; QA on the plan; delivery | T2 `h-hpq-team` b-hpq-roles, b-hpq-independent (US state rules on who may operate the console left out: US-only) |
| Normal procedures (Y and S tubes, stepping direction, encoder, opto pair, emergency motor, check cable) | T1 b-hpa-parts, b-hpa-run, b-hpa-stepping |
| Emergency procedures: door interlock, emergency switches, crank, emergency service instruments, cutting the cable | T2 `h-hpq-emergency` (algorithm, b-hpq-why-whole, b-hpq-cut, b-hpq-kit); basics in ph-hdr-safety |
| Facility design (limits, TVLs, room size, imaging, adjacent linac, monitoring) | T1 `h-hpa-room` |
| QA of a remote afterloading unit (acceptance, commissioning, periodic) | T2 `h-hpq-daily`, `h-hpq-commission` |
| Daily QA: safety checks (room monitoring, survey meter, tube lock, applicator attachment, door, source-out lights, door interrupt, emergency stop, interrupt, timer) | T2 b-hpq-daily-table |
| Daily QA: dosimetry (source position, dose consistency, source strength value) | T2 b-hpq-position, b-hpq-timer-daily, b-hpq-agree, b-hpq-date-trap |
| Initial checks at source change: batteries, calibration, timer linearity, data entry | T2 b-hpq-exchange, b-hpq-linearity (calibration detail in ph-bt-sources) |
| Checks preceding treatment | T2 b-hpq-before; T1 b-hpa-batch-trap |
| Checks after treatment | T2 b-hpq-after |
| Dosimetry and treatment planning: time course | T3 `h-hpo-wait` b-hpo-order |
| Differences between LDR and HDR planning | T3 b-hpo-three |
| Optimisation and objective functions | T3 `h-hpo-methods` b-hpo-what, b-hpo-of |
| Stochastic (simulated annealing, genetic), geometric (distance, volume), analytic point optimisation, graphical, MCO | T3 b-hpo-table, b-hpo-pitfall, b-hpo-local, b-hpo-modulation, b-hpo-graph-trap (fitting-function and Newton-method speed-ups left out: solver internals, no clinical decision depends on them) |
| Evaluation of dose distributions (coverage, HDV, DNR, DHI, CN/COIN, MSD, OAR) | T3 `h-hpo-metrics` |
| Quality control of the treatment plan | T3 `h-hpo-check` |
| Disease sites: cervix, prostate, breast | T3 `h-hpo-sites` (clinical doses cross-referred to cx-brachytherapy, prostlr-brachytherapy, brest-nodal-partial) |
| Acknowledgments, references | left out |

Added beyond the chapter (newer sources): AAPM MPPG 13.a (2023), GEC-ESTRO applicator commissioning (Hellebust 2010), IPSA and HIPO by name, TG-186 model-based dose calculation, Indian Co-60 logistics and AERB emergency requirements, a worked shielding estimate, timer-linearity and ruler worked examples.

## Media per section

0 pictures placed.

- `h-hpo-wait`: none. Text only.
- `h-hpo-methods`: none placed. Wanted later: a CC BY figure comparing dwell-time patterns and isodoses for geometric, point and inverse optimisation on one implant (searched Europe PMC for IPSA/HIPO figures; the search timed out).
- `h-hpo-metrics`: none. Wanted later: our own DVH sketch marking V100, V150, V200 and D90.
- `h-hpo-check`: none. Wanted later: our own drawn TRAK-versus-volume check curve.
- `h-hpo-sites`: none. Cervix images are in cx-brachytherapy and ph-bt-sources.

## Drafting notes (builder, 22 Dec 2026)

- 8e versus newer: MCO described as research-only in the 8e; we say so and tell the reader to check their own system. The 8e writes DHI as a difference (V150 − V100); we use the normalised form (V100 − V150) ÷ V100 used in trials and planning systems, and say so in b-hpo-dhi-note.
- The 8e's old cervix rule (rectum under 70% of point A) is not repeated; EMBRACE II D2cm³ limits live in cx-brachytherapy.

## Verify

1. IPSA: Lessard E, Pouliot J, Med Phys 2001. HIPO: Lahanas M, Baltas D, Zamboglou N, Med Phys 2003 (check year and whether HIPO's catheter search is "genetic").
2. Geometric optimisation: Edmundson GK 1990 (check citation).
3. COIN: Baltas D et al. IJROBP 1998. DHI: Wu A et al. Med Phys 1988. DNR: Saw CB and Suntharalingam N.
4. DHI aim about 0.75 for interstitial APBI (NSABP B-39/RTOG 0413 protocol). Check.
5. Maximum significant dose: under about 150%; about 125% for implants over about 30 cm³ (8e, citing older literature).
6. ICRU 58 (1997) interstitial reporting: mean central dose, high- and low-dose volumes.
7. US medical event (10 CFR 35.3045): total dose differs by 20% or more, or a single fraction by 50% or more.
8. Volume-based plan check by Das and colleagues (TRAK per unit dose versus prescription-isodose volume). Check citation details.
9. TG-43 overestimates skin dose near an air boundary in breast brachytherapy (TG-186 and published balloon studies); size not given on purpose.
10. LDR cervix applicators moved about 2 cm over the treatment (King et al., as cited in the 8e); HDR a few mm.
11. ICRU 38 bladder point underestimates the bladder maximum (8e: maximum 2-4 cm cranial and 2-4 times the point dose); we give no number.
12. Prostate α/β about 1.5 Gy; caudal needle displacement between fractions "several millimetres or more". Check against Hoskin 2013 / published displacement series.
13. India block: standard library plans and radiograph-based planning in busy Indian centres; GCIG practice survey (Viswanathan 2012) cited for the international picture. No Indian percentage given.

## Reviewer check (22 Dec 2026, independent reviewer; chapter re-read once from Drive)

- Coverage map checked against the chapter: complete.
- HIPO origin (Verify 1): corrected. HIPO is Karabis A, Giannouli S, Baltas D, Radiother Oncol 2005;76(Suppl 2):S29 (cited as the origin in later HIPO evaluations, e.g. PMC7207228). It optimises dwell times with a deterministic gradient method on dose-volume objectives, with a dwell-time gradient restriction, and uses simulated annealing (not a genetic algorithm) for catheter positions (Pokharel, JACMP 2013). Lahanas, Baltas, Zamboglou wrote the earlier multiobjective genetic (1999) and hybrid evolutionary (2003) work, not HIPO. Table row, c-hpo-ipsa and summary fixed.
- Geometric distance versus volume: the 8e (and Edmundson's method as described elsewhere) say volume optimisation leaves out dwells on the same catheter and distance optimisation includes all; table and card agree.
- DHI 0.75 (Verify 4): confirmed. NSABP B-39/RTOG 0413 interstitial implants required DHI ≥ 0.75 (as cited in J Contemp Brachytherapy, treatment planning review for multicatheter breast brachytherapy). GEC-ESTRO APBI trial used DNR < 0.35; added to b-hpo-dhi-note.
- MSD (Verify 5): under 150%, about 125% above 30 cm³, is the 8e's figure, citing Thomadsen et al. 1990 (template loadings). Primary not found online; kept as "a long-standing rule of thumb".
- US medical event 20% total / 50% single fraction (10 CFR 35.3045): confirmed. HDR applicator movement up to 0.3 cm and LDR about 2 cm (King 1992) as the 8e. Prostate α/β "about 1.5, perhaps lower" agrees with the 8e (as low as 1.2).
- Arithmetic redone: COIN 0.72; DHI 0.70, DNR 0.30.
- Originality: b-hpo-three, b-hpo-local and b-hpo-modulation sentences were close to the 8e wording; rewritten.
