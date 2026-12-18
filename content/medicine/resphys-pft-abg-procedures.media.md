Covers ch. 284, 285, 286, pages 2131-2146

# Media plan: Respiratory physiology at the bedside (grouped note, topic 1 of 1, Harrison's 21e ch. 284, 285, 286)

Wave 3 grouped note. `topic.chapter` is 284 and `source.pages` stays within ch. 284 (2131 to 2132), as WAVE3
requires; the physiology comes from ch. 285 (Disturbances of Respiratory Function) and the procedures from ch. 286
(Diagnostic Procedures in Respiratory Disease). Only ch. 284 is in book.json. No pictures, no video, no active
lesson.

- `h-rp-approach`: none. History and the four-place sorting are words, not a picture.
- `h-rp-pft`: one picture, `b-rp-fvl-shapes` (kind diagram, with longDescription), after `b-rp-pattern`: flow-volume loop shapes (normal, small airway, variable intrathoracic, fixed upper airway). CC BY. Added in the picture pass, 18 Dec 2026.
- `h-rp-hypox`: none. The worked calculation and the mechanism table teach it better than a figure.
- `h-rp-proc`: none. A bronchoscopy or EBUS photograph shows equipment rather than a finding; the clinical
  pictures live in the cross-referred notes (pleural effusion, lung cancer staging, TB diagnosis).

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| flow-volume-loop-patterns | https://pmc-oa-opendata.s3.amazonaws.com/PMC12301971.1/gr4.jpg | Flow-volume loop shapes: normal, small airway, variable intrathoracic and fixed upper airway obstruction (Figure 4) | Diagram: Respir Med Case Rep 2025;57:102262, CC BY 4.0, via PMC | 1ff6e625a038355b9ac486f3b2265d5665dee107ceb9952abf3628d94aad9eea |

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 284, 285, 286. Original writing.
- Tuning: 4 sections, 25 blocks, 5 questions (0, 2, 2, 1), 11 cards, 0 pictures, 0 lessons.
  Warm-up: `q-rp-fvc`, `q-rp-aa`.
- Cross-references by exact title: "Lung cancer: risk, screening, the nodule and staging"; "Pleural effusion:
  Light's criteria, tuberculous, parapneumonic and malignant effusions"; "Diagnosing tuberculosis, active and latent".

## Verify

1. ERS/ATS 2022 interpretation standard: obstruction by FEV1/FVC below LLN; bronchodilator response defined as
   more than 10% of the predicted value for FEV1 or FVC; severity graded by z-score.
2. Normal A-a gradient "under about 15 mmHg in the young", age estimate "age/4 + 4".
3. DLCO high in obesity and asthma (commonly stated; magnitude modest).
4. Thoracentesis volume of about 1.5 L at one sitting (BTS 2023 wording) and ultrasound guidance recommendation.
5. EBUS-TBNA as first mediastinal staging test ahead of mediastinoscopy (ACCP 2013, ESTS 2014).
6. India block sources: NTEP acceptance of BAL for NAAT (Xpert/Truenat); cited documents are the NSP 2017-25 and
   INDEX-TB 2016. Reviewer may prefer a more specific NTEP diagnostic algorithm citation.

## Review (reviewer agent, 17 Dec 2026)

Trimmed to 24 blocks: `b-rp-worked` removed (its opioid case duplicated `q-rp-aa` and gave the answer away); the
PE worked example moved into `b-rp-aa`; `q-rp-aa` now teaches `b-rp-aa` only.

1. Confirmed (Stanojevic et al., ERS/ATS technical standard on interpretive strategies, Eur Respir J 2022): LLN
   (z -1.645) for obstruction; GLI reference values; bronchodilator response >10% of predicted FEV1 or FVC; severity
   by FEV1 z-score (-1.65 to -2.5 mild, -2.5 to -4 moderate, below -4 severe), now stated. Added that GINA keeps
   12% and 200 mL for asthma, so the note agrees with "Asthma" and "COPD: causes, diagnosis and assessment".
2. A-a gradient <15 mmHg young, age/4 + 4: standard teaching estimate; kept.
3. High DLCO in asthma and obesity: confirmed as commonly reported, modest; kept.
4. BTS clinical statement on pleural procedures (Asciak et al., Thorax 2023;78:1143): image guidance for every
   thoracentesis (strong). It gives no fixed maximum volume; 1.5 L is the conventional limit (BTS 2010), worded "by
   convention" and consistent with "Pleural effusion". Guideline list corrected.
5. EBUS-TBNA first (ACCP 2013, ESTS 2014): confirmed.
6. India sources replaced with NTEP Training Modules 2021 (integrated diagnostic algorithm: BAL and other
   specimens to NAAT) plus INDEX-TB 2016. Pattern-table row renamed "Isolated low DLCO" (anaemia is not vascular).

## Review, second pass (reviewer agent, 17 Dec 2026)

- At 24 blocks after the first pass; no further trim needed. Question placement checked (none sits directly under
  a block it teaches).
- Consistency: bronchodilator-response wording (ERS/ATS >10% predicted; GINA 12% and 200 mL) agrees with
  "Asthma" (asthma-diagnosis) and copd-diagnosis (GOLD fixed 0.70, LLN alternative).
- India block source string shortened to pass validation (<=120 characters); same document.
