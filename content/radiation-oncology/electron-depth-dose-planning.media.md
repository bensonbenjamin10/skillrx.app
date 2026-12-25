# Media plan: electron-depth-dose-planning (topic 1 of 3, chapter 9 Electron-Beam Therapy Dosimetry, Treatment Planning, and Techniques, Perez & Brady 8e)

## Coverage map (Perez & Brady 8e, chapter 9, PDF pages 856-939; sub-headings read from the licensed chapter, 22 Dec 2026)

Topics: T1 = electron-depth-dose-planning, T2 = electron-bolus-shielding, T3 = electron-matching-special. Cross-referred by exact title, not repeated: "Skin radiation technique (kilovoltage, electrons, bolus, moulds), Merkel cell carcinoma and melanoma"; "Mycosis fungoides and Sézary syndrome: TNMB staging, local radiation (8 Gy and 24 Gy) and total skin electron beam therapy (12 Gy versus 36 Gy)" (cutlym-mf-staging-tsebt); "Intraoperative radiotherapy: biology, electrons, HDR and low-kV methods, tolerance and dose"; "Comprehensive chest wall and nodal radiation: technique, and locoregional recurrence with re-irradiation"; "Breast radiation: the axilla, regional nodal irradiation and partial-breast irradiation"; "QA programmes in radiotherapy: TG-142 machine QA, TG-100 FMEA, chart checks, peer review and AERB rules"; "Brachytherapy sources, source strength and calibration" (ph-bt-sources); "The TG-43 dose formalism, dose-rate classes and implant systems" (ph-tg43). cutlym-cd30-bcell uses local electron fields too; its doses are not repeated here.

