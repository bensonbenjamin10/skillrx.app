# Media plan: protphys-dosimetry-qa (topic 1 of 2, Perez & Brady 8e chapter 11, Physics and Dosimetry of Proton Therapy)

Sized at 2 topics: the chapter is about 16k tokens (under 25k: 1-2 topics). The chapter 20 notes (particle-physics-rbe, particle-delivery-carbon-neutrons, particle-evidence-india) already teach the Bragg peak, SOBP, LET/RBE, accelerators, scattering vs scanning, interplay, SFO/MFO, Monte Carlo and the clinical evidence; these two notes cross-refer to them by exact title and add only dosimetry, calibration, hardware, QA, CT calibration, robust optimisation practice, site beam logic, adaptation and range verification.

## Coverage map (chapter 11 sub-headings, licensed 8e text read 22 Dec 2026; one map for the chapter)

| Chapter sub-heading | Where it is taught |
|---|---|
| Physics of protons: Bethe-Bloch equation and its corrections (shell, density, Barkas, Bloch) | Bragg peak and Bethe-Bloch cross-referred to particle-physics-rbe b-pp-bragg; the correction terms left out (derivation detail; no clinical or exam decision depends on them) |
| Nuclear interactions (elastic, nonelastic, prompt gammas, positron emitters) | protphys-dosimetry-qa b-ppd-interactions; signals used in protphys-range-robust-adaptive b-ppr-range-table |
| Bragg curve, energy-range relation, R90, 70-235/250 MeV | b-ppd-range-table, b-ppd-energy |
| Energy straggling and distal penumbra | b-ppd-straggle |
| Multiple Coulomb scattering, small-field loss of the Bragg peak | b-ppd-interactions, b-ppd-smallfield, b-ppd-small-pearl |
| Dosimetry: Faraday cup, calorimetry, chamber traceability to a primary standard via ADCL/SSDL | `h-ppd-calib`: b-ppd-chain |
| TRS-398 and ICRU 78 calibration equation, kQ by residual range | b-ppd-formula, b-ppd-ref-table; active lesson b-ppd-lesson |
| Recombination in scanned beams; halo, volume averaging; reference field 10 x 10 cm2, 10 cm modulation, Rres 5 cm | b-ppd-ref-table, b-ppd-recomb |
| RBE 1.1, Gy (RBE), variable RBE, dose-rate RBE questions for PBS, biological Monte Carlo | Fixed 1.1 and the calibration consequence in b-ppd-rbe-trap; variable RBE cross-referred to particle-physics-rbe `h-pp-rbe`; dose-rate RBE and TOPAS-nBio microdosimetry left out (research, no clinical use) |
| Uncertainties: cross sections, I-values; systematic vs random (Table 11.1) | protphys-range-robust-adaptive b-ppr-sysrand, b-ppr-error-table (our own table, with a remedy column), b-ppr-hlut-practice (I-values) |
| Robustness methods: multiple beams vs integral dose; single beam for sacral sarcoma and eye | b-ppr-beams |
| Margins, distal vs lateral, smearing | b-ppr-margins |
| Robust optimisation; failure for non-normal, patient-specific errors; clinical choices | b-ppr-ro, b-ppr-robust-table, b-ppr-limits, b-ppr-robust-pearl |
| Adaptive proton therapy, PSI | b-ppr-adapt |
| Treatment planning and delivery: scattered beams (scatterers, apertures, modulation wheel, ESS) | Cross-referred to particle-delivery-carbon-neutrons `h-pd-delivery`; hardware detail in protphys-dosimetry-qa b-ppd-scatter-hw |
| Scanned beams, apertures for shallow targets, benefits list, robustness of scanning | particle-delivery b-pd-pbs and b-pd-aperture-pearl; nozzle parts in b-ppd-nozzle-table |
| Beam generation: cyclotrons, synchrocyclotrons, ESS, synchrotrons, duty cycle, shielding and cost | particle-delivery b-pd-accel-table; dosimetric consequences in b-ppd-path, b-ppd-time; linac, dielectric-wall and laser accelerators left out (not clinical) |
| Site-specific planning: ocular, brain, base of skull, head and neck, breast, thorax and abdomen (motion), sarcomas, children/CSI | `h-ppr-sites`: b-ppr-sites-table (eye row r-ppr-eye added by reviewer), b-ppr-csi (second-cancer point, out-of-field lower vs in-field similar, added by reviewer), b-ppr-breast-pearl; motion in b-ppr-motion. Clinical outcomes cross-referred to particle-evidence-india. Pituitary history left out (history) |
| Quality assurance: few protocols, ICRU 78, AAPM TG-224 and TG-185, proton-specific detectors | `h-ppd-qa`: b-ppd-qa-why, b-ppd-qa-table, b-ppd-tools |
| Two plan verification methods (independent MC vs measure every field) | b-ppd-psqa, b-ppd-psqa-trap |
| Vendor diversity and credentialing | b-ppd-qa-why, b-ppd-credential |
| Developments: in-room CT, CBCT designs, HU accuracy, in-room MR (Dresden) | `h-ppr-adapt`: b-ppr-igrt |
| In-vivo range: implanted devices, prompt gammas, PET | b-ppr-range-table, b-ppr-margin-future |
| Conclusion | b-ppd-scope, b-ppr-margin-future |

