# Media plan: photon-2d-planning-junctions (topic 3 of 3, chapter 8 Photon External-Beam Dosimetry and Two-Dimensional Radiation Treatment Planning, Perez & Brady 8e)

## Coverage map (chapter 8 sub-headings → topic and section)

| Chapter sub-heading | Where it is taught |
| --- | --- |
| 2D RTP: combination of treatment fields; weights | 3 · b-pj-weight |
| Parallel-opposed fields (separation 15-30 cm, 18 cm limit, exit > entry at high energy, unequal weighting 2:1, 3:1) | 3 · b-pj-pop, b-pj-unequal |
| Multiple-beam arrangements (three-field coaxial, non-coplanar vertex/frontal, four-field box 6 vs 18 MV, oblique/diamond/butterfly, six-field prostate, nine-field IMRT, SIB) | 3 · b-pj-three, b-pj-box, b-pj-noncop |
| Rotation therapy (energy insensitivity, arcs, past pointing, sites, FFF up to 2,400 MU/min) | 3 · b-pj-arc |
| Field shaping (serial vs parallel organs) | 3 · b-pj-shield-why |
| Asymmetric collimator jaws (breast mono-isocentric, head and neck match) | 3 · b-pj-asym, b-pj-case |
| Multileaf collimation (history, Elekta, Varian 120-leaf, Halcyon, transmission, abutment leakage, penumbra, leaf insertion strategies, collimator angle, lung/bone penumbra) | 3 · b-pj-mlc, b-pj-trans, b-pj-mlc-pen |
| Low melting alloy blocks (composition, density, HVLs, scatter under the block, 7.6 cm 5%, drawbacks) | 3 · b-pj-alloy, b-pj-block-trap |
| Patient positioning, registration and immobilisation | Left out here: taught in chapter 7 notes ('Immobilisation devices by site: simulator set-up, masks, body moulds, prone boards, stereotactic fixation and devices in the beam'; 'Set-up error, PTV margins and image guidance: systematic and random error, the van Herk recipe, IGRT modalities and correction protocols'). Dosimetric effect of couch and devices also there. |
| Separation of adjacent x-ray fields: field junctions (gap formula, sloping surfaces, moving gap, beam splitter, penumbra generators, three-field overlap example) | 3 · b-pj-junc-why, b-pj-gap, b-pj-methods, b-pj-match-trap |
| Orthogonal field junctions (half-block, posterior notch, couch rotation, gap for posterior field; CSI collimator and couch angles, junction moves) | 3 · b-pj-ortho, b-pj-csi |
| Radiation therapy patients with cardiac pacemakers (CMOS, EMI, TG-203 Table 8.2) | 3 · b-pj-cied, b-pj-tg203, b-pj-cied-steps |
| Other electronic devices | 3 · b-pj-otherdev |
| Fetal dose (TG-36, Table 8.3, MLC reduction, TG-158) | 3 · b-pj-fetal, b-pj-fetal-steps |
| Gonadal dose (GSD, testicular shield) | 3 · b-pj-gonad |

Added beyond the chapter: ICRP 84 fetal dose thresholds; ovarian transposition; gradient IMRT junction; breast match case; India block on alloy blocks and cobalt penumbra.

## Media by section

- `h-pj-combo`: none placed. Wanted later (we draw it): central-axis dose profiles of an opposed pair for 15 and 30 cm separation at cobalt and 18 MV; four-field box at 6 vs 18 MV.
- `h-pj-shape`: none placed. Wanted: beam's-eye view of an MLC-shaped field with mid-leaf crossing (we draw it).
- `h-pj-match`: none placed. Wanted later (we draw it): similar-triangle gap diagram; CSI collimator and couch rotation diagram.
- `h-pj-special`: none.

0 pictures placed.

## Verify

