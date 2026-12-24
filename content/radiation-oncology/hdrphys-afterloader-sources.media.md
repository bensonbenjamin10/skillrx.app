# Media plan: hdrphys-afterloader-sources (topic 1 of 3, chapter 23 The Physics and Dosimetry of High-Dose Rate Brachytherapy, Perez & Brady 8e)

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

- `h-hpa-why`: none. Comparison table carries it.
- `h-hpa-unit`: none placed. Wanted later: a drawn diagram of the afterloader parts (safe, cable reel, stepper motor, indexer, transfer tube, check cable). Vendor photographs show brand names, so we draw our own.
- `h-hpa-sources`: none placed. Wanted later: our own drawing of an Ir-192 and a Co-60 HDR capsule to scale. The CC BY Co-60 cervix isodose plan is already used in ph-bt-sources.
- `h-hpa-room`: none. Wanted later: a drawn floor plan of an HDR suite with maze, monitor, door interlock and emergency container.

## Drafting notes (builder, 22 Dec 2026)

- Source: licensed Perez 8e ch 23 read once from Drive; own words, own tables. Cross-refers ph-hdr-safety, ph-bt-sources, ph-tg43, rb-bed-eqd2, iort-technique-tolerance rather than repeating them.
- Where the 8e and newer practice differ: the 8e says "usual criterion 2 mm" for source position; we use 1 mm (US regulation and AAPM MPPG 13.a) in topic 2.

## Verify

1. ICRU 38 HDR threshold above 12 Gy/h at the dose specification point.
2. Co-60 HDR source: about 74 GBq (2 Ci), S_K about 22,000 U (air kerma rate constant about 0.306 µGy m² h⁻¹ MBq⁻¹); Λ about 1.09 cGy h⁻¹ U⁻¹ (Granero 2007 consensus for the common Co-60 model). Ir-192 Λ about 1.11.
3. Dose rate at 1 cm: Ir-192 40,000-48,000 U gives about 7.4-8.9 Gy/min; Co-60 22,000 U about 4 Gy/min (computed).
4. Tenth-value layers (broad beam): Ir-192 lead about 1.6 cm and concrete about 15 cm (as the 8e gives); Co-60 lead about 4 cm, concrete about 22 cm (NCRP 151 tables). Check against NCRP 151.
5. Co-60 radial dose function falls slowly with distance; Co-60 gives more dose far from the implant than Ir-192 (Strohmaier and Zwierzchowski 2011). Check the distance at which the difference becomes noticeable (we do not give one).
6. Tungsten applicator shields far less effective with Co-60 (physics reasoning from TVLs; check for a published applicator study).
7. Dwell time range up to several hundred seconds in about 0.1 s steps; step sizes 1 to 10 mm; channel counts vary (not given).
8. Transit dose "usually small" (TG-59 discusses it); no number given on purpose.
9. US public limit 1 mSv/year and 0.02 mSv in any one hour in unrestricted areas (10 CFR 20.1301).
10. Typical Ir-192 room about 50 cm concrete or about 5 cm lead (8e); our worked estimate (32 cm concrete Ir, 40 cm Co) is labelled a teaching estimate.
11. Fractions: 4-6 with re-insertion, 3-4 small volumes; at least 6 h between twice-daily fractions (ABS).
12. India: AERB procurement permission for each Ir-192 source; Co-60 replaced about every 5 years. No Indian outcome claim made.
13. Tandem diameter about 3 mm HDR versus about 7 mm LDR (8e).

## Reviewer check (22 Dec 2026, independent reviewer; chapter re-read once from Drive)

- Coverage map checked against the chapter's sub-headings: complete; nothing added.
- Co-60 TVLs confirmed: IAEA Safety Reports Series 47, Table 4: Co-60 concrete 218 mm, lead 41 mm (broad beam). Ir-192 lead 1.6 cm and concrete 15 cm as the 8e gives. Lead TVL ratio 41 ÷ 16 ≈ 2.6, so "about 2.5 times" stands.
- Co-60 Λ: Granero 2007 1.087; AAPM/ESTRO HEBD consensus (Perez-Calatayud 2012) 1.092 cGy h⁻¹ U⁻¹ for the BEBIG Co0.A86 (CLRP database). "About 1.09" stands; q-hpa-rate now cites the consensus report. 74 GBq × 0.306 µGy m² h⁻¹ MBq⁻¹ ≈ 22,600 U, so "about 22,000 U" stands. Ir-192 consensus Λ 1.100-1.117 by model: "about 1.11" stands.
- Arithmetic redone: dose rates (7.4-8.9 Gy/min Ir, 4.0 Gy/min Co), 30-day decay (24.6% Ir, 1.1% Co), shielding estimate (2.1 TVL ≈ 32 cm Ir; 1.8 TVL ≈ 40 cm Co), 4 × 7 Gy ≈ 39.7 Gy EQD2(10).
- Removed: drive cable "about 1.5 m long" (not in the 8e, not verifiable; the 1,500 mm figure is a treatment distance, not the cable length).
- 8e gives "five or six" fractions with re-insertion and 8-12 with the applicator left in; "four to six" kept (ABS 2012 cervix schedules include 4 fractions).
