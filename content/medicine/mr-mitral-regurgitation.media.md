# Media plan: mitral regurgitation (Harrison's 21e ch. 264, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 3 pictures,
no video, one active lesson (the chapter's only lesson; ch. 264 has one topic).

- `h-mr-mechanism`: picture `b-mr-flail-image` after `b-mr-causes`. **TEE of a flail P2 posterior leaflet** from
  ruptured chords (arrow, chambers labelled). Shows what "primary, degenerative, repairable" MR looks like.
- `h-mr-acute-chronic`: picture `b-mr-pmr-image` after `b-mr-acute`. **TTE of papillary muscle rupture after MI** with
  a broad colour jet. Links acute MR to the post-MI complication taught in `stemi-complications-secondary`.
- `h-mr-echo`: picture `b-mr-pisa-image` after `b-mr-grading`. **PISA radius measured on TEE colour Doppler** (1.1 cm
  giving EROA about 0.40 cm²; 2.0 cm). Makes the formula in `b-mr-pisa` concrete.
- `h-mr-primary-rx`: none as picture; the active lesson `b-mr-lesson` (sort primary vs secondary, decide when to
  operate, choose repair, TEER at prohibitive risk). A run of decisions on one patient teaches the thresholds better
  than a picture.
- `h-mr-secondary-rx`: none. The COAPT vs MITRA-FR table and the algorithm carry it; a picture of a clip would be
  decorative. Optional later: redrawn schematic of proportionate vs disproportionate MR (Grayburn), ADR-0010.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| mr-flail-p2-tee | https://pmc-oa-opendata.s3.amazonaws.com/PMC13600232.1/cureus-0018-00000115061-i02.webp | Flail P2 posterior mitral leaflet from ruptured chordae on transoesophageal echocardiography (Figure 2) | Echo: Cureus 2026;18(8):e115061, CC BY 4.0, via PMC | 158c9d7c836a0f2f4fb080d8325cfb1f230d4d6ef0aed5474d180ddfb50aa2e3 |
| mr-papillary-rupture-tte | https://pmc-oa-opendata.s3.amazonaws.com/PMC12998256.1/CCR3-13-e71551-g004.jpg | Transthoracic echo of papillary muscle rupture with severe mitral regurgitation (Figure 2) | Echo: Clin Case Rep 2025;13(12):e71551, CC BY 4.0, via PMC | 2643c5376dc75f6562606fd36c8dd7ee448c5217688687f31ec08d3d456957db |
| mr-pisa-tee | https://pmc-oa-opendata.s3.amazonaws.com/PMC13840958.1/cureus-0018-00000120758-i03.webp | Measurement of the PISA radius in mitral regurgitation on transoesophageal echocardiography (Figure 3) | Echo: Cureus 2026;18(12):e120758, CC BY 4.0, via PMC | aebae6480d77c1919f80c7791c7b698a1595f46729c808a4e0794f11533a2614 |

Licences read from each article's PMC open-data JSON: `license_code` "CC BY" for all three. Sizes 1600x1204,
709x443, 1600x576. No faces or brand names (the PISA frames carry the scanner's small "P" mode icon only).

## Drafting notes (author, 14 Dec 2026)

- Source: Harrison's 21e, chapter 264; `source.pages` is the chapter's whole range 1995-1998. No block-level pages,
  figure numbers or quotations. MVP detail is left to ch. 265; post-MI papillary rupture detail to
  `stemi-complications-secondary`.
- Tuning: 1 topic (4 pages), 5 sections, 50 blocks, 11 questions (2-3 per section), 20 cards (3-4 per section),
  1 active lesson, 3 pictures.

## Verify

1. ESC 2025 primary MR, asymptomatic: class I at LVEF 60% or less or LVESD 40 mm or more; **is LVESDi 20 mm/m² or
   more in the 2025 text** (stated in `b-mr-indications`)? "At least three of AF, SPAP above 50, LAVI 60 mL/m² or
   LA diameter 55 mm, moderate or worse TR" = class I, fewer = IIa (confirmed from Rev Esp Cardiol 2025 summary).
2. ESC 2025 TEER in primary MR "should be considered" (IIa) at high surgical risk (PCRonline summary); ACC/AHA 2020 IIa.
3. ESC 2025 TEER class I A in ventricular SMR (stable, symptomatic, LVEF below 50%, on GDMT/CRT, no significant CAD
   needing treatment): confirmed in two summaries. Isolated surgery for ventricular SMR IIb C; atrial SMR surgery +
   ablation + LAAO IIa, TEER IIb: confirmed (Rev Esp Cardiol).
4. ESC severe ventricular SMR thresholds (EROA 0.20 cm², RVol 30 mL): from ESC 2021; check whether 2025 changed them.
5. ACC/AHA 2020 severe MR numbers (VC 0.7 cm, EROA 0.40, RVol 60, RF 50%) and mild cut-offs (VC below 0.3, EROA
   below 0.20, RVol below 30, RF below 30%); same cut-offs for secondary MR in ACC/AHA 2020.
6. ACC/AHA 2020 stage table and echo intervals (mild 3-5 y, moderate 1-2 y, severe C1 6-12 mo); repair in C1 when
   durable success above 95% and mortality below 1%.
7. MITRA-FR vs COAPT figures: n (304 vs 614), EF ranges (15-40 vs 20-50), EROA (about 0.31 vs 0.41), LVEDVi (about
   135 vs 101 mL/m²; the question uses 140 vs 95 as illustrative patients), follow-up (1 y vs 2 y).
8. RESHAPE-HF2 (2024): moderate-to-severe SMR, benefit on HF hospitalisation composite.
9. CTSN severe ischaemic MR: chordal-sparing replacement more durable than restrictive annuloplasty (Goldstein NEJM 2016).
10. Rheumatic prophylaxis: benzathine penicillin every 3 to 4 weeks; duration with valve disease 10 years after last
    attack or to age 40, whichever longer (some say lifelong for severe disease).
11. India block sources: Saxena A et al. Heart 2011 (echo screening, Delhi-area schoolchildren); ICMR Jai Vigyan
    Mission RHD programme; IAP guidance. Claim "pure MR the commonest rheumatic lesion in the young" to check.
12. Posteromedial papillary muscle "single blood supply" usually from the PDA (right-dominant).

## Reviewer check (14 Dec 2026, separate agent)

Source read: 2025 ESC/EACTS VHD full text (§9, Fig. 10, Fig. 11, Rec. Tables 6-7), PCRonline and Rev Esp Cardiol
2025 summaries.

- Verify 1 confirmed: class I surgery at LVEF 60% or less, LVESD 40 mm or more **or LVESDi 20 mm/m² or more**;
  three-of-four risk-factor rule class I. Fixed the "fewer = IIa" line to the actual IIa wording (AF or SPAP over
  50 alone; LA dilatation with likely durable repair).
- Verify 2 confirmed: TEER in primary MR IIa in ESC 2025 (Fig. 11) and 2a in ACC/AHA 2020.
- Verify 3 confirmed: TEER class I A in ventricular SMR; isolated surgery IIb C (added to the algorithm's "not
  COAPT-like" branch); atrial SMR surgery + ablation + LAAO IIa B, TEER IIb B.
- Verify 4 **fixed**: ESC 2025 no longer uses 0.20 cm² / 30 mL for SMR; severe = EROA 0.40 cm² (0.30 cm² if the
  orifice is elliptical), and EROA 0.30 cm² / RVol 45 mL mark prognostic significance in SMR.
- Fixed: serial LV change without crossing thresholds is ACC/AHA 2020 class 2b ("consider"), not a plain indication.
- Consistency with ch. 263 topics: MR India statement (pure MR commoner in the young) now matches ms-diagnosis.
- Not re-verified by search (kept, standard values): ACC/AHA 2020 grading numbers and stage table, COAPT/MITRA-FR
  baseline figures, CTSN 2016, posteromedial papillary single supply.