1. AAPM TG-203 risk groups (low: <2 Gy and not pacing-dependent; medium: 2-10 Gy, or pacing-dependent <2 Gy; high: >10 Gy, pacing-dependent >2 Gy, or neutron-producing beams). Written from knowledge; web search was unavailable during the build. **Check against Miften 2019 before sign-off.** The chapter's Table 8.2 (from TG-203) gives the 5 cm, 10 cm/3 cm, >10 MV, no-lead and cumulative "<5 Gy" items; our list keeps "as low as practical, below the manufacturer's threshold" rather than a single number. **Web check 22 Dec 2026:** checked against Miften et al., Med Phys 2019;46(12):e757, Table VI: neutrons (photons over 10 MV or protons) mean high risk at any dose; pacing-independent <2 Gy low, 2-5 Gy medium, >5 Gy high; pacing-dependent <5 Gy medium, >5 Gy high. The draft's 10 Gy band above was wrong; b-pj-tg203 medium and high rows now state these rules.
2. TG-203 replaced TG-34 (Marbach 1994): knowledge. **Web check 22 Dec 2026:** checked: TG-34 is AAPM Report 45 (Marbach, 1994), aapm.org reports docid 44; TG-203 says it updates TG-34's guidance.
3. ICRP 84: <0.1 Gy no measurable malformation risk; severe intellectual disability risk highest 8-15 weeks at a few tenths of Gy (knowledge). **Web check 22 Dec 2026:** checked against the IAEA radiation-protection-of-patients page on pregnant women (citing ICRP 84): no measurable rise in malformation risk at doses under about 100 mGy; CNS most sensitive at 8 to 15 weeks.
4. FFF dose rates 1,400 (6 MV) and 2,400 MU/min (10 MV): knowledge plus chapter (2,400). **Web check 22 Dec 2026:** checked: Varian TrueBeam maxima 1,400 MU/min (6 MV FFF) and 2,400 MU/min (10 MV FFF), JACMP (PMC5714642).
5. MLC transmission 1.5-2% (6 MV), blocks 3.5%, jaws <1%, closed-leaf up to 28% at 18 MV on axis, falling to 12% (chapter); leaf-end penumbra 1-2.5 mm wider than jaws (chapter, Boyer).
6. Lipowitz: Bi 50, Pb 26.7, Sn 13.3, Cd 10; 9.4 g/cm³ (chapter); melting point about 70°C and 1.2 × lead thickness (knowledge). **Web check 22 Dec 2026:** melting point checked: Cerrobend/Lipowitz (Bi 50, Pb 26.7, Sn 13.3, Cd 10) melts at 70 °C (chemeurope encyclopedia; secondary source).
7. Worked numbers: gap 1.1 cm and 1.5 cm; CSI collimator arctan(18/100) = 10.2°, arctan(20/100) = 11.3°; couch arctan(10/100) = 5.7° (script-checked).
8. 18 cm opposed-pair limit for ≤50 Gy at low MV (chapter).
9. IAEA TECDOC-1040 framing of cobalt plus 2D planning as a basic service level (knowledge, paraphrased loosely). **Web check 22 Dec 2026:** partly checked: TECDOC-1040 (IAEA 1998) is built around a cobalt unit, a simulator and simple planning tools with at least one physicist and a QA programme, but does not call 2D planning a "basic level of service"; that sentence in b-pj-india was rewritten to what the document says.

Cross-references (exact titles): 'Cervical cancer: surgery, adjuvant radiation and definitive chemoradiation' (box borders); 'Normal tissue tolerance: Emami to QUANTEC, HyTEC and PENTEC, reading a DVH and NTCP models'; 'Medulloblastoma and other embryonal tumours in children: molecular groups, craniospinal dose and the COG trials'; 'Breast radiation: toxicity, special situations and follow-up'. No ph- photon note exists to cross-refer.

## Review (22 Dec 2026, independent reviewer; chapter 8 re-read from the licensed text)

Web search was unavailable to the reviewer, so items not in the chapter stay **unchecked**.

- Arithmetic redone: gap 10 × 0.05 + 12 × 0.05 = 1.1 cm; q-pj-gap 0.9 + 0.6 = 1.5 cm (full lengths 3.0 cm). Distractor C
  was 0.75 cm, which no single-field error gives; now 0.9 cm (longer field only). CSI collimator arctan(18/100) = 10.2°,
  arctan(20/100) = 11.3° (full length 21.8°); couch arctan(10/100) = 5.7°. Lipowitz 11.35/9.4 = 1.21; 15 lb = 6.8 kg;
  5 HVL = 3.1%, 6 HVL = 1.6%; 5% primary transmission = about 4.3 HVL, so the 7.6 cm block row now says 4 to 5 HVL.
- **TG-203 risk groups changed.** The draft gave medium 2 to 10 Gy, high above 10 Gy. The chapter's Table 8.2, quoted from
  TG-203, says cumulative device dose under 5 Gy corresponds to the low-to-medium categories, so the high band starts at
  about 5 Gy, not 10 Gy. The table now uses about 2 and 5 Gy, keeps the chapter-confirmed rules (over 10 MV, protons or
  neutrons → high; 5 cm from the field edge; in vivo within 10 cm, planning-system estimate within 3 cm; no lead; CT under
  3 s; lower dose rate) and no longer states exactly how pacing dependence moves a patient between groups. q-pj-cied
  rewritten around the chapter-confirmed > 10 MV rule. **Unchecked: the 2 Gy low-risk bound and the pacing-dependence
  rules; check against Miften, Med Phys 2019;46(12):e757-e788 before sign-off.** Citation itself confirmed (chapter ref 119).
- Other fixes: mono-isocentric breast case said the tangents' posterior edge could be made non-divergent by collimator
  rotation, which would tilt the half-blocked superior edge off the match plane (now: quarter field with the X jaw); CSI
  junction moves now as in the chapter (twice, at one third and two thirds); closed-leaf leakage figure; bone narrows
  penumbra; Mutic and Klein MLC fetal-dose reduction (2.5 to 3 times) added; alloy block thickness 7.6 cm (chapter).
- ICRP 84 (item 3): 0.1 Gy malformation threshold and 8 to 15 weeks for severe intellectual disability match the reviewer's
  knowledge of ICRP 84 but are **unchecked** against the publication (not in the chapter). Items 2 (TG-34 Marbach 1994),
  4 (1,400 MU/min at 6 MV FFF) and 9 (IAEA TECDOC-1040) also **unchecked**. Items 5, 6 (composition, density), 7, 8
  confirmed against the chapter; Lipowitz melting point about 70°C unchecked.
- Coverage map checked against every chapter sub-heading: complete. Originality: b-pj-cied sentence on manufacturer limits
  reworded (was close to the book).
