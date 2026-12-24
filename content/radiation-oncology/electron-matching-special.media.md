# Media plan: electron-matching-special (topic 3 of 3, chapter 9 Electron-Beam Therapy Dosimetry, Treatment Planning, and Techniques, Perez & Brady 8e)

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

0 pictures placed (1 removed in review).

- `h-em-uses`: none. The uses table carries it.
- `h-em-match`: none placed. Wanted later: our own drawing of the three abutment geometries (common edge, parallel, converging) and an electron-photon junction isodose sketch.
- `h-em-skin`: none placed. The dual-field TSET dose-map picture (JACMP 2026) was removed in review (see Review below). A TSET clinical photo already sits in cutlym-mf-staging-tsebt. Wanted later: our own drawing of the Stanford set-up (two angled fields, screen, six positions).
- `h-em-special`: none placed. Wanted later: a CC BY electron arc chest wall plan or an IOERT cone isodose atlas figure.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| ~~tset-dual-field-dose-maps~~ REMOVED IN REVIEW, do not import | https://pmc-oa-opendata.s3.amazonaws.com/PMC13338102.1/ACM2-27-e70690-g006.jpg | Paired dual-field total skin electron dose maps on a 3D body scan (Figure 6) | Diagram: J Appl Clin Med Phys 2026;27(7):e70690, CC BY 4.0, via PMC | ece435536c4b2e5a0ab765b788e4bd352347671e0f352b4bfc8f27b7f2c0849a |

Licence checked from the S3 JSON (license_code "CC BY"); 700 × 791 px; faces are masked in the source; an unclothed body surface render with no photographic detail. Reviewer: confirm this is acceptable for sign-off, or drop it.

## Verify

1. Stanford technique: 3 to 4 m, dual fields angled above and below horizontal, six positions, acrylic screen (AAPM Report 23; aligned with cutlym-mf-staging-tsebt b-ts-technique).
2. TSET set-up effort about 100 hours (8e: 105 hours, citing the Abt Study round II, Mills MD, J Am Coll Radiol 2005;2(9):782-789; dated).
3. Total scalp (Tung 1993): 3 mm overlap, 1 cm shift halfway, junction about 0.5 cm inside inner table, 6 mm wax bolus.
4. Total limb (Wooden 1996): six 5 MeV fields, 9 cm calf, maximum 2.55 × given dose, 90% at 8 to 10 mm vs 15 mm, surface 90% or more.
5. Electron arc: insert 5 to 6 cm at isocentre, rotate 15 degrees past skin collimation, commissioning 4 to 6 weeks (8e).
6. IOERT bevel: 12 MeV 12 cm cone, 90% depth 3.6 cm at 0 degrees vs 3.0 cm at 30 degrees (Nyerick 1991, as cited by 8e).
7. Electron-photon junction: hot on photon side, cold on electron side (Johnson and Khan 1994; Khan textbook). **Web check 22 Dec 2026:** citation title seen only in a search listing (experts.umn.edu, Johnson and Khan, abutting extended-SSD electron fields with photons); the hot photon side, cold electron side direction not confirmed on the web.
8. Photon MLC for electrons needs SSD about 70 cm (Klein 1996); leaf scatter up to 20% (Lee 2000).
9. Severin 2003 IJROBP 55:633 (partially wide tangents vs photon-electron).
10. Mills 1987 IJROBP 13:1571 (13 MeV electron field between split cobalt fields).
11. India: Trivedi G et al. J Cancer Res Ther 2024;20(1):389-95 and Parida DK, Barik SK. J Cancer Res Ther 2023;19:1419-22 (copied from cutlym-mf-staging-tsebt India block; check both). **Web check 22 Dec 2026:** Parida 2023 not confirmed, so removed from b-em-india sources with its sentence on Indian follow-up reports. Trivedi 2024 not re-checked.
12. Whole-scalp VMAT and helical tomotherapy as current alternatives (multiple dosimetric series; name one in review). **Web check 22 Dec 2026:** not confirmed; b-em-india now says "some departments" and p-em-6 "now an option".

## Review (independent reviewer, 22 Dec 2026)

Web search was unavailable for this review (the shared search budget was used up), so nothing below was checked on the web. "Unchecked" means exactly that; "chapter" means checked against the licensed 8e chapter read on 22 Dec 2026; arithmetic was redone by hand.

Picture removed: b-em-tset-image (tset-dual-field-dose-maps). Looked at full size: twelve renders of a 3D optical surface scan of one real, unclothed person (breasts, buttocks and body shape visible, hair in a bun). The face is covered by a small black box only in the views that face the camera; the profile and back views are unmasked and show the head, hair and ears. A real body scan with only partial masking is identifying for a learner-facing note, so the block was removed and the row above struck through. The image-register row (if any) was not edited: the content head should mark it dropped.

Arithmetic confirmed: limb 2.5 times (chapter figure: 2.55); bevel 3.6 → 3.0 cm at 30 degrees (0.6 cm, "about half a centimetre"); scalp 3 mm overlap, 1 cm shift, 6 mm wax, junction about 0.5 cm inside the inner table.

Verify list status:
1. Stanford technique: 3 to 4 m, angled fields abutted at the 50% off-axis ratio, six positions, plastic screen: chapter.
2. TSET set-up 105 hours: chapter, which cites the Abt study (Mills 2005), not a 1998 ACMP survey; Verify line corrected. Block wording ("about 100 hours", "an older survey") is fine.
3. Total scalp (Tung 1993 IJROBP 27(1):153-160): chapter.
4. Total limb (Wooden 1996 Med Dosim 21(4):211-218): chapter.
5. Electron arc: 5 to 6 cm insert, 15 degrees beyond, commissioning 4 to 6 weeks: chapter.
6. IOERT bevel (Nyerick 1991 IJROBP 21(2):501-510): chapter.
7. Electron-photon junction (Johnson and Khan 1994 IJROBP 28(3):741-747): chapter citation; the hot photon side, cold electron side direction is standard teaching, not stated in words by the chapter; unchecked on the web.
8. Photon MLC needs SSD about 70 cm (Klein); leaf scatter up to 20% (Lee): chapter.
9. Severin 2003 IJROBP 55(3):633-644: chapter.
10. Mills 1987 IJROBP 13(10):1571-1575 (13 MeV field between split cobalt fields): chapter.
11. India: Trivedi G, Oinam AS, Yadav BS et al. J Cancer Res Ther 2024;20(1):389-95 (PGIMER Chandigarh) was confirmed via Europe PMC by the cutlym-mf-staging-tsebt reviewer; not re-checked here. Parida DK, Barik SK. J Cancer Res Ther 2023;19:1419-22 (AIIMS Bhubaneswar per that review): title, pages and content unchecked.
12. Whole-scalp VMAT and helical tomotherapy as current alternatives: unchecked; no series named.
