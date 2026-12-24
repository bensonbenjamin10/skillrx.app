# Media plan: ph-bt-sources (topic 1 of 3, chapter 900 Brachytherapy, Khan's Physics of Radiation Therapy 6e, provisional)

One line per level-1 section. 1 picture placed. No active lesson in this topic (the chapter's one lesson is in `ph-tg43`).

- `h-ps-sources`: one picture. `b-ps-co60-plan-image`, after `b-ps-hdr-source`: a cobalt-60 HDR cervix plan in three CT planes with isodose lines 5.6 to 14 Gy around the applicator (steep fall-off). Wanted later: an own schematic of an HDR stepping source (capsule, core, drive cable) and of an I-125 seed.
- `h-ps-strength`: none; the quantities are definitions, a picture would not teach more than the text.
- `h-ps-calibration`: none placed. Wanted later: an own diagram of a well chamber with the source insert and a sweet-spot response curve.
- `h-ps-decay`: none; arithmetic, carried by the table and worked question. Wanted later: an own decay curve showing T½ and mean life.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| co60-hdr-cervix-isodose | https://pmc-oa-opendata.s3.amazonaws.com/PMC12420530.1/432_2025_6280_Fig1_HTML.jpg | Cobalt-60 HDR cervix brachytherapy isodose distribution in three planes (Figure 1) | Figure: J Cancer Res Clin Oncol 2025;151(9):247, CC BY 4.0, via PMC | b3e9b8b577b817f56cdb876d13904e353555d9a441196373189736854b06e92e |

Licence checked on the S3 copy's JSON: license_code "CC BY". 750 × 717 px. No face, no brand name visible (planning-system labels only).

## Drafting notes (builder, 19 Dec 2026)

- Source: Khan's The Physics of Radiation Therapy 6e, chapter 900 (provisional, pages from 1). Own words. Cervix clinical content is not repeated; cross-referred by exact title to "Cervical cancer: image-guided adaptive brachytherapy".
- Co-60 half-life written 5.27 years to match cx-brachytherapy (Khan prints 5.26 years).
- Permanent implant dose rates computed: 145 Gy / (1.44 × 59.4 d × 24 h) = 7.1 cGy/h; 125 Gy / (1.44 × 17.0 × 24) = 21.3 cGy/h; worked question 7 cGy/h gives 143.7 Gy.

## Verify

1. Half-value layers in lead as in Khan's source table: Co-60 11 mm, Cs-137 5.5 mm, Ir-192 2.5 mm, I-125 0.025 mm, Pd-103 0.008 mm.
2. Half-lives: Cs-137 30 years (NNDC 30.08), I-125 59.4 d, Pd-103 17.0 d, Ru-106 "about 1 year" (NNDC about 372 d); Ru-106 daughter Rh-106 beta maximum 3.5 MeV.
3. Mean energies: Ir-192 about 0.38 MeV; I-125 about 28 keV (27 to 35 keV lines); Pd-103 about 21 keV.
4. HDR sources: Ir-192 about 370 GBq (10 Ci) new; Co-60 HDR about 74 GBq (2 Ci).
5. S_K cut-off 5 keV (TG-43U1); 1 U = 1 µGy m² h⁻¹ = 1 cGy cm² h⁻¹; reference air kerma rate at 1 m numerically equal to S_K.
6. TRAK reporting asked by ICRU 38 and ICRU 89.
7. NIST WAFAC seed standard introduced 1999; Goetsch interpolation method (Cs-137 and 250 kV) for Ir-192 HDR.
8. "More than about 3%" HDR certificate discrepancy investigated (TG-40/TG-56 wording); "at least 10%" of a seed batch assayed.
9. Prescriptions: I-125 145 Gy, Pd-103 125 Gy monotherapy (TG-64, ABS).
10. India block: BARC Radiation Standards Section traceability for well chambers; AERB expectation of institutional measurement at each source change.
11. Ru-106 versus I-125 plaque choice by tumour apical height (ABS-OOTF 2014); no cut-off number given in the note.

## Reviewer confirmations (independent reviewer, 19 Dec 2026)

- 1, 3: HVLs in lead (Co-60 11 mm, Cs-137 5.5 mm, Ir-192 2.5 mm, I-125 0.025 mm, Pd-103 0.008 mm) and mean energies (I-125 28 keV, Pd-103 about 21 to 22 keV) confirmed against the ICTP/IAEA brachytherapy source slides (indico.ictp.it, event a14234) that reproduce the standard table. CONFIRMED.
- 2: half-lives match NNDC values (Cs-137 30.08 y, I-125 59.4 d, Pd-103 16.99 d, Ru-106 about 372 d; Rh-106 beta maximum 3.54 MeV). CONFIRMED from nuclear data.
- 4, 5, 6, 7: 10 Ci Ir-192, 2 Ci Co-60 HDR; TG-43U1 5 keV cut-off and U definition; TRAK in ICRU 38 and 89; NIST WAFAC 1999 and Goetsch 1991 interpolation (ABR calibration notes, jpneylon.github.io) CONFIRMED.
- 8: TG-40 seed batch rule (agreement within 3% of the batch mean, at least 10% of seeds assayed) CONFIRMED (ABR calibration notes citing TG-40). HDR single-source "more than about 3%, investigate" kept as AAPM practice wording.
- 9: FIXED attribution. ABS (Williamson et al. 2005) recommends monotherapy 145 Gy I-125 and 125 Gy Pd-103; TG-64 gave the I-125 dose (its Pd-103 figure predated the NIST 1999 change). Caption and card c-ps-rx reworded.
- 10: India block reworded so the once-in-five-years sentence refers to the new-source measurement only.
- Picture: re-downloaded from the S3 copy; sha256 b3e9b8b5... matches; 750 × 717; licence_code "CC BY" (PMC12420530, J Cancer Res Clin Oncol 2025;151(9):247); viewed: coronal, sagittal and axial CT with isodoses 5.6 to 14 Gy around a cervix applicator, as captioned. No face or brand.
- Consistency with cx-brachytherapy: Co-60 5.27 y, Ir-192 73.8 d, TRAK and ICRU 38 dose-rate bands agree.
