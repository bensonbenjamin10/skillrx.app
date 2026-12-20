# Media plan: acromegaly, Cushing disease and TSH-secreting adenomas (ch. 380, topic 2 of 2)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). No picture
placed, no video, no lesson (the chapter's lesson is in `pituitary-adenoma-prolactinoma`).

- `h-ac-dx`: one picture, `b-ac-hands-feet` (kind photo), after `b-ac-features`: enlarged hands and feet in acromegaly (no face, no brand; plain wristband). Added in the picture pass, 18 Dec 2026; licence agreement, LEGAL-PENDING (CC BY-NC-ND). A hand X-ray with tufting is still a candidate.
- `h-ac-tx`: none. Drugs are a table and the sequence an algorithm.
- `h-cd`: none. A petrosal sinus sampling diagram would help; not found with a clear open licence in the time cap.
- `h-tsh`: none. The differential is a table.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| acromegaly-hands-feet | https://pmc-oa-opendata.s3.amazonaws.com/PMC13348812.1/13256_2026_6099_Fig1_HTML.jpg | Enlarged hands and feet in acromegaly (Figure 1) | Photo: J Med Case Rep 2026;20:385, CC BY-NC-ND 4.0, via PMC (licence agreement, LEGAL-PENDING) | afdf62e069e7d5dea9d0dea42bf37591ec1f1c33eab26bb37028b84f2e048519 |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 380; `source.pages` 2902 to 2917 (whole chapter).
- Scope: Cushing disease only from the pituitary step on; proving cortisol excess and ACTH dependence is in
  `adrenal-cushing` (ch. 386), and the BIPSS thresholds here match that note. Prolactinoma and non-functioning
  adenomas in `pituitary-adenoma-prolactinoma`.
- Tuning: 4 sections, 32 blocks, 7 questions (2, 2, 2, 1), 17 cards (5, 4, 4, 4), 0 pictures.

## Verify

1. 2024 Acromegaly Consensus (Giustina et al, Pituitary 2024): high IGF-1 with features is diagnostic; GH nadir
   cut-off after OGTT (1 µg/L used here; check whether 0.4 µg/L is retained for ultrasensitive assays); remission
   defined by normal IGF-1, random GH under 1 µg/L.
2. Surgical cure rates (micro 80 to 90%, macro lower); IGF-1 at 12 weeks.
3. First-generation SRL efficacy ("a third to a half"); pegvisomant "most"; cabergoline for mild disease.
4. Cushing disease: 2021 consensus thresholds (10 mm, 6 to 9 mm, under 6 mm); up to 4 in 10 MRI-negative;
   recurrence about 1 in 4 over 10 years; Nelson syndrome wording.
5. TSH-oma: share under 1%; SRL control "most"; alpha-subunit/TSH ratio not stated numerically.
6. India block: PM-JAY neurosurgery package includes transsphenoidal pituitary surgery (confirm package name in
   HBP 2.0 or 2022); SRL and pegvisomant affordability stated generally.

### Reviewer (15 Dec 2026)
- Fixed against Giustina et al, Pituitary 2024 (14th Acromegaly Consensus, PMC10837217): IGF-1 >1.3 × ULN with features confirms; OGTT only when baseline unclear, GH nadir cut-off now about 0.4 µg/L (0.2 µg/L if BMI ≥25) on sensitive assays, 1 µg/L kept as the classic value; control judged by IGF-1, random GH <1 µg/L no longer a target; IGF-1 at 12 weeks after surgery confirmed.
- PM-JAY: a named transsphenoidal package could not be verified (HBP documents unreachable); the block now says only that PM-JAY covers many neurosurgical procedures.
- Cushing disease thresholds (10 mm; 6-9 mm; <6 mm), BIPSS ratios and Nelson wording consistent with adrenal-cushing.
