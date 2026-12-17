# Media plan: less common lymphoid and myeloid malignancies (topic 1 of 1, Harrison's 21e ch. 110)

Wave 3 light note. One line per level-1 section: the media it carries, or none and why. 1 picture, no video, no
active lesson.

- `h-rh-hcl`: `b-rh-hcl-smear`, hairy cells on a Wright-Giemsa blood smear. The circumferential projections are the
  morphological sign the name comes from and are asked in exams; words alone do not convey them.
- `h-rh-lgl`: none. A large granular lymphocyte looks like any large lymphocyte at phone size; flow cytometry carries
  the diagnosis.
- `h-rh-mast`: none. A Darier sign photograph would teach, but none without identifiable features was sought within
  the wave 3 budget; the brief section relies on prose.
- `h-rh-histio`: none. The histiocytoses are taught by the comparison table.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| hairy-cell-leukaemia-smear | https://pmc-oa-opendata.s3.amazonaws.com/PMC12766535.1/cureus-0018-00000100803-i01.jpg | Hairy cells on a peripheral blood smear (Figure 1) | Smear: Cureus 2026;18(1):e100803, CC BY 4.0, via PMC | d5eb7fc89ff0cb173a19fdfd76b6eb7e80b2b04a44f2948847ad92f8d1fe1074 |

Licence checked in the S3 JSON: `license_code` "CC BY". 750 x 750 px; no faces, no brand names.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 110, pages 855 to 865. Original writing; guidelines named only.
- Tuning: 4 sections, 25 blocks (21 non-heading), 6 questions (2, 1, 1, 2), 11 cards (4, 2, 2, 3), 1 picture,
  0 lessons. Warm-up: `q-rh-hcl`, `q-rh-lgl`.
- Waldenström is given one block and cross-referred to "Treating myeloma, and AL amyloid, Waldenström and POEMS";
  anaphylaxis to "Anaphylaxis: recognition, IM adrenaline and what comes after". Mastocytosis has its own later
  chapter (ch. 354, wave 3 batch 42); keep the two consistent.

## Verify

1. HCL treatment thresholds (Grever 2017): Hb below 11 g/dL, platelets below 100,000/µL, ANC below 1,000/µL, or
   symptomatic splenomegaly.
2. HCL variant renamed "splenic B-cell lymphoma/leukaemia with prominent nucleoli" in WHO 2022 (ICC keeps HCL-v).
3. Moxetumomab withdrawn (2023), so not named; vemurafenib with rituximab for relapse (Tiacci 2021).
4. T-LGL: STAT3 mutations in about 30 to 40%; first-line methotrexate, cyclophosphamide or ciclosporin.
5. Systemic mastocytosis: KIT D816V in over 90 to 95% of adults; WHO 2022 criteria (tryptase above 20 ng/mL minor
   criterion; CD30 added in WHO 2022); midostaurin and avapritinib for advanced SM.
6. LCH and ECD: BRAF V600E in about half; vinblastine-prednisone for multisystem LCH; ECD CD1a negative.
7. BPDCN markers CD4, CD56, CD123, TCL1, TCF4; tagraxofusp approval (FDA 2018); availability in India.
8. India block: PMTPT guideline 2021 advice on TB screening before immunosuppression; cost contrast of generic
   cladribine and vemurafenib.

## Review (reviewer agent, 17 Dec 2026)

Checked against Grever 2017 HCL consensus, WHO-HAEM5 2022 and ICC 2022, Goyal 2022 adult LCH recommendations, and the
myeloma note for Waldenström.

- Picture: looked at the original file (750 x 750; four Wright-Giemsa panels of hairy cells with arrows; no faces, no
  brand names). S3 JSON `license_code` "CC BY"; sha256 matches; article Cureus 2026;18(1):e100803 Figure 1, caption
  "classical hairy cells with circumferential cytoplasmic projections". Alt text and caption match what is visible.
  Not used by any other note.
- Confirmed: Verify 1 (Hb under 11, platelets under 100,000, ANC under 1,000); 3 (moxetumomab withdrawn 2023, rightly
  unnamed; vemurafenib with rituximab, Tiacci NEJM 2021); 4 (STAT3 in about 30 to 40%); 5 (KIT D816V over 90%; tryptase
  above 20 ng/mL); 6 (BRAF V600E about half in LCH and ECD; ECD CD1a negative); 7 (tagraxofusp FDA December 2018,
  CD123-directed); 8 (PMTPT 2021 includes people on immunosuppressive therapy). Waldenström MYD88 L265P over 90%,
  consistent with the myeloma note, which carries BTK inhibitors.
- Fixed: WHO 2022 name is "splenic B-cell lymphoma/leukaemia with prominent nucleoli" (added "/leukaemia"); WHO 2022
  minor criterion now reads CD25, CD2 or CD30; added that low-dose avapritinib is approved for symptomatic indolent SM
  (FDA 2023).
- Still uncertain: availability and price of tagraxofusp in India (not stated in the note).
