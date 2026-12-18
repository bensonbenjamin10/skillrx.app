# Media plan: the metabolic syndrome (ch. 408, topic 1 of 1)

One line per level-1 section: the media it has, or none and why. No pictures. One active lesson (`b-ms-lesson`, an
Indian man whose waist decides whether he has the syndrome: count the criteria, see the US cut-off miss him, choose the
first plan). It is the only active lesson in chapter 408.

- `h-ms-what`: none. A diagram of the visceral fat, liver and VLDL loop could teach, but it would be a redraw of a
  standard schematic; left as text. A photo of waist measurement would be decorative.
- `h-ms-define`: the active lesson; the criteria are a table.
- `h-ms-linked`: picture `b-ms-an-img` after `b-ms-an-pearl` (picture pass, 18 Dec 2026): acanthosis nigricans of the
  posterior neck, seen from behind, no face (Oxf Med Case Reports 2026, CC BY 4.0; the case is a severe
  insulin-resistance syndrome, the sign is the same). Earlier rejects: PMC9600076 Fig 1 (composite, head shown),
  PMC5867607 Fig 1 (too small).
- `h-ms-treat`: none. Tables and text.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| dm-acanthosis-nigricans-neck | https://pmc-oa-opendata.s3.amazonaws.com/PMC13695952.1/omag199f1.webp | Severe acanthosis nigricans of the neck (Figure 1) | Photo: Oxf Med Case Reports 2026;2026(10):omag199, CC BY 4.0, via PMC | f51e735b8344337ed4ec4b5f895b33aed0105d3e448a70730c48a2843a06f697 |

Licence read from the PMC S3 .json (license_code "CC BY", 4.0 in the article). Size 1600 x 2533. Back of head and neck only; no face, no brand name.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 408; `source.pages` 3150 to 3156. No block-level pages, figure numbers or quotations.
- Tuning: 4 sections, 32 blocks, 7 questions (1, 3, 1, 2), 15 cards (3, 5, 3, 4), 0 pictures, 1 lesson.
- Cross-references in text: the notes on MASLD (masld-fatty-liver) and obesity (obesity-evaluation-management).
  MASLD criteria and Asian cut-offs (BMI 23, waist 90/80) agree with masld-fatty-liver.

## Verify

1. "Doubles CVD risk, about fivefold diabetes risk" (Harrison's and AHA statements quote these figures).
2. Harmonised 2009 criteria: HDL below 40/50; BP 130/85 (systolic or diastolic); FG 100; TG 150; Asian waist 90/80.
3. IDF South Asian waist 90 cm men, 80 cm women; Europid 94/80; US NCEP 102/88.
4. ICMR-INDIAB 2023 (Anjana RM et al): diabetes 11.4%, prediabetes 15.3%, hypertension 35.5%, generalised obesity
   28.6%, abdominal obesity 39.5%, dyslipidaemia 81.2%; sample about 113,000. Note gives rounded values.
5. Indian consensus 2009 (Misra A et al, JAPI): BMI 23 overweight, 25 obesity; waist 90/80.
6. DPP: lifestyle 58%, metformin 31%. IDPP-1 (Ramachandran 2006): relative reductions 28.5% (lifestyle), 26.4%
   (metformin).
7. Weight drugs: semaglutide about 15% (STEP 1), tirzepatide about 20% (SURMOUNT-1); SELECT 2023 (20% MACE reduction).
   "In Asians from BMI about 27 with a complication" for drug therapy and "27.5 with uncontrolled diabetes" for
   metabolic surgery (ADA/IFSO thresholds) need checking against the Indian obesity guidance.
8. Fibrate threshold for pancreatitis risk: 500 mg/dL (ACC/AHA 2018; some say 880 mg/dL / 10 mmol/L in Europe).
9. WHO 1998 and EGIR 1999 definitions as described.

## Review (reviewer agent, 17 Dec 2026)

Checked against IDF 2005/2006, harmonised statement 2009 (Alberti), AHA/NHLBI 2005, Misra 2009 (JAPI), ICMR-INDIAB-17
(Anjana 2023), DPP 2002, IDPP-1 2006. Fixed:
- `b-ms-drugs`: "in Asians, from about 27 with a complication" contradicted the obesity note (Indian guidance: about 27,
  or 25 with a complication); now matches and points to it.
Confirmed: Verify 1 (harmonised statement: about 2x CVD, 5x diabetes), 2, 3, 4 (11.4/15.3/35.5/39.5/81.2%, n about
113,000; rounded correctly), 5, 6, 7 (STEP 1 14.9%, SURMOUNT-1 about 20.9%, SELECT 20% MACE; surgery from 27.5 in Asians
agrees with obesity note), 8 (fibrate at 500 mg/dL, ACC/AHA 2018), 9. All question counts re-done by hand: correct.
MASLD criteria agree with masld-fatty-liver. No pictures.
