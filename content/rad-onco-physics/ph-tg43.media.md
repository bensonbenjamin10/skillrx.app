# Media plan: ph-tg43 (topic 2 of 3, chapter 900 Brachytherapy, Khan's Physics of Radiation Therapy 6e, provisional)

One line per level-1 section. No picture placed. This topic holds the chapter's one active lesson (`b-tg-lesson`: a TG-43 point dose at 2 cm from an Ir-192 HDR dwell, the dwell time for 7 Gy, the decay correction after 30 days, and catching an undecayed source strength in the plan; 5 steps, 6 minutes).

- `h-tg-why`: none; the equation is text. Wanted later: an own diagram of the TG-43 coordinate system (source axis, r, θ, reference point at 1 cm, 90°).
- `h-tg-terms`: the active lesson is the media here. Wanted later: own plots of g(r) for Ir-192 and I-125 on one axis, and F(r, θ) for an I-125 seed.
- `h-tg-updates`: none placed. Wanted later: a CC BY figure comparing TG-43 and model-based (TG-186) isodoses near the skin in breast brachytherapy.
- `h-tg-systems`: none placed. Wanted later: own schematics of Manchester planar loading, Quimby uniform loading and Paris triangle/square geometry with the basal dose points.

## Drafting notes (builder, 19 Dec 2026)

- Lesson arithmetic checked: 40,000 × 1.109 × 0.252 × 1.00 = 11,179 cGy/h = 186.3 cGy/min; 700 / 186.3 = 3.76 min. Decay 30 d: e^(−0.693 × 30 / 73.8) = 0.7545; 3.76 / 0.7545 = 4.98 min; underdose 7 × 0.7545 = 5.3 Gy. At 1 cm: 40,000 × 1.109 = 44,360 cGy/h = 7.4 Gy/min.
- Line-source geometry ratio computed for L = 0.35 cm: G_L(1, 90°) = 0.9905, G_L(2, 90°) = 0.2494, ratio 0.2518 (0.7% above inverse square).

## Verify

1. Λ consensus values: Ir-192 HDR (microSelectron v2 type) 1.109 cGy h⁻¹ U⁻¹ (HEBD 2012); I-125 model 6711 0.965; Pd-103 Theragenics 200 0.686 (TG-43U1).
2. g(2 cm) for Ir-192 HDR about 1.00 (used as a given in the lesson).
3. TG-43U1 list of changes as written (5 keV cut-off, 1999 NIST standard, apparent activity and anisotropy constant dropped, line source recommended); supplements 2007 and 2017.
4. HEBD report includes consensus data for common Co-60 HDR models.
5. TG-186 recommendation to report TG-43 dose alongside model-based dose.
6. Breast: TG-43 overestimates skin dose (missing scatter); overestimates behind shields.
7. Paterson-Parker planar rules (2/3, 1/2, 1/3 for under 25, 25 to 100, over 100 cm²) and ±10% uniformity at 0.5 cm.
8. Paris system spacing "roughly 5 to 20 mm" and reference dose 85% of basal dose.
9. ICRU 58 quantities: high-dose volume 150% of MCD, low-dose volume 90% of prescribed dose.
10. India block: published Monte Carlo TG-43 data for BARC I-125 ocular seed in J Med Phys (check citation exists).

## Reviewer confirmations (independent reviewer, 19 Dec 2026)

- Lesson recomputed: G_L ratio for L 0.35 cm = 0.2518; 40,000 × 1.109 × 0.252 = 11,179 cGy/h (186.3 cGy/min); 700/186.3 = 3.76 min; decay 30 d factor 0.7545, 4.98 min; underdose 5.3 Gy; at 1 cm 44,360 cGy/h = 7.4 Gy/min. All CORRECT.
- 1, 4: consensus Λ mHDR-v2 1.109 cGy h⁻¹ U⁻¹ and HEBD Co-60 data (BEBIG Co0.A86 1.092, GK60M21 1.089) CONFIRMED via the CLRP database comparison with TG-229/HEBD consensus (arXiv 2212.03948). I-125 6711 0.965 and Theragenics 200 0.686 are the TG-43U1 consensus values. CONFIRMED.
- 3, 5, 6: TG-43U1 changes, supplements 2007 and 2017, TG-186 TG-43 parallel reporting, breast skin overestimate: CONFIRMED (standard content of the reports).
- 7: Paterson-Parker planar 2/3, 1/2, 1/3 by area CONFIRMED (oncologymedicalphysics.com LDR page).
- 8: FIXED. Paris spacing changed from "roughly 5 to 20 mm" to Khan's "8 to 15 mm for short lines, 15 to 22 mm for long" (systems-of-brachytherapy teaching slides quoting Khan). 85% of basal dose CONFIRMED.
- Quimby: FIXED. Planar stated dose is the maximum dose in the treatment plane (centre), not the periphery; volume implants the minimum dose.
- 1D formalism: φ_an definition corrected (direction-averaged dose rate over transverse-axis dose rate, not an average of F alone).
- 9: ICRU 58 high-dose volume 150% MCD, low-dose volume 90% prescribed dose CONFIRMED.
- 10: FIXED. The BARC Occu-Prosta I-125 TG-43 Monte Carlo data come from a 2004 BARC report (Sharma et al.); the J Med Phys paper is Chaudhari S et al., J Med Phys 2008;33(1):14-18 (PMC2786092), which used them to plan eye plaques (Λ 0.972). India block and its source reworded.