Newer than or beyond the 8e text and added: TRS-398 Rev. 1 (2024) with ICRU 90 data and scanned-beam reference conditions (the chapter cites the 2000 code); EPTN HLUT consensus (2023); Dresden DECT margin reduction; Paganetti 2012 range-uncertainty budget; IROC Houston credentialing; AERB/BARC chain for India.

## Media per section

0 pictures (the chapter's picture search was not run: the session's web search budget was used up; ship without). The active lesson b-ppd-lesson is the chapter's one lesson.
- `h-ppd-beam`: none placed. Wanted later: a drawn figure of R80/R90/Rp on one Bragg curve, and a CC BY small-field depth-dose figure (central-axis peak lost as field size falls).
- `h-ppd-calib`: active lesson b-ppd-lesson (TRS-398 hand calibration). No picture needed.
- `h-ppd-nozzle`: none placed. Wanted later: a drawn schematic of a PBS nozzle (magnets, monitor chambers, spot monitor, range shifter, snout).
- `h-ppd-qa`: none placed. Wanted later: a CC BY photo of a multi-layer ionisation chamber or a scintillation spot-pattern image (no brand names visible).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |

## Verify

Reviewer pass, 22 Dec 2026 (independent reviewer, chapter 11 read from Drive). **Web search was unavailable to the reviewer too** (the shared per-turn search budget was already used up), so nothing below was checked against the primary publications. Status per item: "UNCHECKED" = not verified against the source and kept only because it agrees with the chapter or with well-established knowledge; "chapter" = matches the 8e text; "arithmetic" = recomputed.

