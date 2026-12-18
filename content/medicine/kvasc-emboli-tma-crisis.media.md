# Media plan: Vascular injury to the kidney (topic 1 of 1, Harrison's 21e ch. 317)

Wave 3 light note. 1 picture, no video, no active lesson.

- `h-kvasc-emboli`: one biopsy micrograph (`b-kvasc-clefts-image`): an arcuate artery blocked by an organising
  atheroembolus with cholesterol clefts. The clefts are the diagnostic sign named in the text. Rejected: the same
  article's Figure 2 (painful livedo on the sole after carotid stenting): it teaches too, but one picture is enough
  for a light note, and the hospital background is distracting.
- `h-kvasc-tma`: none. A schistocyte smear would teach, but "TTP, HIT, von Willebrand disease and platelet
  function" is the home for it; the table carries the distinctions.
- `h-kvasc-src`: none. A fundus photo of malignant hypertension would belong in the hypertension notes.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| cholesterol-emboli-renal-clefts | https://pmc-oa-opendata.s3.amazonaws.com/PMC5485944.1/ijms-18-01120-g001.jpg | Cholesterol crystal embolism: arcuate artery occluded by an organising atheroembolus with cholesterol clefts (Figure 1) | Biopsy: Int J Mol Sci 2017;18(6):1120, CC BY 4.0, via PMC | d222aee533142893b8438213938590b28127add00dfaf7afaf4635774c2c7f38 |

Licence checked in PMC5485944.1.json on the S3 copy: `license_code` "CC BY". 677 x 526 px. No face, no brand.
The article's caption says "image courtesy of" a named pathologist; the article as a whole is CC BY. Legal team to
note. Europe PMC returned 503; found through OpenAlex.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 317, pages 2364 to 2367. Original writing; guidelines named only.
- Tuning: 3 sections, 20 blocks, 5 questions (2, 2, 1), 12 cards, 1 picture, 0 lessons.
  Warm-up: `q-kvasc-chol`, `q-kvasc-ttp`.
- Cross-references by exact title: "TTP, HIT, von Willebrand disease and platelet function"; "Systemic sclerosis:
  lung, kidney, gut and treatment"; "Secondary, resistant and emergency hypertension".

## Verify

1. Renal infarction: markedly raised LDH with normal or mildly raised transaminases; contrast CT wedge defect.
2. Atheroemboli: onset days to weeks after a procedure; eosinophilia, eosinophiluria, hypocomplementaemia.
3. Contrast-associated AKI peaks at 2 to 5 days.
4. ADAMTS13 under 10% for TTP; PLASMIC score; ISTH 2020 TTP guideline; caplacizumab and rituximab.
5. STEC-HUS: avoid antibiotics, antimotility drugs; platelets only for bleeding or procedures.
6. Indian aHUS: anti-factor H antibody share (about half of paediatric aHUS in the Indian registry); Sinha A et al.
   Kidney Int 2014;85:1151-60 citation details; Bagga A et al. Pediatr Nephrol 2019;34:1465-82.
7. SRC: prednisolone > 15 mg/day risk; about 10% normotensive; anti-RNA polymerase III; recovery off dialysis up to
   2 years. EULAR SSc recommendations "2023 update" (published 2024-25): confirm the name.
8. Malignant hypertension: MAP reduction no more than 25% in the first hours (ESC 2024 / ESH 2023 hypertensive
   emergency guidance).

## Review (reviewer agent, 17 Dec 2026)

Verify list checked:
1-3. Confirmed (renal infarction LDH pattern and wedge on contrast CT; atheroemboli days to weeks, eosinophilia, eosinophiluria, low complement; contrast AKI peaks 2-5 days, matching "Acute kidney injury").
4. Confirmed: ISTH 2020 TTP (ADAMTS13 under 10%, PLASMIC, caplacizumab, rituximab); consistent with "TTP, HIT, von Willebrand disease and platelet function".
5. Confirmed (STEC-HUS supportive; avoid antibiotics, antimotility drugs, platelets unless bleeding).
6. Confirmed: Sinha A et al., Kidney Int 2014;85(5):1151-60 (138 children; anti-FH 56% of HUS studied; PE plus induction immunosuppression improved renal survival). Wording "registry" changed to "multicentre cohort of 138 children"; citation authors corrected. Bagga A et al., Pediatr Nephrol 2019;34:1465-82 confirmed. C5 blockers (eculizumab, ravulizumab) with meningococcal vaccination per KDIGO aHUS.
7. Confirmed: risk with prednisolone >15 mg/day, anti-RNA pol III, ~10% normotensive, recovery off dialysis up to ~2 years (SSc note says 6-18 months, compatible). EULAR "2023 update" is the correct title (Del Galdo F et al., Ann Rheum Dis 2025).
8. Fixed to "20 to 25% over the first hours" (ESC 2024/ESH 2023 malignant hypertension), aligning with "Secondary, resistant and emergency hypertension".
Other fix: q-kvasc-ahus distractor B rewritten (stem gave no clotting data; pneumococcal HUS is the real blood-culture differential).
Picture: looked at (Masson trichrome, cholesterol clefts with arrows); hash d222aee5... matches; 677 x 526; PMC5485944 licence "CC BY"; credit names journal only. Still open: the original caption's "courtesy of" a named pathologist; CC BY of the whole article covers it, legal to note.
