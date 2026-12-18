# Media plan: vasculitis-pan-kawasaki-other (topic 3 of 3: PAN, Kawasaki, IgA vasculitis, cryoglobulinaemia, Behcet)

Harrison's 21e ch. 363, pages 2802 to 2816. 2 pictures placed, no video, no lesson.

- `h-vpo-pan`: none. A renal angiogram with microaneurysms would teach well; none with an accepted licence and size
  was found within the chapter's 20-minute picture cap. Candidate for a later pass.
- `h-vpo-kd`: one picture.
  1. `b-vpo-kd-image`, after `b-vpo-kd-criteria`: an infant's fingers with periungual desquamation. Caption says it
     comes too late to diagnose. No face. Partial printed motif on the sleeve, not a brand.
- `h-vpo-iga`: one picture.
  2. `b-vpo-purpura-image`, after `b-vpo-iga`: palpable purpura on a child's lower legs. No face.
- `h-vpo-behcet`: none. Oral ulcer photos found would show part of a face; ICBD table and text suffice.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| kawasaki-periungual-desquamation | https://pmc-oa-opendata.s3.amazonaws.com/PMC13454392.1/fped-14-1865309-g003.webp | Periungual desquamation in an infant with Kawasaki disease (Figure 3) | Photograph: Front Pediatr 2026;14:1865309, CC BY 4.0, via PMC | e02b4b637bef4a355c90acabb89f9fa42f68d2b5708d44411e6d9ac922d28d23 |
| iga-vasculitis-palpable-purpura-legs | https://pmc-oa-opendata.s3.amazonaws.com/PMC13804789.1/cureus-0018-00000118640-i01.webp | Palpable purpura on the legs of a child with IgA vasculitis (Figure 1) | Photograph: Cureus 2026;18(10):e118640, CC BY 4.0, via PMC | 188043638004af80b7ce50aeaf0a51597d7a7f56dec50399033ce0ae95dbe6df |

Both licence_code "CC BY" from the S3 .json. 850 x 1131 and 1600 x 892 px. Checked by eye. Neither sha256 is used by
another note (grepped).

## Drafting notes (builder, 15 Dec 2026)

- Tuning: 4 sections, 39 blocks, 8 questions (2, 2, 2, 2), 17 cards (4, 4, 5, 4), 2 pictures, 0 lessons.
  Warm-up: `q-vpo-pan`, `q-vpo-kd`.
- Cryoglobulinaemic MPGN is also in `gn-rpgn` (`b-gnr-mpgn`); consistent (DAAs for HCV).

## Verify

1. Untreated Kawasaki coronary aneurysm rate "about a quarter"; with IVIG "a few per cent"; IVIG resistance 10 to 20%.
2. AHA 2017: aspirin moderate or high dose then 3 to 5 mg/kg; echo at diagnosis, 1 to 2 and 4 to 6 weeks; infant
   with 7 days or more of unexplained fever should be evaluated.
3. India KD source: Singh S et al. Indian Pediatr 2016;53:119-24, title and pages to confirm. BCG-site reaction as an
   early clue.
4. EULAR/PRINTO/PRES 2010 IgA vasculitis criteria wording; urine follow-up 6 to 12 months (SHARE 2019).
5. Behcet EULAR 2018: apremilast for oral ulcers; azathioprine for eye; immunosuppression for venous thrombosis with
   anticoagulation optional after excluding PA aneurysm.
6. ICBD 2014 points (pathergy optional, 1 point; threshold 4).
7. HBV-PAN regimen (short steroid, antiviral, plasma exchange): French Vasculitis Study Group (Guillevin L et al.
   Medicine (Baltimore) 2005;84:313-22, cited in q-vpo-hbv): confirm citation.
8. India HBV block: "intermediate burden" wording; UIP birth dose.

## Review (reviewer agent, 15 Dec 2026)

Fixed: low-dose aspirin "until echo at 6 to 8 weeks is normal" changed to "4 to 6 weeks shows no coronary change"
(AHA 2017; block b-vpo-kd-tx and its card), matching the echo schedule in the same block. Confirmed: AHA 2017 criteria,
IVIG 2 g/kg within 10 days, IVIG resistance 10 to 20% (fever 36 h after infusion), infant 7-day fever rule; Singh S
et al. Indian Pediatr 2016;53:119-24 (indianpediatrics.net); EULAR/PRINTO/PRES 2010 IgA vasculitis criteria; ICBD
2014 points; EULAR 2018 Behcet (apremilast, azathioprine, immunosuppression for venous thrombosis, anticoagulation
only after excluding PA aneurysm); CHCC 2012 PAN definition; Guillevin 2005 HBV-PAN citation.
