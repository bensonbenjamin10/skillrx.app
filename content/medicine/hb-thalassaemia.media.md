# Media plan: hb-thalassaemia (topic 2 of 2, Harrison's 21e ch. 98)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures placed (picture pass, 18 Dec 2026), no video, no active lesson (the chapter's one lesson is in `hb-sickle-cell`).

- `h-hbt-genetics`: `b-hbt-hbh-inclusions`, after the alpha-thalassaemia table: a brilliant cresyl blue film with one
  golf-ball HbH inclusion cell. Picture pass 18 Dec 2026; CC BY 4.0, 738 x 500.
- `h-hbt-beta`: `b-hbt-skull-xray`, after `b-hbt-major`: a lateral skull X-ray with a hair-on-end vault in
  beta-thalassaemia (no face visible, bone only). Picture pass 18 Dec 2026; CC BY 4.0, 750 x 769. A smear of trait or
  major is still wanted; the candidates found were mixed with sickle cells or CML. Later pass.
- `h-hbt-treat`: none. Transfusion targets and chelators are numbers and a table; a cardiac T2* map could teach but
  none was found in the time cap.
- `h-hbt-methb`: none placed. A photo of chocolate-brown blood beside normal blood would teach the sign; none found
  under CC BY in the time cap.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| hbh-golf-ball-inclusions | https://pmc-oa-opendata.s3.amazonaws.com/PMC11872431.1/gr3.jpg | Brilliant cresyl blue stain showing golf-ball HbH inclusion bodies in alpha-thalassaemia (Figure 3) | Stain: Hematol Transfus Cell Ther 2025;47(1):103739, CC BY 4.0, via PMC | 7658cb3695fec97c80dd645d62eb4f850cef7f22d96480795923373d4fcd0f21 |
| thal-hair-on-end-skull-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC11299045.1/cureus-0016-00000063945-i01.jpg | Lateral skull X-ray with a hair-on-end appearance in beta-thalassaemia (Figure 1) | Radiograph: Cureus 2024;16(7):e63945, CC BY 4.0, via PMC | bff3f75186d9a52c36c13689128f41f997eaeb54cc2cc32aec29b6dc16571b45 |

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 98; `source.pages` 754 to 765. No block-level pages, figure numbers or quotations.
- Scope: thalassaemias, HbE, methaemoglobinaemia and the other variants (HbC, unstable, altered affinity). Haemoglobin
  structure, the switch, HPLC and sickle cell disease are in `hb-sickle-cell`. Microcytosis from iron deficiency is in
  `ida-iron-deficiency`; G6PD deficiency (relevant to methylene blue) in `haemolysis-approach-inherited`.
- Tuning: 4 sections, 34 blocks, 6 questions (1, 1, 2, 2 per section), 17 cards (3, 5, 5, 4), 0 pictures.
  Warm-up: `q-hbt-trait`, `q-hbt-methb`.

## Verify

1. India: beta-thalassaemia carriers 3 to 4% overall, 5 to 17% in named communities; HbE carriers "20 to 50%" in
   parts of Assam and the North-East; 10,000 to 15,000 affected births a year (ICMR multicentre data, NHM 2016).
2. IVS1-5 (G to C) as the commonest Indian beta mutation; "five mutations account for most alleles".
3. TIF 2021: start transfusion at Hb below 7 g/dL twice two weeks apart, or clinical criteria; pre-transfusion 9.5 to
   10.5 g/dL (11 to 12 with heart disease); every 2 to 5 weeks; post-transfusion not above 14 to 15 g/dL;
   phenotype matching ABO, Rh (C, c, D, E, e), Kell.
4. Chelation start after 10 to 20 transfusions or ferritin above 1,000; cardiac T2* thresholds 20 and 10 ms; cardiac
   MRI from about age 10. Chelator doses: deferasirox film-coated 14 to 28 mg/kg; deferiprone 75 to 100 mg/kg in
   three doses; desferrioxamine 20 to 60 mg/kg over 8 to 12 hours.
5. Splenectomy threshold "200 to 220 mL/kg/year" and age above 5.
6. Luspatercept: BELIEVE (TDT, 2019) and BEYOND (NTDT); "by a third or more".
7. HSCT cure "about 90%" in children (Pesaro class 1 and 2); betibeglogene and exa-cel approvals for TDT.
8. Methaemoglobinaemia symptom levels (15, 20 to 30, 50, 70%); methylene blue thresholds (20% with symptoms, 30%
   without) and dose 1 to 2 mg/kg over 5 minutes.
9. Thalassemia Bal Sewa Yojana funded by Coal India CSR; nitrate-rich groundwater in Rajasthan; BIS IS 10500:2012
   nitrate limit (45 mg/L).

### Reviewer check (15 Dec 2026)

- Fixed: carrier rate now "about 3%" with the ICMR six-city study (Mohanty D et al., J Community Genet 2013;4:33-42: 2.78% overall, 1.48 to 3.96% by city; HbE trait 23.9% in Dibrugarh). "HbE 20 to 50%" removed. 10,000 to 15,000 births kept as the NHM 2016 estimate.
- Fixed: Colah 2017 citation is Pediatr Hematol Oncol J 2017 ("Burden of thalassemia in India"), not Expert Rev Hematol.
- Fixed: NTDT guideline is TIF 3rd edition 2023.
- Fixed: luspatercept figures named: BELIEVE about 70% vs 30% with a 33% or more reduction in any 12 weeks; BEYOND Hb rise in NTDT.
- Fixed: methaemoglobin confusion from 30 to 50%.
- Confirmed: TIF 2021 transfusion start, 9.5 to 10.5 target, 14 to 15 ceiling, ABO/Rh/Kell; chelator doses; T2* 20 and 10 ms; splenectomy 200 to 220 mL/kg/yr after age 5; methylene blue 1 to 2 mg/kg at 20%/30%; IS 10500 nitrate 45 mg/L; TBSY funded by Coal India CSR.
