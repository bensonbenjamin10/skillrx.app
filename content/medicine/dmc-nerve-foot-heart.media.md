# Media plan: diabetic neuropathy, the diabetic foot and cardiovascular risk (ch. 405, topic 3 of 3)

1 picture placed, no video, and the chapter's one active lesson (`b-dmcn-foot-lesson`: sort the findings of a
plantar ulcer, grade the infection 3(O), choose a bone sample, set a 6-week course).

- `h-dmcn-neuro`: none placed. A labelled monofilament test site diagram (10 sites on the sole) would teach; a
  Decode-style redraw is the better route than a journal figure. Wanted later, after `b-dmcn-screen`.
- `h-dmcn-foot`: one picture.
  1. `b-dmcn-ulcer-image`, after `b-dmcn-ulcer`: a deep plantar ulcer with a thick callus rim (photo). Teaches the
     look of a pressure ulcer on an insensate foot; the caption adds that this patient also had tibial artery
     disease, so the look alone cannot exclude ischaemia. No face, no brand names; another person's dark clothing
     and a chair are out of focus at the edges.
- `h-dmcn-infect`: none placed beyond the lesson. A Charcot X-ray (rocker-bottom midfoot) or MRI with marrow oedema
  would teach; the one CC BY X-ray found (PMC13454555 Figure 2) was too blurred to read. Wanted later, after
  `b-dmcn-charcot`.
- `h-dmcn-cvd`: none. Targets are a table; a picture would be decorative.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| dmc-plantar-ulcer-callus | https://pmc-oa-opendata.s3.amazonaws.com/PMC13454555.1/CCR3-14-e73197-g006.jpg | Deep plantar diabetic foot ulcer with a callus rim (Figure 1) | Photo: Clin Case Rep 2026;14(8):e73197, CC BY 4.0, via PMC | 339ff22a36fb1988fa49fa8f40e5bc16ff4c53a2a1069528f7f89b515fd36e5f |

Size 661 x 883. Licence from PMC13454555.1.json: `license_code` "CC BY". (The file name g006 is the article's
Figure 1.)

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 405; `source.pages` 3120 to 3128, the whole chapter. No block-level pages or
  quotations; guidelines cited by name.
- Scope: neuropathy, foot, macrovascular risk. Glucose-lowering drug choice in depth is in `dm-type2-treatment`
  (ch. 404); only the organ-protection rule is restated here.
- Tuning: 4 sections, 41 blocks, 9 questions (3, 2, 2, 2 per section), 18 cards (5, 5, 4, 4), 1 picture, 1 lesson (4 steps, 5 min).

## Verify

1. IWGDF 2023 risk categories and intervals (0 yearly; 1 every 6 to 12 months; 2 every 3 to 6; 3 every 1 to 3).
2. IWGDF 2023 PAD: ABI 0.9 to 1.3, TBI 0.75 or more, triphasic waveforms make PAD less likely; toe pressure under
   30 mmHg or TcPO2 under 25 mmHg for urgent imaging; 4 to 6 weeks non-healing.
3. IWGDF 2023 offloading: non-removable knee-high device first; removable knee-high with moderate infection or
   ischaemia (wording in `b-dmcn-offload` and the lesson fallback).
4. IWGDF/IDSA 2023: infection signs (erythema over 0.5 cm), grades, mild course 1 to 2 weeks, osteomyelitis 6 weeks
   without resection and 3 weeks after minor amputation with a positive bone margin, Pseudomonas risk wording
   (warm climate, Asia, North Africa), ESR above about 70 mm/h.
5. Ulcer recurrence "about 40% within a year"; "up to a third" lifetime ulcer risk.
6. ADA 2026 painful neuropathy drug list and the recommendation against opioids; duloxetine eGFR under 30 caution.
7. ADA 2026 cardiovascular: BP under 130/80; statin intensities; LDL-C under 70 with risk factors and under 55 with
   ASCVD; natriuretic peptide screening for heart failure; no routine CAD screening.
8. Metformin B12 deficiency "up to a fifth" of long-term users.
9. Lipid Association of India: diabetes as high or very high risk, LDL-C goals under 70 or under 50 mg/dL (2020
   consensus; check for a later update).
10. Indian foot series: neuropathic and neuroinfective more than ischaemic; more gram-negative and Pseudomonas.
11. Diabetic third nerve palsy recovery "about 3 months".

## Review (reviewer agent, 15 Dec 2026)

Fixed:
- Opioids (item 6): ADA 2026 rec 12.22 now says opioids, including tramadol and tapentadol, should not be used for
  neuropathic pain in diabetes except rarely; table row and summary ("no opioids early") corrected. Gabapentinoids,
  SNRIs, TCAs and sodium channel blockers are initial treatments; topical capsaicin an option.
- Lipid Association of India (item 9): the current source is the 2023 consensus on diabetic dyslipidaemia (J Clin
  Lipidol 2023): high risk under 70, very high risk under 50, extreme risk (ASCVD) under 50 with an optional 30 or
  lower. Source and india block updated.

Confirmed: 1 (IWGDF 2023 risk table, also ADA 2026 Table 12.1); 2 (IWGDF 2023 PAD thresholds); 3 (IWGDF 2023
offloading by infection/ischaemia); 4 (IWGDF/IDSA 2023 definitions, grades, durations, Pseudomonas wording, ESR
over 70); 5 (Armstrong NEJM 2017: 40% recurrence at 1 year, lifetime 19 to 34%); 6 neuropathy screening timing (rec
12.17); 7 (ADA 2026 section 10: BP, statin intensities, LDL-C under 70 and under 55, natriuretic peptides, no routine
CAD screening); 11 (recovery over about 3 months). Item 8 (B12 "up to a fifth") is within the published range and
left. Item 10 rests on Viswanathan 2010 and later Indian series; not re-checked line by line.
