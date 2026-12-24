# Media plan: hdrphys-qa-emergencies (topic 2 of 3, chapter 23 The Physics and Dosimetry of High-Dose Rate Brachytherapy, Perez & Brady 8e)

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

1 picture placed.

- `h-hpq-team`: none. Lists carry it.
- `h-hpq-daily`: none placed. Wanted later: a CC BY photograph of a source-position ruler under the camera (vendor-neutral), or our own drawing.
- `h-hpq-commission`: b-hpq-ovoid-image, radiochromic film commissioning of curved ovoid channels, measured against library dwell positions (JACMP 2026, CC BY).
- `h-hpq-emergency`: none. The algorithm carries it; a drawn emergency-kit layout could follow.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| hdr-ovoid-dwell-film-commissioning | https://pmc-oa-opendata.s3.amazonaws.com/PMC13722779.1/ACM2-27-e70887-g003.webp | Measured versus vendor library dwell positions in 22 mm and 26 mm lunar ovoids on radiochromic film (Figure 4) | Figure: J Appl Clin Med Phys 2026;27(11):e70887, CC BY 4.0, via PMC | e85ac9c59d4e858464263e727575232de0ac5cb193eccf8de7140e11da76bbdf |

Licence checked in PMC13722779.1.json: license_code "CC BY". 600 × 719 px (long side 719). No brand name or face visible. The file is WebP; convert at import if the library needs JPEG/PNG (hash is of the original download).

## Drafting notes (builder, 22 Dec 2026)

- Cross-refers ph-hdr-safety for the basic stuck-source steps, dose limits and AERB licensing, and ph-bt-sources for calibration; this note adds the daily sequence, the dosimetric checks, timer linearity, applicator commissioning and the emergency decisions.
- 8e versus newer: source-position tolerance 2 mm in the 8e, 1 mm used here (US 10 CFR 35 spot-check rule; AAPM MPPG 13.a 2023). The 8e notes AAPM TG-236 (image-based cervix HDR) as under review; not cited, since we could not confirm publication.

## Verify

1. AAPM MPPG 13.a, HDR brachytherapy part A (JACMP 2023): roles and QA restated; check that it states the 1 mm position tolerance.
2. US requirement that the authorised user and physicist be present (10 CFR 35.615).
3. Door-interrupt retraction "within seconds" (8e gives a number; we give none).
4. DeWerd well-chamber insert: about 3.5% per mm at the band edge.
5. Daily reading within 1% of decay-corrected baseline; strength agreement within 0.5% across four systems (8e figures).
6. Timer linearity: rates within 0.5% (8e). Worked example numbers are invented for teaching and labelled as an example.
7. Well-chamber calibration standard uncertainty about 2% (k = 1).
8. Hellebust 2010 and Tanderup 2008: about 5% change in OAR D2cm³ per mm of AP applicator shift. Check the exact figure.
9. Ring channel: cable runs along the outer wall, positions differ by millimetres from a nominal model (Hellebust 2010; ring commissioning studies).
10. AERB emergency requirements (emergency plan, RSO, tools, drills, reporting) as written in the SC-1 code; wording is general on purpose.
11. Staff dose arithmetic: 40,000 U = 40 mGy/h in air at 1 m (computed).
12. Picture caption: describes the comparison; no claim about the size of the measured differences.

## Reviewer check (22 Dec 2026, independent reviewer; chapter re-read once from Drive)

- Coverage map checked against the chapter: complete.
- D2cm³ per mm (Verify 8): corrected. Tanderup et al., Radiother Oncol 2008 ("Consequences of random and systematic reconstruction uncertainties..."): mean DVH-parameter change 5-6% per mm of anterior-posterior applicator shift for rectum and bladder, under 4% per mm in other directions. b-hpq-mm and c-hpq-mm now say "about 5 to 6%" and name Tanderup 2008 (the figure is cited in Hellebust 2010, not first reported there).
- 1 mm source position: confirmed in the 8e figure caption as the US regulatory tolerance (10 CFR 35.633); 8e text gives 2 mm as the "usual criterion". Note keeps 1 mm.
- DeWerd insert 3.5%/mm, 1% daily, 0.5% four-system agreement, 0.5% linearity, 2% (k = 1) calibration: all as the 8e.
- Emergency steps checked step by step against the 8e, ph-hdr-safety and brachyphys-radiobiology-protection: order is the same (console stop, in-room stop, crank, applicator out whole into the container, patient out, survey, report). Safety fixes: staff-dose block said 2 minutes "at arm's length" costs 1-2 mGy; at 0.5 m it is about 5 mGy, so now 1.3 mGy at 1 m, four times at 0.5 m, and a warning that hands at 10 cm get about 70 mGy/min (grip away from the source end, use forceps); "do not hesitate to go in" replaced by "go in at once, with a survey meter, body away from the applicator". The cable-cut branch now says what the 8e describes (unit fallen on a person, source near, not inside anyone) and "never through the capsule". The source-in-patient branch adds noting every time for the dose estimate.
- Arithmetic redone: ruler (0.8 mm), linearity (0.998 nC/s, 0.14 s; 0.996 nC/s, 0.26 s), staff dose (0.67 mGy/min; 1 mGy in 90 s). q-hpq-linear distractor C corrected to 1.008 nC/s ((15.20 + 30.14) ÷ 45).
- Originality: why-whole, cable-cut, timer and daily-intro sentences and q-hpq-lock option B were close to the 8e wording; rewritten.
