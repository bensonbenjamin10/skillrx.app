# Media plan: Reading the peripheral blood film: the key cells and what they mean (topic 1 of 1, Harrison's 21e ch. 62)

Wave 3 light note. Two pictures (one reused, one new), no video, no active lesson. `source.pages` is the whole chapter, 424-430.

- `h-sm-read`: none, why: a picture of where to read on a slide is low yield; the text and the clumping trap carry it.
- `h-sm-red`: **two images**. `b-sm-schisto-image`: schistocytes and helmet cells, the film finding that is an
  emergency (TTP). Reused file: same sha256 as `b-hma-schisto-image` in haemolysis-microangiopathic-acquired (and
  `b-plb-schisto-image` in platelet-ttp-hit-vwd); source.title and source.credit copied exactly.
  `b-sm-target-image`: target cells, new. The only key red cell shape not already in the library. The photo is a
  little low in contrast; the ringed pattern is visible at full width. Spherocytes, sickle cells, teardrops and bite
  cells are already pictured in their own notes and are cross-referred, not repeated (wave 3 cap: 2 pictures).
- `h-sm-incl`: none, why: Howell-Jolly bodies (pneumococ-disease-vaccines) and falciparum rings and gametocytes
  (malaria, malaria-diagnosis-treatment) are already pictured in those notes; the table carries the rest.
- `h-sm-white`: none, why: blasts with Auer rods (aml-diagnosis-treatment) and hypersegmented neutrophils
  (mega-causes-clinical) are pictured in their own notes; over the cap here.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| maha-schistocyte-smear (already in the library; reuse, no new import) | https://pmc-oa-opendata.s3.amazonaws.com/PMC13625601.1/cureus-0018-00000115520-i01.webp | Peripheral blood smear showing schistocytes, including helmet cells (Figure 1) | Smear: Cureus 2026;18(8):e115520, CC BY 4.0, via PMC | da6846d040e461cfaf30a1c12d99d98b487e0fa786824e6a4ecbf456710f03a7 |
| smear-target-cells-hbc | https://pmc-oa-opendata.s3.amazonaws.com/PMC13050268.1/cureus-0018-00000104722-i01.jpg | Peripheral blood smear with target cells in haemoglobin C (Figure 1) | Smear: Cureus 2026;18(3):e104722, CC BY 4.0, via PMC | 5616789a3ced3456728e8df02a438bd8a5a83ddd2b9332cf8e9d69096221a30d |

New picture: 750 x 393 px, licence_code "CC BY" in the S3 .json (Cureus 2026;18(3):e104722), no faces or brand names.

## Drafting notes (builder, 17 Dec 2026)

- Original writing from Harrison's 21e ch. 62. Cross-referred by exact title, not repeated: "TTP, HIT, von
  Willebrand disease and platelet function"; "Microangiopathic, infective and toxic haemolysis"; "Haemolytic anaemia:
  the approach, and the inherited membrane and enzyme defects"; "Thalassaemias, HbE and methaemoglobinaemia";
  "Severe malaria: recognise it and treat it"; "Diagnosing and treating uncomplicated malaria, and preventing it";
  "Acute promyelocytic leukaemia and the emergencies of AML"; "Vitamin B12 and folate deficiency: causes, blood and
  nerves".
- Tuning: 4 sections, 24 blocks, 5 questions (0, 1, 2, 2), 12 cards (3, 4, 3, 2), 2 pictures, 0 lessons.
  Warm-up: `q-sm-hj`, `q-sm-pseudo`.

## Verify

1. Schistocyte threshold: more than 1% in adults supports thrombotic microangiopathy (ICSH 2021 update; earlier ICSH 2012).
2. Normal red cell diameter 7-8 micrometres, about the size of a small lymphocyte nucleus; central pallor about one third.
3. Hypersegmentation definition: any neutrophil with 6 lobes, or more than 5% with 5 lobes.
4. Sickle cells are not usually seen on the film in sickle trait.
5. National malaria programme: confirm every suspected case by microscopy or bivalent RDT before treatment (National Drug Policy on Malaria 2013; NFME 2016-2030).
6. HbE commonest in the north-east and east of India; sickle gene in tribal belts of central and western India (NSCAEM 2023).
7. ATRA started on suspicion of APL from the film, before genetic confirmation (ELN/NCCN practice).
8. Pappenheimer bodies are iron granules seen in sideroblastic anaemia and hyposplenism.

## Review (reviewer agent, 17 Dec 2026)

Checked every block, question, distractor and card. Confirmed: items 1-8 above (ICSH 2021 keeps >1% schistocytes in adults; hypersegmentation definition; Pappenheimer bodies; Pf/Pv film features; NSCAEM 2023). Consistent with haemolysis, thalassaemia, B12, ITP/TTP and APL notes.
Fixed: programme name NVBDCP -> NCVBDC (renamed 2021) in sources and guidelines, matching malaria-diagnosis-treatment.
Pictures: both opened and viewed. Schistocyte file sha256 matches; title and credit identical to haemolysis-microangiopathic-acquired and platelet-ttp-hit-vwd. Target-cell picture: PMC13050268 licence_code "CC BY", Figure 1 is target cells (Giemsa, x1000) in heterozygous HbC, so caption "HbC trait" is right; alt text matches what is visible.