| Chapter sub-heading | Where it is taught |
|---|---|
| Introduction: why electrons, clinical sites, three technology advances (CT planning, pencil-beam algorithm, dual-foil beams) | T1 `h-ed-curve` b-ed-why; T3 `h-em-uses` b-em-uses, b-em-today (history of Fletcher and Tapley quotations left out: history) |
| Dose distribution in water: depth dose (energy dependence, surface dose, R90, Rp, Dx, dmax) | T1 b-ed-parts, b-ed-rules (vendor table 9.1 values left out: machine-specific; replaced by our own rule-of-thumb table) |
| Depth dose: field-size dependence, SSD dependence, rectangular fields (square-root method), circular cones, irregular inserts, small fields | T1 b-ed-fieldsize, b-ed-ssd, b-ed-shape-table |
| Off-axis dose: flatness, symmetry, TG-25 evaluation, TG-142 and MPPG 8.b, penumbra | T1 `h-ed-profile` b-ed-oar, b-ed-penumbra |
| Isodose plots | T1 b-ed-bulge, b-ed-shape-table |
| Dose in the heterogeneous patient (overview) | T2 b-eb-ideal |
| Irregular surfaces: oblique incidence, stepped surfaces, tapered bolus, nose, ear canal, surgical voids | T2 `h-eb-surface` b-eb-oblique, b-eb-step, b-eb-hetero-table |
| Air cavities | T2 b-eb-air |
| Lung | T2 b-eb-lung, b-eb-trap; T1 lesson b-ed-lesson |
| Bone | T2 b-eb-bone |
| Dose prescription (given dose, 90%, not to a point) | T1 b-ed-rx |
| Calculation of monitor units (output, square-root output, equivalent square limit, extended SSD: air-gap and effective-source methods) | T1 b-ed-mu, b-ed-ext, b-ed-mu-example |
| Calculation of dose in patient: standards (3D, heterogeneity, accuracy 4%/2 mm) | T1 b-ed-algo |
| Dose algorithms: PBA, PBRA, Monte Carlo | T1 b-ed-algo, b-ed-algo-table |
| Treatment planning principles (direction, energy, field; uniform region inside 90%) | T1 `h-ed-energy` b-ed-choose |
| Selection of energy (R90 and Rp rules, worked example, confirm on CT, bolus at CT) | T1 b-ed-choose, b-ed-modify, b-ed-lesson (our own case, different numbers from the book's neck example), q-ed-rules |
| Design of electron collimation (lead E/2 + 1 mm, Lipowitz ×1.2, cast for top energy) | T2 `h-eb-shape` b-eb-lead |
| Skin collimation (indications, contact, transmission tables, alternative materials, ~1 cm aperture margin, small-field example, output vs depth-dose rule) | T2 b-eb-skin, b-eb-skin-calc; margin in T1 b-ed-bulge, b-ed-margin (discontinued commercial product name left out) |
| Multileaf collimation of electrons | T2 b-eb-mlc; T3 b-em-mert |
| Bolus: three applications, energy-bolus table, sheet bolus, scatter plate, inverse-square correction, custom bolus (BECT), verification, vendor milling, 3D printing | T2 `h-eb-bolus` b-eb-bolus-jobs, b-eb-bolus-pair, b-eb-bolus-kinds, b-eb-ect, b-eb-cw-image, b-eb-print (book's energy-bolus table not reproduced; principle and one example in our words) |
| Internal shielding: thickness at depth, eye shields (lead x-ray vs tungsten), backscatter 20-60%, coating, recent work on overestimated thickness | T2 `h-eb-internal` b-eb-int-thick, b-eb-eye, b-eb-backscatter, b-eb-shield-table, b-eb-trap2 |
| Field abutment: three criteria, geometries, feathering, gap studies, electron-photon matching | T3 `h-em-match` b-em-criteria, b-em-geom, b-em-ep, b-em-trap |
| Mixed-beam therapy (common volume and abutted; IMC; partially wide tangents; modulated photon-electron; QA) | T3 b-em-mixed, b-em-imn, b-em-mert |
| Specialized electron techniques (definition, resources, referral) | T3 b-em-refer |
| Intracavitary irradiation (intraoral, transvaginal, intraoperative; applicator criteria, docking, manual planning, wall scatter, bevel) | T3 `h-em-special` b-em-cone, b-em-special-table |
| Total scalp irradiation (patched fields, lateral electron-photon technique, MF scalp series) | T3 b-em-scalp (two small unvalidated scalp variants left out: case reports without phantom dosimetry) |
| Total limb irradiation | T3 b-em-limb |
| Total skin irradiation (AAPM Report 23, Stanford technique, underdosed and overdosed regions, resources) | T3 `h-em-skin` b-em-tset, b-em-tset-gaps; doses in cutlym-mf-staging-tsebt |
| Electron arc therapy (indications, three collimation levels, 15 degrees, surface dose, focusing effect, planning, commissioning) | T3 b-em-arc |
| MERT (rationale, obstacles, FLEC, Monte Carlo optimisation, leaf scatter) | T3 b-em-mert (vendor treatment-time claim left out: unverified) |
| Summary | each topic's summary block |
| References | left out |

Added beyond the chapter (newer sources): AAPM TG-70 (2009); TG-51 electron addendum (2024) and TRS-398 Rev. 1 (2024) for calibration and the 0.6 R50 − 0.1 cm reference depth; ICRU 71 reporting; Monte Carlo as today's routine engine; VMAT, tomotherapy and HDR moulds for whole scalp; IMRT replacing posterior-neck strips and most electron arcs; intensity-modulated BECT (2021); chest wall bolus guidance (ESTRO 2021, ASTRO-ASCO-SSO 2025) by cross-reference; Indian TSET commissioning (PGIMER 2024).

### 8e versus newer practice (said in the notes)

- Dose algorithms: the 8e says Monte Carlo is arriving in commercial systems; it is now routine (T1 b-ed-algo).
- Electron arcs: the 8e expected MERT to replace them; photon VMAT has done so in most centres (T3 b-em-arc).
- Total scalp and posterior neck: newer photon techniques (VMAT, tomotherapy, IMRT) now usual (T3 b-em-scalp, b-em-today).
- Calibration: TG-51 addendum and TRS-398 Rev. 1 postdate the chapter (T1 b-ed-calib).

## Media per section

0 pictures placed; one active lesson (b-ed-lesson, the chapter's only lesson).

- `h-ed-curve`: none placed. Wanted later: our own drawn electron PDD curve labelling Ds, R100, R90, R80, R50, Rp and Dx, with a 6 MeV and an 18 MeV curve (the book's figure is not CC BY).
- `h-ed-profile`: none placed. Wanted later: our own isodose sketch of a 12 MeV field showing 90% constriction and 20% bulge.
- `h-ed-energy`: active lesson (chest wall over lung energy choice) carries it.
- `h-ed-dose`: none. The MU table and algorithm table carry it.

## Drafting notes (builder, 22 Dec 2026)

- Own words throughout; the book's vendor table, figures and worked neck example are not reproduced. Our energy rule table and the MU example use illustrative round numbers.
- The skin note (skinrt-technique-merkel-melanoma) teaches the conservative E/4 and E/3 shortcut; b-ed-rules-note explains that it is a deliberate safety margin, so the two notes do not contradict.

## Verify

1. R90 ≈ E/3.2 to 3.3, R80 ≈ E/2.8, Rp ≈ E/2, E0 = 2.33 × R50, 2 MeV/cm (Khan; 8e uses E/3.3 implicitly in its example).
2. Side-scatter equilibrium once field width is about the practical range; 10 × 10 cm suffices to 20 MeV (8e).
3. Surface dose about 75% to 95%; Dx under 5% (8e).
4. TG-142: daily electron output 3%; monthly profile constancy 1%; MPPG 8.b (Krauss 2023) values. Check exact table wording. **Web check 22 Dec 2026:** not fetched (budget ran out). Note softened: electron output is now checked "often" (within about 3%), not "daily"; TG-142 sets the frequency by machine. MPPG 8.b (2023) not confirmed.
5. AAPM TG-51 electron addendum: Muir B et al., Med Phys 2024 (check year and citation). TRS-398 Rev. 1 published 2024. **Web check 22 Dec 2026:** TRS-398 Rev. 1 checked (IAEA 2024, iaea.org/publications/15048). Electron addendum exists as AAPM WGTG51 Report 385 (MD Anderson publication listing; PMID 38980220, 2024); first author not confirmed, so "Muir" was replaced by the report number in the guidelines list.
6. Reference depth 0.6 R50 − 0.1 cm (TG-51 and TRS-398). **Web check 22 Dec 2026:** checked: d_ref = 0.6 R50 − 0.1 cm restated in McDermott, JACMP 2024;25(7):e14339 (PMC11244687).
7. ICRU 71 (2004) asks to report maximum dose and PTV dose range for electrons; check exact reporting requirements. **Web check 22 Dec 2026:** not confirmed (budget ran out); b-ed-rx softened to "good practice, in line with ICRU Report 71".
8. Equivalent square limited to aspect ratio about 2:1 (Biggs 1979, as cited by 8e); square-root method (Mills 1982, Shiu 1994).
9. Algorithm accuracy goal 4% or 2 mm (8e citing TG-53 era sources).
10. India block: calibration traceability to BARC SSDL; AERB QA by certified physicist; Datta 2014 IJROBP 89(3):448-457 (LMIC infrastructure). **Web check 22 Dec 2026:** not confirmed: Datta 2014 title matched an OSTI record (osti.gov/biblio/22420328) but volume and pages were not seen; BARC traceability and AERB QA wording left as is (SC-1 title confirmed on aerb.gov.in).
11. MU example arithmetic: 200/0.9 = 222.2; ÷0.96 = 231.5; (87/97)² = 0.8044; 231.5/0.8044 = 287.8.

## Review (independent reviewer, 22 Dec 2026)

Web search was unavailable for this review (the shared search budget was used up), so nothing below was checked on the web. "Unchecked" means exactly that; "chapter" means checked against the licensed 8e chapter read on 22 Dec 2026; arithmetic was redone by hand.

Fixes made:
- b-ed-calib: the reference depth 0.6 R50 − 0.1 cm is deeper than dmax at high energies, not shallower (20 MeV: R50 about 8.4 cm gives about 4.9 cm, dmax 2 to 3 cm). Corrected; chamber sentence now points to the current protocol text (the 2024 revisions' chamber rules are unchecked).
- q-ed-mu: option B (211 MU) is 200 ÷ 0.95, which forgets the 90% line, not the cut-out factor. Explanation corrected. Key C (200 ÷ 0.855 = 233.9) confirmed.
- q-ed-rules: the stem reused the chapter's own worked example (3 cm neck nodes over the cord). Replaced with our own case: 2.7 cm parasternal recurrence over the heart at 5 cm, so 3.3 × 2.7 ≈ 9 and 2 × 5 = 10 MeV; same id.
- b-ed-lesson: redone with the case's own rule (R90 ≈ E ÷ 3.3): 6 MeV 1.8 cm, 9 MeV 2.7 cm, 12 MeV 3.6 cm (2.6 cm under 1 cm bolus, covers 2.4 cm), 16 MeV 4.8 cm; 9 → 12 MeV adds 1.5 cm of range (Rp 4.5 → 6 cm), not 1.3 cm; 9 MeV with 1 cm bolus leaves 1.7 cm. Step 2 (4.5 − 2.4 ≈ 2 cm; × 3 to 4 in lung = 6 to 8 cm) confirmed. Fallback updated.
- b-ed-rx: the energy-step sentence was close to the chapter's wording; rewritten.
- b-ed-oar: added the vendor specification (symmetry 2%, flatness ±3% main axes, ±4% diagonals; chapter) and the monthly 1% profile review (chapter).

Rules of thumb recalculated (12 MeV): R90 12/3.3 to 12/3.2 = 3.6 to 3.75 cm; R80 12/2.8 = 4.3 cm; R50 12/2.33 = 5.15 cm; Rp 6 cm; 12 − 2 × 2 = 8 MeV at 2 cm; Dx 0.9% at 12 MeV on the chapter's Trilogy table. MU example: 200/0.9 = 222.2; /0.96 = 231.5; 87²/97² = 7569/9409 = 0.8044; 231.5/0.8044 = 287.8. All correct.

Verify list status:
1. Rules of thumb: arithmetic confirmed; E0 = 2.33 × R50 (chapter, table note). Khan wording unchecked.
2. Side-scatter equilibrium, 10 × 10 cm to 20 MeV: chapter.
3. Surface dose 75% to 95%, Dx under 5%: chapter.
4. TG-142 (daily electron output 3%, monthly profile 1%) and MPPG 8.b: unchecked on the web. Monthly 1% profile constancy is stated by the chapter; the daily 3% agrees with qa-tg142-fmea-checks, whose reviewer checked it against Klein 2009.
5. TG-51 electron addendum (Muir et al., Med Phys 2024) and TRS-398 Rev. 1 (IAEA 2024): unchecked (author, year, journal and content not confirmed). Neither is in the chapter.
6. Reference depth 0.6 R50 − 0.1 cm: unchecked on the web; agrees with physdos-dose-calibration.
7. ICRU 71 reporting (maximum dose and PTV dose range): unchecked.
8. Equivalent square to 2:1 (Biggs), square-root method (Mills, Shiu): chapter.
9. Algorithm accuracy 4% or 2 mm: chapter.
10. India block (BARC traceability, AERB QA, Datta 2014 IJROBP 89(3):448-457): unchecked.
11. MU arithmetic: confirmed (above).
