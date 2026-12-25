# Media plan: photon-depth-dose-mu (topic 1 of 3, chapter 8 Photon External-Beam Dosimetry and Two-Dimensional Radiation Treatment Planning, Perez & Brady 8e)

## Coverage map (chapter 8 sub-headings → topic and section)

Chapter read from the licensed 8e text (PDF pages 766-855, about 34k tokens, so three topics) on 22 Dec 2026. Topics:
`photon-depth-dose-mu` (1), `photon-heterogeneity-wedges` (2), `photon-2d-planning-junctions` (3). The chapter's
equations did not survive text extraction; every formula here is written from standard physics (Khan, AAPM TG-71) and
checked by arithmetic.

| Chapter sub-heading | Where it is taught |
| --- | --- |
| Introduction (steep dose response, ±5% → ±20%; what 2D RTP is) | 1 · h-pd-why (b-pd-steep, b-pd-2d) |
| Dose calculation methods: correction-based vs model-based | 1 · b-pd-families; detail in 2 · h-ph-algo |
| Correction-based dose calculation (Khan Sc/Sp/TMR formalism, TF, WF, ISF) | 1 · b-pd-scsp, b-pd-blocked, b-pd-tray, b-pd-sad-eq |
| Air gap corrections (RTAR, effective SSD); heterogeneity corrections (RTAR, Batho, Sontag-Cunningham) | 2 · h-ph-algo |
| Model-based methods (convolution-superposition, Monte Carlo, LBTE); TG-65 site guidance; RPC lung phantom | 2 · h-ph-algo, h-ph-hetero |
| Monitor unit calculation methods (TG-71 reference vs normalisation geometry; calibration of monitor chamber) | 1 · b-pd-ref |
| MU for fixed fields (SAD with TPR/TMR; SSD with PDD; extended distance and virtual source; A/P equivalent square; BJR tables) | 1 · b-pd-ssd-eq, b-pd-ssd-ex, b-pd-sad-eq, b-pd-sad-ex, b-pd-extended, b-pd-eqsq |
| MU for asymmetric jaws (OAR/OCR, wedge OAR) | 1 · b-pd-asym |
| MU for MLC (tertiary vs jaw-replacing designs; TG-50/72) | 1 · b-pd-blocked; 3 · b-pj-mlc |
| MU for irregular fields (Clarkson, SAR, OAF, off-axis beam quality) | 1 · b-pd-clarkson |
| MU for IMRT and rotational therapy (classic rotation formula, VMAT, TG-218, independent checks TG-219, RadCalc) | 1 · b-pd-rotation, b-pd-indep (product names left out) |
| Clinical photon beam dosimetry: PDD and single-field isodose charts (Table 8.1; fall-off per cm; energy choice; ≤10 MV room design; cobalt penumbra; horns; field size at 50%) | 1 · b-pd-pdd, b-pd-beams (our own table, 10 MV row added), b-pd-fieldsize |
| Depth-dose build-up region (field size, trays ≥20 cm, oblique incidence) | 1 · b-pd-buildup |
| Exit dose region (15% at 6 MV, 11% at 18 MV; two-thirds d_max backscatter) | 1 · b-pd-buildup |
| Tissue heterogeneities and interface dosimetry; wedge filter dosimetry | Topic 2 |
| Combinations of fields, field shaping, compensators, bolus, positioning, junctions, pacemakers, fetal and gonadal dose | Topics 2 and 3 |

Added beyond the chapter (task focus): TAR, BSF, TMR/TPR definitions and the comparison table (b-pd-quantities); Mayneord F factor with a worked number; worked SSD and SAD MU examples; the inverse-square trap; the cobalt-60 treatment-time active lesson with decay; India telecobalt block.

## Media by section

- `h-pd-why`: none. Concepts only.
- `h-pd-depth`: none placed. Wanted later (we draw it): one PDD-versus-depth chart for cobalt, 6 MV and 18 MV (10 × 10, SSD 100), and a labelled diagram of PDD vs TAR vs TMR geometry (which two points each ratio compares).
- `h-pd-output`: none placed. Wanted later (we draw it): Sc measured in air with a mini-phantom beside Sp in water; a Clarkson sector diagram on a mantle-shaped field.
- `h-pd-mu`: none; the worked examples are tables and the active lesson carries the calculation.
- `h-pd-cobalt`: none.

