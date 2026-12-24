# Media plan: electron-bolus-shielding (topic 2 of 3, chapter 9 Electron-Beam Therapy Dosimetry, Treatment Planning, and Techniques, Perez & Brady 8e)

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

1 picture placed.

- `h-eb-surface`: none placed. Wanted later: our own sketch of hot and cold streaks under a stepped surface and a tapered bolus edge.
- `h-eb-inside`: none placed. Wanted later: a CC BY chest wall plan with and without lung density correction.
- `h-eb-shape`: none placed. Wanted later: our own drawing of skin collimation under an applicator.
- `h-eb-bolus`: b-eb-cw-image (IM-BECT chest wall plan, JACMP 2021, CC BY 4.0).
- `h-eb-internal`: none placed. Wanted later: a drawing of a coated intraoral stent with backscatter zone.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| electron-chestwall-bect-plan | https://pmc-oa-opendata.s3.amazonaws.com/PMC8504596.1/ACM2-22-8-g006.jpg | Chest wall plan with custom electron bolus and intensity modulation (Figure 5) | Scan: J Appl Clin Med Phys 2021;22(10):8-21, CC BY 4.0, via PMC | 5ff7fd5a05ebe5057ff13c204b3ca69b939093fda21aab83e6b20b59096bc533 |

Licence checked from the S3 JSON (license_code "CC BY"); 709 × 790 px; no faces or brand names; looked at before choosing. The PMC figure numbering differs from the S3 file numbering (Figure 5 is file g006).

## Verify

1. Partial square-edged bolus hot or cold spots up to about 20%; 45 degree taper (8e, Hogstrom 1991).
2. Ear canal hot spot about 160% removed by saline bolus (Morrison 1995 IJROBP 33:479).
3. Obliquity significant beyond about 30 degrees (8e; Ekstrand and Dixon 1982).
4. Lung range 3 to 4 times; 9 to 12 MeV adds about 1.5 cm tissue (8e).
5. Bone: backscatter about 5%, within bone about 7% (Shiu and Hogstrom 1991).
6. Lead mm = E/2 + 1; Lipowitz ×1.2; 13 mm for 20 MeV (8e).
7. Scatter plate 0.125 to 0.25 inch acrylic (3.2 to 6.4 mm) (8e).
8. Kilovoltage lead eye shield passes about 50% at 6 MeV; tungsten stops to 9 MeV (Shiu 1996). Tungsten density 19.3, lead 11.3 g/cm³. **Web check 22 Dec 2026:** lead density not web-checked (budget ran out); 11.3 g/cm³ is a rounding of the 11.35 used in photon-2d-planning-junctions.
9. Backscatter 20% at 20 MeV to 60% at 4 MeV; half-value coating 1 cm at 10 MeV to 0.5 cm at 3 MeV (8e citing Klevenhagen 1982, Lambert 1982).
10. McDermott PN, J Appl Clin Med Phys 2024;25(3):e14196: TG-25 lead and coating thicknesses conservative.
11. 3D-printed bolus print time 4 to 24 hours (8e, Burleson 2015, Canters 2016).
12. IM-BECT: Hogstrom group, J Appl Clin Med Phys 2021;22(10):8-21 (PMC8504596).

## Review (independent reviewer, 22 Dec 2026)

Web search was unavailable for this review (the shared search budget was used up), so nothing below was checked on the web. "Unchecked" means exactly that; "chapter" means checked against the licensed 8e chapter read on 22 Dec 2026; arithmetic was redone by hand.

Fixes made:
- b-eb-backscatter and b-eb-shield-table: "two half-value thicknesses, roughly 0.5 to 1 cm" mixed up one HVL with two. One HVL is about 0.5 cm at 3 MeV to 1 cm at 10 MeV (chapter, Lambert and Klevenhagen 1982), so two are about 1 to 2 cm. Corrected.
- b-eb-lung and q-eb-lung: both repeated the chapter's own two examples (9 → 12 MeV; a 10 MeV chest wall on a 12 MeV machine with 1 cm bolus). Rewritten with our own numbers: about 0.5 cm of range per surplus MeV (1.5 to 2 cm in lung); a 13 MeV chest wall on a 12/16 MeV machine, 16 MeV with 1.5 cm bolus (16 − 3 = 13). Same ids.
- b-eb-bolus-pair and q-eb-bolus: with the notes' own E ÷ 3.3 rule, 9 MeV under 1 cm bolus gives R90 about 1.7 cm, which does not cover a 1.8 cm target. Target changed to 1.6 cm and R90 to about 1.7 cm (2 cm on some machines, as the chapter's sample table shows). 12 MeV R90 now about 3.6 cm; 6 MeV with 1.5 cm bolus about 0.3 cm.

Arithmetic confirmed: lead 15 MeV 8.5 mm, alloy 10.2 mm; 16 MeV 9 mm lead, 10.8 mm alloy (q-eb-lead key C); 20 MeV alloy 13.2 mm; internal shield 9 − 2 × 1.5 = 6 MeV, 3 mm lead; 40% of 50 Gy = 20 Gy.

Verify list status:
1. Square-edged bolus up to 20%; 45 degree taper: chapter.
2. Ear canal about 160% removed by saline bolus (Morrison 1995 IJROBP 33(2):479-483): chapter.
3. Obliquity significant beyond 30 degrees (Ekstrand and Dixon, Med Phys 1982;9(2):276-278): chapter.
4. Lung range 3 to 4 times: chapter. The 9 to 12 MeV example was replaced (see above).
5. Bone: backscatter up to 5%, inside bone about 7%: chapter.
6. Lead E/2 + 1 mm; alloy ×1.2; at least 13 mm for 20 MeV: chapter.
7. Scatter plate 0.125 to 0.25 inch PMMA: chapter.
8. Kilovoltage lead shield passes about 50% at 6 MeV; enamel-coated tungsten stops up to 9 MeV (Shiu 1996 IJROBP 35(3):599-604): chapter. Densities: chapter gives tungsten 19.3 g/cm³, lead 11.5 (note uses the handbook 11.3; both round to "about 11"; unchecked on the web).
9. Backscatter 20% (20 MeV) to 60% (4 MeV); HVL 1 cm at 10 MeV to 0.5 cm at 3 MeV: chapter. Coating wording corrected (above).
10. McDermott PN, J Appl Clin Med Phys 2024;25(3):e14196: chapter reference list.
11. 3D-printed bolus 4 to 24 hours, longer after a failed print: chapter.
12. IM-BECT, J Appl Clin Med Phys 2021;22(10):8-21, doi 10.1002/acm2.13386 (PMC8504596): confirmed from the PMC S3 metadata; licence CC BY; S3 file g006 is labelled FIGURE 5 in the article XML.

Picture: re-downloaded, sha256 5ff7fd5a… matches, 709 × 790 px, chest wall CT views and DVH only; no face, name or brand. Kept.
