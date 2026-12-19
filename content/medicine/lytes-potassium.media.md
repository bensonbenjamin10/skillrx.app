# Media plan: potassium disorders, with calcium, magnesium and phosphate in brief (topic 3 of 3)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed, no video, no active lesson (the chapter's lesson is in `lytes-hyponatraemia`).

- `h-k-low`: none. Causes are a table and the approach is text; no picture teaches it.
- `h-k-low-rx`: one picture.
  1. `b-k-uwave-image`, after `b-k-low-effects`: 12-lead ECG at potassium 2.7 with flat T waves and U waves in V2 to
     V3 (kind scan). The ECG sign must be seen.
- `h-k-high`: one picture.
  2. `b-k-peaked-image`, after `b-k-ecg`: 12-lead ECG with bradycardia and circled peaked T waves in V3 and V4 (BRASH
     case) (kind scan). Peaked T waves are the exam image.
- `h-k-emergency`: none. Steps and doses are a list and a table.
- `h-k-camgp`: none. Brief pointer section; Chvostek/Trousseau pictures belong in the parathyroid chapter.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| lytes-hypokalaemia-u-waves-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC12971383.1/CCR3-14-e72272-g001.jpg | Hypokalaemia ECG with flattened T waves and prominent U waves (Figure 1) | ECG: Clin Case Rep 2026;14(3):e72272, CC BY 4.0, via PMC | e275c34a664a615b1de375717062a917015dc53e21470889302b44fc70d84e8d |
| lytes-hyperkalaemia-peaked-t-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC13708270.1/cureus-0018-00000116978-i01.webp | Hyperkalaemia ECG with bradycardia and peaked T waves (Figure 1) | ECG: Cureus 2026;18(9):e116978, CC BY 4.0, via PMC | 172f065e0cda93a925462eafbc70645e1bf6ba1ef166e9b500be4648bad92172 |

709 × 351 px and 1600 × 898 px. Both `license_code` "CC BY" in the PMC open-data JSON. No faces, names or brands.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 53; `source.pages` 338 to 355. No block-level pages, figures or quotations.
- Calcium is deliberately brief, with a pointer to the parathyroid and calcium chapter (no chapter number given).
- Tuning: 5 sections, 43 blocks, 11 questions (2, 2, 3, 3, 1), 19 cards (5, 3, 4, 4, 3).

## Verify

1. UKKA 2023 acute hyperkalaemia: grades (5.5 to 5.9, 6.0 to 6.4, 6.5 or more); calcium gluconate 10% 30 mL or
   chloride 10 mL; insulin 10 units with 25 g glucose over 15 minutes; 10% glucose 50 mL/h for 5 hours if pre-glucose
   below 7 mmol/L; glucose checks for 6 hours; salbutamol 10 to 20 mg for severe; SZC 10 g three times daily up to
   72 hours for moderate and severe; bicarbonate only with acidosis; calcium resonium not for emergencies; potassium
   rechecks at 1, 2, 4, 6, 24 hours.
2. Insulin effect size (0.6 to 1 mmol/L) and duration (4 to 6 hours); calcium duration 30 to 60 minutes.
3. Urine K:creatinine cut-off 1.5 mmol/mmol (13 mmol/g) for renal loss.
4. Peripheral IV KCl: 10 mmol/h, 40 mmol/L; up to 20 mmol/h with monitoring. DKA insulin hold below 3.3 (ADA 2024).
5. Deficit wording "a few hundred mmol" for a fall from 4 to 3.
6. KDIGO Controversies (Clase et al, Kidney Int 2020;97:42-61): RAASi continuation with enablers and diet statement.
7. Patiromer onset (hours), drug separation 3 hours, hypomagnesaemia.
8. India blocks: Maurya, Kalita, Misra Postgrad Med J 2010 citation; MoHFW snakebite STG 2017 and NAPSE 2024 names;
   hump-nosed pit viper AKI and sea-snake rhabdomyolysis.
9. Corrected calcium 0.8 mg/dL per 1 g/dL; calcium gluconate 10 to 20 mL for symptomatic hypocalcaemia; MgSO4 2 g IV
   over 10 to 15 minutes for torsades.
10. Picture 2 caption: the case patient was on digoxin with AKI (from the article text); the circled leads read V3 and V4.

## Review (reviewer agent, 15 Dec 2026)

- UKKA guideline (2023, updated July 2026) checked: grades, insulin 10 units with 25 g glucose, 10% glucose 50 mL/h for
  5 h if glucose below 7, glucose checks to 6 h, salbutamol 10 to 20 mg add-on, K checks at 1, 2, 4, 6, 24 h, no routine
  bicarbonate or calcium resonium: confirmed. Fixed: calcium gluconate over 10 minutes and chloride over 5 minutes;
  SZC recommended for severe and considered for moderate (was "for moderate and severe").
- Fixed: DKA insulin hold threshold 3.3 to above 3.5 mmol/L (2024 ADA/EASD/JBDS hyperglycaemic crises consensus,
  Umpierrez et al, Diabetes Care 2024).
- Items 2, 3, 5, 6, 7, 9: standard values, unchanged. Item 8: Maurya/Kalita/Misra citation not located by search; left as
  named by the builder, flag for the content head.
