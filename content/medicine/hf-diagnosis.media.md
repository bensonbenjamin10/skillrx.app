# Media plan: hf-diagnosis (topic 2 of 2: heart failure, symptoms, stages and diagnosis)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1).
1 picture placed, no video. This topic holds the chapter's one active lesson (`b-hfd-lesson`, five steps, 6 minutes,
closing the HFpEF section): working up one breathless patient from bedside to a named cause.

- `h-hfd-clinical`: none placed. Wanted later: a photo or short clip of a raised JVP with hepatojugular reflux (video
  teaches it far better than a still). None found with an open licence and no identifiable face.
- `h-hfd-stages`: none. Stages and NYHA are tables and lists; a picture would add nothing.
- `h-hfd-tests`: none placed. Wanted: a PA chest X-ray of cardiogenic pulmonary oedema with labelled cardiomegaly,
  upper-lobe diversion, Kerley B lines and effusion, after `b-hfd-ecg-cxr`. Two CC BY candidates rejected: PMC12951812
  Fig 6 shows a thickened horizontal fissure, not clear Kerley B lines; PMC12645513 Fig 2 is two small films from an
  Eisenmenger patient where the signs cannot be seen at phone size.
- `h-hfd-hfpef`: one picture. `b-hfd-strain-image` after `b-hfd-amyloid`: longitudinal strain bull's-eye with relative
  apical sparing (PMC13713216 Fig 3, Cureus 2026, CC BY 4.0; library id `hf-amyloid-apical-sparing`). Teaches the
  "cherry on top" pattern, a red flag a learner must recognise on sight. A DPD scintigram (PMC13812933) was rejected
  for size (600 px).
- `h-hfd-india`: none. A practice note and a trap; nothing to picture.

## Drafting notes (builder, 14 Dec 2026)

- Source: Harrison's 21e ch. 257, `source.pages` the whole chapter 1930 to 1939. No block-level pages or figures.
- Scope: clinical features, haemodynamic profiles (named only), staging, natriuretic peptides, ECG, X-ray, echo,
  work-up, HFpEF scores and mimics. Treatment is a pointer to ch. 258's note (`b-hfd-pointer`).
- Verify:
  1. ESC 2021 natriuretic peptide thresholds: non-acute NT-proBNP 125 / BNP 35 pg/mL; acute NT-proBNP 300 / BNP 100.
  2. Rule-in row: ICON age bands (<50, 50 to 75, >75: 450, 900, 1,800 pg/mL) and "BNP above 400 pg/mL" as rule-in
     (older BNP data; consider removing the BNP cell if unsupported).
  3. "Obesity can halve natriuretic peptides" (magnitude).
  4. Framingham criteria as listed (CVP >16 cm water; weight loss >4.5 kg in 5 days; vital capacity down a third).
  5. ACC/AHA 2022 stage B wording (includes raised NP or persistently raised troponin).
  6. ESC iron deficiency definition (ferritin <100, or 100 to 299 with TSAT <20%), unchanged in the 2023 update.
  7. H2FPEF items and bands (Reddy 2018): obesity 2, ≥2 antihypertensives 1, AF 3, PASP >35 1, age >60 1, E/e' >9 1;
     0 to 1 low, 6 to 9 high.
  8. HFA-PEFF: ≥5 HFpEF, 2 to 4 step F1, ≤1 unlikely; diastolic stress echo average E/e' ≥15; invasive PCWP ≥15 at
     rest or ≥25 on exercise.
  9. Cardiothoracic ratio above 0.5; "a completely normal ECG makes HFrEF unlikely" (ESC 2021).
  10. India block: CSI accepting echo first when NT-proBNP is unaffordable (check the 2018 position statement text);
      anaemia common in Indian HF registries.
  11. Amyloid red flags list (ESC 2021 / ESC 2021 position statement on cardiac amyloidosis).
- Tuning: 5 sections, 43 blocks, 8 questions (2, 2, 2, 2, 0), 17 cards (4, 3, 4, 4, 2), 1 picture, 1 lesson.
  Warm-up `q-hfd-stage`, `q-hfd-obese`. Aliases avoid the printed chapter title.

## Review (reviewer agent, 14 Dec 2026)

- Confirmed: 1 (ESC 2021 thresholds 125/35 non-acute, 300/100 acute); 2 (ICON age bands 450/900/1,800);
  3 (obesity lowers NPs by up to about half; HFA-PEFF and later work); 4 (Framingham, McKee 1971); 5 (ACC/AHA 2022
  stage B includes raised NP or persistent troponin); 6 (iron deficiency definition, unchanged in 2023 update);
  7 (H2FPEF, Reddy, Circulation 2018); 8 (HFA-PEFF, Pieske 2019); 9; 11 (ESC 2021 amyloid red flags, bone
  scintigraphy with light chains).
- Fixed: 2, BNP >400 rule-in kept but labelled an older consensus value (not ICON). 10, the claim that CSI
  "accepts" echo first could not be verified in the 2018 text; reworded as our own advice (echo is needed anyway to
  classify) and the card changed to match; anaemia line no longer cites registries. Lesson step `st-h2fpef` no
  longer says "before the echo" (the score uses echo values). Card `c-hfd-amyloid-test` now sources `b-hfd-amyloid`.
- Lesson arithmetic checked: H2FPEF 6 (2+1+0+1+1+1); TR 3.1 m/s gives PASP about 43 mmHg with RAP 5.