1. Bragg-Kleeman R ≈ 0.0022 E^1.77 cm: recomputed, 70 MeV gives 4.05 cm and 230 MeV gives 33.3 cm (arithmetic); chapter gives 70 MeV R90 4 cm and 235 MeV R90 35 cm (chapter). PSTAR CSDA value UNCHECKED. Note for consistency: particle-physics-rbe b-pp-bragg says 230 MeV reaches "roughly 30 cm"; not contradictory, but "about 33 cm" is the closer figure (not edited: other agent's file).
2. R80 ≈ mean projected range; Rp = distal 10% in TRS-398: UNCHECKED.
3. Small-field loss of the central peak under about 1 cm at range over 10 cm: chapter.
4. TRS-398 chamber rule (cylindrical or plane-parallel for Rres ≥ 0.5 g/cm², plane-parallel only below), reference depth mid-SOBP, field 10 × 10 cm²: UNCHECKED against the code; field and modulation (10 × 10 cm², 10 cm, Rres 5 cm) chapter.
5. TRS-398 Rev. 1 (2024) scanned-beam reference conditions (single layer in plateau or uniform volume, at least about 10 × 10 cm²) and reference depth: UNCHECKED. Rev. 1 adopting ICRU 90 data and updated kQ agrees with physdos-dose-calibration b-pd-newer (consistent).
6. Combined standard uncertainty about 2% for chamber-based proton calibration: UNCHECKED (kept as "of the order of"); consistent with physdos-dose-calibration (photons about 1.5%).
7. Calorimeters as primary proton standards (wording general): UNCHECKED. Reviewer softened "no proton beam at the standards laboratory" to "standards laboratories do not routinely calibrate chambers in proton beams" (also in q-ppd-kq).
8. PBS MU = charge in the monitor chamber; protons per MU energy-dependent: UNCHECKED (standard physics).
9. Layer-switching time: UNCHECKED (vendor-dependent; kept as a range).
10. TG-224 tolerances in b-ppd-qa-table (daily output about 3%, range about 1 mm; monthly output about 2%, spot position about 1 mm, spot size about 10%; annual calibration about 1-2%): **UNCHECKED** against the TG-224 tables. q-ppd-daily's key (2.5 mm range error stops treatment) holds whether the daily range tolerance is 1 or 2 mm.
11. PSQA gamma criteria 3%/3 mm or 2%/2 mm: UNCHECKED.
12. IROC Houston proton phantoms (head, spine, lung, liver, prostate): UNCHECKED.
13. ICRU 78 reporting of both Gy (RBE) and Gy: UNCHECKED (consistent with physdos-dose-calibration b-pd-protect and physdos-interactions).
14. India: AERB 2004 Rules and BARC SSDL chain: consistent with physdos-dose-calibration b-pd-india. The builder's note "(IBA)" for both centres is not in the JSON and should not be added: the ACTREC system is believed to be a different vendor (UNCHECKED); the JSON says only "cyclotron-based pencil-beam scanning".
15. Lesson arithmetic, recomputed by the reviewer: kTP = (298.2/293.2) × (101.325/100.0) = 1.01705 × 1.01325 = 1.0305; M = 18.00 × 1.0305 × 1.000 × 1.005 = 18.642 nC; 18.64 × 0.0540 = 1.0066 Gy; × 1.032 = 1.0388 Gy per 100 MU = 1.039 cGy/MU (3.9% high). Distractors: no kQ 1.007; × 1.1 = 1.143; uncorrected reading and no kQ = 18.00 × 0.0540 = 0.972 (the builder's distractor explanation said "divides by kQ", which gives 0.942; fixed to "leaves out kQ"). 2 Gy (RBE) / 1.1 = 1.82 Gy. All correct after the fix.
16. Nuclear interactions: reviewer corrected "a few percent of protons per 10 cm" to about 1% per cm (roughly a fifth over 20 cm), the standard textbook figure; exact value UNCHECKED.
17. Placeholder "{T2}" in b-ppd-psqa replaced by the exact title of protphys-range-robust-adaptive.

### Web check (22 Dec 2026)

Sources: IAEA TRS-398 Rev. 1 (2024) full PDF, section 10 (protons); Ding et al., Ther Radiol Oncol 2021;5:22, Table 1, which reproduces the TG-224 daily table; Shi et al., JACMP 2021 (PMC7856486).

- Item 2: **partly checked**. In TRS-398, Rp is the depth where dose falls to 10% beyond the peak or the SOBP, and Rres = Rp − z. That R80 approximates the mean projected range is still unchecked.
- Item 4: **checked**. For broad beams, cylindrical or plane-parallel chambers are allowed for Rres > 0.5 g/cm² and plane-parallel only below that. The reference depth is mid-SOBP. The field is 10 × 10 cm², or the output-normalisation field if that is larger (Table 35).
- Item 5: **checked, fixed**. For scanned beams, Rev. 1 uses a single-energy layer measured in its plateau at 2 g/cm² depth (1 g/cm² if Rp < 5 g/cm²). The field must be large enough for 99.5% lateral equilibrium, not a fixed 10 × 10 cm². The chamber is plane-parallel unless Rres ≥ 15 g/cm². The middle of a scanned volume is allowed if range shifters sit downstream of the monitor (Table 36). b-ppd-ref-table's scanned row is rewritten.
- Item 6: **checked, fixed**. The Rev. 1 budget gives about 1.7% for a chamber calibrated in Co-60, against about 1.0% for MV photons. b-ppd-rev1 now says "about 1.7% ... larger than the about 1% for megavoltage photons".
- Item 7: **checked, fixed**. Rev. 1 states that no primary standard of absorbed dose to water for proton beams is available yet, so all proton kQ values are calculated. b-ppd-chain no longer calls the calorimeters primary standards.
- Item 10: **daily checked, monthly and annual not**. The TG-224 daily PBS values are output ±3%, range ±1 mm, and spot position ±2 mm absolute or ±1 mm relative. The monthly (2%, 1 mm, 10%) and annual (1-2%) figures could not be read: the TG-224 full text was unreachable. Those two cells are softened to point to the TG-224 tables and local settings. The lesson step that cited a "1-2% level" now cites the 3% daily tolerance. q-ppd-daily is unchanged and correct.
- Item 13: consistent with the citation, not fetched.
- Items 1 (PSTAR), 3, 8, 9, 11, 12, 14 and 16: **still unchecked** (web-fetch budget ran out).
