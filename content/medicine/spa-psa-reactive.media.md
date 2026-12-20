# Media plan: spa-psa-reactive (topic 2 of 2: Psoriatic, reactive and IBD-related arthritis)

Harrison's 21e ch. 362, pages 2790-2801. 2 pictures placed. No active lesson (the chapter's one lesson is in `spa-axial`).

- `h-spap-psa`: two pictures. `b-spap-dactylitis-image`, after `b-spap-signs`: dactylitis in PsA beside gout, CPPD and
  sarcoid dactylitis. Why: a sausage digit is a sign to recognise, and the panel teaches its differential.
  `b-spap-xray-image`, after `b-spap-xray`: marginal DIP erosions with periosteal new bone and preserved bone density.
  Why: shows "erosion with new bone" and contrasts with the central erosions of erosive hand OA (the OA note).
- `h-spap-psa-tx`: none. Drug choice by domain is a table and an algorithm.
- `h-spap-rea`: none. A keratoderma blennorrhagicum photo was searched for; the one CC BY case (Front Immunol 2024) showed
  treatment-response panels, not a clean teaching image.
- `h-spap-ibd`: none. The three patterns are a table.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| psa-dactylitis-differential | https://pmc-oa-opendata.s3.amazonaws.com/PMC13400733.1/43856_2026_1730_Fig4_HTML.jpg | Dactylitis in psoriatic arthritis, gout, CPPD disease and sarcoidosis (Figure 4) | Photo: Commun Med (Lond) 2026;6:412, CC BY 4.0, via PMC | 1dfd3d452a6f1febed54653546629b716b1af974bc918077ca0d36da958efae0 |
| psa-dip-marginal-erosions-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC9498090.1/diagnostics-12-02134-g007.jpg | Hand X-ray in psoriatic arthritis: marginal erosions of the distal interphalangeal joints (Figure 7) | X-ray: Diagnostics (Basel) 2022;12(9):2134, CC BY 4.0, via PMC | dc8a5fd13b2fdbf1df033634d4f04c6afa4c79feda7e70fd0cf2086238ae9c21 |

Licences checked in each article's S3 .json (`license_code` "CC BY"). Sizes 675x372 and 742x688 (long side at least 640).
No faces or brand names. Neither sha256 is used by another note.

## Drafting notes (builder, 15 Dec 2026)

- Own words, from knowledge of the chapter and the named guidelines; no block-level pages.
- Tuning: 8 questions (2, 2, 2, 2 per section), 14 cards (5, 3, 4, 2), 2 pictures, no lesson. Warm-up `q-spap-pattern`,
  `q-spap-rea-sterile`.

## Verify

1. PsA in "roughly a quarter" of psoriasis; arthritis before skin in "about 1 in 7"; nail disease in most PsA.
2. CASPAR (Taylor 2006) items and points; current psoriasis 2, all others 1; 3 needed.
3. GRAPPA 2021 domains and drug table; EULAR 2023 (Gossec, Ann Rheum Dis 2024): csDMARD first in peripheral disease,
   MTX if skin relevant; bDMARD without preference order; JAKi after bDMARD or when bDMARD not appropriate, with safety
   caveats; apremilast for mild disease; IL-23 class not for axial disease; IL-17 avoided in IBD.
4. Reactive arthritis: 1 to 4 weeks after trigger; most settle in 6 to 12 months; antibiotics do not alter post-enteric
   arthritis; chronic disease treated with sulfasalazine or MTX.
5. Enteropathic types 1 and 2 (Orchard classification): fewer than 5 vs 5 or more joints.
6. India: psoriasis prevalence 0.44 to 2.8% (Dogra and Yadav, IJDVL 2010); NCVBDC chikungunya guideline title and year (2016).

### Reviewer check (15 Dec 2026, different agent)

- Confirmed: 1 (rounded); 2 (Taylor 2006: current psoriasis 2, others 1, need 3; q-spap-caspar scores 5); 3 (Gossec,
  Ann Rheum Dis 2024: csDMARD fast, MTX if skin; bDMARD without order; JAKi after bDMARD or if unsuitable, with risk
  caveats; apremilast mild disease; IL-23 class not axial; GRAPPA 2021 domains); 4; 5 (Orchard 1998); 6 (Dogra and
  Yadav, IJDVL 2010: 0.44-2.8%; NVBDCP chikungunya clinical management guideline 2016).
- Fixed: reactive arthritis pathogenesis (Chlamydia persists in the synovium as non-culturable organisms, so "antigens,
  not live organisms" was wrong). Removed an unsourced claim that Indian societies advise screening every psoriasis
  patient (advice kept, attribution dropped). IBD pearl: upadacitinib also treats Crohn disease.