0 pictures placed (calculation topic, allowed by the rad onco brief for physics content). Active lesson: 1 (b-pd-lesson, the chapter's only lesson).

## Verify

1. Rule-of-thumb fall-off beyond d_max (18 MV about 2%, 6 MV about 3.5%, cobalt about 4.5% per cm) and PDD10 values (cobalt 55%, 4 MV 61%, 6 MV 67%, 18 MV 80%) are from the chapter's Table 8.1 and text; 10 MV row (d_max 2.3-2.5 cm, PDD10 about 73%) and 4 MV loss about 4%/cm are from general physics knowledge (not in the chapter).
2. Exit dose loss 15% (6 MV) and 11% (18 MV); two-thirds d_max restores it (chapter).
3. BSF for 10 × 10 cobalt about 1.03-1.04 (Khan tables, from knowledge). **Web check 22 Dec 2026:** not confirmed (search budget ran out); BSF values softened in the note to "a few per cent above 1".
4. TRS-398 uses TPR(20,10); TG-51 uses %dd(10)x (knowledge). TRS-398 Rev. 1 published 2024 (from knowledge; web search unavailable during the build). **Web check 22 Dec 2026:** checked: TRS-398 Rev. 1 is IAEA TRS No. 398 (Rev. 1), 2024, and keeps TPR20,10 as the photon quality index (iaea.org/publications/15048 and the Rev. 1 PDF). TG-51 %dd(10)x not fetched (budget ran out); left as the standard protocol definition.
5. Worked examples use realistic but illustrative factors (Sc, Sp, PDD, TMR), labelled as examples; arithmetic checked by script: 280 MU; 117.4 MU; Mayneord F 1.026 → 68.7%; 6 × 20 → 9.2 cm; decay 0.936; 1.49 min; forgotten decay → 6.4% underdose; 18 MV ISF (103.3/100)² = 1.067.
6. Cobalt-60 decay about 1.1% per month (T½ 5.27 y): from knowledge. **Web check 22 Dec 2026:** checked: Co-60 half-life 1925.28 d = 5.27 y (NNDC ENSDF adopted levels, nndc.bnl.gov/ensnds/60/Co/adopted.pdf); 1.1%/month follows.
7. Bhabhatron: BARC design, Panacea Medical Technologies, SAD 80 cm (from knowledge). **Web check 22 Dec 2026:** checked: BARC's indigenous telecobalt unit has an 80 cm source-to-isocentre distance (barc.gov.in/technologies/cobalt). Panacea as maker not confirmed, so removed from b-pd-india. AERB/RF-MED/SC-1 (Rev. 1) title "Radiation Therapy Sources, Equipment and Installations" (March 2011) confirmed on aerb.gov.in.
8. Chapter internal inconsistency: in the MU section it says Elekta's MLC replaces the lower jaws, in the MLC section the upper jaws; Siemens is said to replace the upper jaw. We left vendor jaw positions out of topic 1 and described Elekta generically in topic 3.
9. AAPM report years: TG-71 (Gibbons 2014), TG-114 (Stern 2011), TG-219 (Zhu 2021), TG-218 (Miften 2018), TG-50 (Boyer 2001).
10. "AAPM and ICRU aim for about 3 to 5% overall": ICRU 24 ±5%; TG-65 overall 3% goal (chapter).

Cross-references (exact titles): 'Dose quantities, beam calibration (IAEA TRS-398, AAPM TG-51) and radiation detectors' (chapter 6, in progress by another builder); 'TBI technique and TMI/TMLI: extended-distance set-up, dosimetry, lung shielding, dose rate, boosts and marrow-targeted IMRT'; 'QA programmes in radiotherapy: TG-142 machine QA, TG-100 FMEA, chart checks, peer review and AERB rules'. No Khan photon-physics (ph-) note exists yet (the ph- notes are brachytherapy only), so nothing here repeats them; when Khan's photon chapters are built, they should cross-refer this note rather than repeat the MU examples.

## Review (22 Dec 2026, independent reviewer; chapter 8 re-read from the licensed text)

Web search was unavailable to the reviewer (shared search budget used up), so no Verify item below was checked
against an outside source. Items checked against the chapter text are marked; everything else stays **unchecked**.

- Arithmetic redone, all correct: worked example 1 = 279.97 → 280 MU; example 2 = 100 ÷ 0.8514 = 117.5 MU; Mayneord F =
  1.4329 × 0.7160 = 1.026 → 68.7%; 6 × 20 equivalent square 9.23 cm; 10 × 12 → 10.9 cm; ISF (101.5/100)² = 1.030 and
  (103.3/100)² = 1.067; q-pd-mussd 180 ÷ 0.86 = 209 MU (distractors 155, 216 consistent). Cobalt lesson: decay
  e^(−0.693 × 0.5/5.27) = 0.936; 150 → 140.5 cGy/min; 140.5 × 1.025 × 0.700 = 100.8 cGy/min; 150 ÷ 100.8 = 1.49 min;
  undecayed rate gives 1.39 min → 140 cGy (6.4% underdose); SSD 70 cm for each field is right; monthly decay 1.09%.
- Fixes: b-pd-2d reworded (was close to the book's sentence); cobalt source size 1 to 2 cm (chapter), "less skin sparing"
  in place of "little"; wedge-factor depth accuracy stated as the chapter gives it (about 2% to 10 cm, 5% or more deeper);
  unverifiable AERB "source replacement plan" claim removed; summary point on PDD dependence corrected.
- Verify status: 1, 2, 8, 10 confirmed against the chapter (Table 8.1, exit dose, Elekta/Siemens inconsistency, TG-65 3%);
  9 confirmed against the chapter's reference list (TG-71 Gibbons 2014, TG-114 Stern 2011, TG-219 Zhu 2021, TG-218 Miften
  2018, TG-50/Report 72 Boyer 2001). **Unchecked:** 3 (BSF), 4 (TRS-398 Rev. 1 2024; TG-51 %dd(10)x), 6 (Co-60 1.1%/month
  is arithmetic from T½ 5.27 y; the half-life itself unchecked), 7 (Bhabhatron SAD 80 cm, Panacea), the AERB SC-1 title.
- Coverage map checked against every chapter sub-heading: complete. Originality: no copied sentence or table found after the
  b-pd-2d rewrite.
