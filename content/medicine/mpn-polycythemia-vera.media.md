# Media plan: mpn-polycythemia-vera (topic 1 of 2, Harrison's 21e ch. 103)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). No picture
placed; one active lesson (the chapter's only lesson). No video.

- `h-mpv-mpn`: none. Driver mutations are a table; a JAK-STAT pathway cartoon would be a later own diagram, not a
  found picture.
- `h-mpv-pv`: picture `b-mpv-marrow-img` after `b-mpv-criteria` (picture pass, 18 Dec 2026): PV trephine,
  hypercellular panmyelosis with pleomorphic megakaryocytes and a reticulin panel (Sage Open Pathol 2026, CC BY 4.0).
  Plethora still not shown (a face). The erythrocytosis work-up is the algorithm `b-mpv-algo`.
- `h-mpv-tx`: active lesson `b-mpv-lesson` (work-up to treatment plan by risk). Phlebotomy targets are a pearl and a
  table; no picture teaches them.
- `h-mpv-course`: none. Complications are a list.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| pv-marrow-panmyelosis | https://pmc-oa-opendata.s3.amazonaws.com/PMC13878127.1/10.1177_30502098261510806-fig4.webp | Bone marrow in polycythaemia vera, hypercellular panmyelosis and pleomorphic megakaryocytes (Figure 4) | Biopsy: Sage Open Pathol 2026;19:30502098261510806, CC BY 4.0, via PMC | 011c3d293befd79ec25ae371256447c97c9d59975ca7df1c8f072fbf219a655b |

Licence read from the PMC S3 .json (license_code "CC BY", 4.0 in the article). Size 1600 x 908. No face, no brand name.

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 103; `source.pages` 802 to 808. No block-level pages, figure numbers or quotations.
- Scope: topic 1 of 2 (MPN overview, drivers, classification, PV). ET and myelofibrosis are in `mpn-et-myelofibrosis`;
  CML in ch. 105 (`cml-*`). Acquired von Willebrand syndrome is mentioned in both MPN topics in the same words
  (above about 1,000 × 10⁹/L; check ristocetin cofactor).
- Tuning: 4 sections, 32 blocks, 6 questions (1, 2, 2, 1), 18 cards (5, 5, 5, 3), 0 pictures, 1 lesson.
  Warm-up: `q-mpv-calr`, `q-mpv-hct`.

## Verify

1. Driver frequencies in the table (JAK2 V617F about 95/55/60%; exon 12 about 3%; CALR about 25% in ET and PMF; MPL
   3 to 5% ET and 5 to 8% PMF; triple negative 10 to 15% ET, 5 to 10% PMF).
2. WHO 2022 PV criteria: thresholds (16.5/16.0 g/dL; 49/48%) and the marrow-optional clause (18.5/16.5 g/dL;
   55.5/49.5%) carried from WHO 2016 into the 5th edition and ICC.
3. CYTO-PV (2013): "about four times" the rate of cardiovascular death and major thrombosis in the 45 to 50% arm.
4. ELN 2021 indications for cytoreduction in low-risk PV (platelets above about 1,500 × 10⁹/L; progressive
   leucocytosis; symptomatic splenomegaly; poor phlebotomy tolerance; symptom burden).
5. Ropeginterferon approval dates (EMA 2019, FDA 2021) and dosing interval "every two to four weeks".
6. SGLT2 inhibitors listed as a cause of secondary erythrocytosis.
7. Median survival "about 14 to 15 years".
8. Pregnancy: LMWH for 6 weeks after delivery.
9. India blocks: hydroxyurea (hydroxycarbamide) on NLEM 2022; ropeginterferon availability in India; the named
   sources are generic (no specific study cited); high-altitude erythrocytosis wording.

## Review (reviewer agent, 15 Dec 2026)

Confirmed: WHO 2022/ICC PV criteria and marrow-optional clause (unchanged from WHO 2016); driver frequencies;
CYTO-PV (Marchioli, NEJM 2013; HR about 3.9); ELN 2021 risk groups, haematocrit below 45%, low-risk cytoreduction
indications and interferon preference in the young (Marchetti, Lancet Haematol 2022); ropeginterferon EMA 2019, FDA
2021, every 2 to 4 weeks; SGLT2 inhibitors as a cause; hydroxyurea 500 mg on NLEM 2022 (sections 7.1 and 8.1; checked
in the NLEM PDF). India sources replaced with named studies: Maddali et al., Hematol Oncol Stem Cell Ther 2021
(Vellore, 407 MPNs; driver data added to the block) and Nath et al., Defence Sci J 1984 (chronic mountain sickness).
Still uncertain: ropeginterferon has no Indian approval found (text says "not widely available"); median survival
14 to 15 years is a range across series.
