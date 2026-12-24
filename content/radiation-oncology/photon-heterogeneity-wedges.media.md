# Media plan: photon-heterogeneity-wedges (topic 2 of 3, chapter 8 Photon External-Beam Dosimetry and Two-Dimensional Radiation Treatment Planning, Perez & Brady 8e)

## Coverage map (chapter 8 sub-headings → topic and section)

| Chapter sub-heading | Where it is taught |
| --- | --- |
| Correction for varying patient topography: RTAR / TPR ratio method, effective SSD method | 2 · b-ph-surface (isodose shift added from standard teaching) |
| Tissue heterogeneity corrections: RTAR (slab), power-law TAR (Batho, Young-Gaylord), Sontag-Cunningham | 2 · b-ph-rtar, b-ph-batho |
| Model-based: convolution-superposition (TERMA, kernels, Ahnesjö spectral kernel, radiological distance, two-step fluence/TERMA) | 2 · b-ph-conv |
| Dose transport: Monte Carlo (TG-105/TG-157, MR-linac), LBTE (Acuros XB) | 2 · b-ph-mc |
| Dose algorithms and heterogeneities: AAPM Report 85 (TG-65) accuracy goal and site guidance; ≤12 MV for lung; Frank transition method; RPC lung phantom | 2 · b-ph-algo-pearl, b-ph-tg65 (our table), b-ph-lung, b-ph-algos |
| Tissue heterogeneities and interface dosimetry (photon vs electron transport effects; 10 cm lung +15%/+5%) | 2 · b-ph-twoeffects, b-ph-lung |
| Air cavities (Epp cobalt 12%, 10 MV 14.5%, Klein parallel-opposed 10%) | 2 · b-ph-air |
| Lung tissue (Rice benchmark, 15 MV small-field build-up) | 2 · b-ph-lung |
| Bone-soft tissue interfaces (Das DPFs) | 2 · b-ph-bone |
| Metal prostheses (steel DPFs, titanium dental implants, TG-63) | 2 · b-ph-bone, b-ph-hip |
| Silicone-soft tissue interfaces | 2 · b-ph-bone |
| Wedge filter dosimetry (wedge angle definition, standard angles, universal wedge with Tatcher / Philips / Petti-Siddon, normalisation and wedge factor, beam hardening, virtual wedge, hinge angle) | 2 · h-ph-wedge; wedge factor and hardening also 1 · b-pd-tray |
| Compensating filters (Ellis; IMRT compensators; custom electron bolus) | 2 · b-ph-comp (product name left out) |
| Bolus | 2 · b-ph-bolus, b-ph-bolus-vs, b-ph-bolus-use |

Left out: the exact Petti-Siddon exact formula with f (only its conclusion, the tangent rule and its 3° accuracy, is taught); vendor product names.
Added beyond the chapter: type a/b algorithm classification (Knöös 2006); CT density pitfalls trap; wedges as tissue compensators and field-in-field; bolus safety trap; India block.

## Media by section

- `h-ph-algo`: none placed. Wanted later (we draw it): TERMA × kernel schematic; a lung-slab depth-dose curve, water vs type a vs Monte Carlo.
- `h-ph-hetero`: none placed. Wanted: an axial lung plan comparing pencil-beam and Monte Carlo isodoses (CC BY search not run; budget spent on text).
- `h-ph-wedge`: none placed. Wanted later (we draw it): open vs 45° wedged isodose chart; orthogonal wedge pair with heels together.
- `h-ph-bolus`: none.

0 pictures placed.

## Verify

1. Lung transmission +15% (cobalt, 6 MV) and +5% (18 MV) for 10 cm lung; small-field 10% dip at 15 MV (chapter).
2. Air cavity losses: cobalt 12% recovering in 5 mm; 10 MV 14.5% over 20 mm; parallel-opposed 10% (chapter; Epp IJROBP 1977 citation from knowledge).
3. Bone DPF 1.10 upstream, 0.95 downstream at 6 MV; steel upstream 1.30, downstream 1.19 at 24 MV; titanium implant 1.22/1.20 upstream; silicone +6%/−9% (chapter).
4. TG-65 site recommendations as summarised in the chapter; TG-65 accuracy goal 2% for heterogeneity corrections.
5. Universal wedge: tangent rule within 3° to 20 × 20 cm; Tatcher only below 45° (chapter). Petti & Siddon citation journal (Phys Med Biol 1985) from knowledge.
6. Wedge angle defined at 10 cm (IEC 60976 / ICRU): from knowledge; chapter names 50% (cobalt), 80% or 10 cm. **Web check 22 Dec 2026:** not confirmed (budget ran out); the IEC/ICRU attribution removed from b-ph-wedge-def and c-ph-wangle (now "most current beam data" and "the usual modern convention").
7. Virtual wedge up to 30 cm in the wedge direction (chapter).
8. Compensator thickness ratio about 0.7 (Khan, from knowledge). **Web check 22 Dec 2026:** not confirmed; the note already hedges it ("often quoted, set by measurement"). Knöös 2006 attribution and 3D-printed bolus also not web-checked (3D-printed bolus agrees with the electron-bolus-shielding chapter check, Burleson 2015 and Canters 2016).
9. Lipowitz/Cerrobend and bolus materials (chapter); 3D-printed bolus (general knowledge).
10. AAPM TG-157 (Ma, Med Phys 2020) citation from knowledge.

Cross-references (exact titles): 'SBRT physics and technique: programme standards, motion management, image guidance and steep dose gradients'; 'Skin radiation technique (kilovoltage, electrons, bolus, moulds), Merkel cell carcinoma and melanoma'. No ph- photon note exists to cross-refer.

## Review (22 Dec 2026, independent reviewer; chapter 8 re-read from the licensed text)

Web search was unavailable to the reviewer, so items not in the chapter stay **unchecked**.

- Arithmetic redone: tan 30°/tan 60° = 0.333; two-thirds wedged → arctan(0.667 × 1.732) = 49°; hinge table 60→60, 90→45,
  120→30, 150→15 (wedge = 90° − hinge/2). All correct.
- Fixes: b-ph-algos water-only row contradicted itself (now: understates dose beyond lung, misses interfaces);
  b-ph-algo-pearl said a change of algorithm means more MU in general (only true going type a → type b; turning on
  heterogeneity correction usually lowers MU beyond lung); RPC thorax-phantom audit (Davidson, Med Phys 2008, from the
  chapter's reference list) added to b-ph-lung, which the coverage map claimed but the text lacked; titanium-implant
  downstream loss (−13.5%/−9.5%, chapter) added; q-ph-bolus no longer implies 1 to 1.5 cm chest-wall bolus is routine.
- Verify status: 1, 2, 3, 5 (tangent rule and Tatcher < 45°), 7, 9 and 10 (TG-157 Ma, Med Phys 2020;47(1)) confirmed
  against the chapter and its references; Epp: cobalt data are Epp 1958 (Br J Radiol), 10 MV data Epp 1977 (IJROBP), both
  in the chapter's list. TG-65 accuracy goal 2% for heterogeneity, 3% overall: chapter. **Unchecked:** 6 (IEC 60976 10 cm
  wedge-angle definition), 8 (compensator ratio 0.7), Knöös 2006 type a/b classification, 3D-printed bolus.
- Coverage map checked against every chapter sub-heading: complete after the RPC addition. Originality: no copied text found.
