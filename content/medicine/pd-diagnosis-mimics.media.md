# Media plan: Parkinson's disease, recognise it, apply the MDS criteria, and spot the mimics (topic 1 of 3)

Harrison's 21e ch. 435 (pp. 3386-3399). 2 pictures placed (4 drafted; reviewer dropped 2), no video, no active lesson (the chapter's one lesson is in
`pd-treatment-motor`: reading fluctuations against dose times is where doing beats reading).

- `h-pdd-disease`: none. Pathology and risk are prose and a table; a Lewy body micrograph was considered but would
  teach little that the definition does not.
- `h-pdd-clinical`: none. Tremor, bradykinesia and gait are movements; a still photo would not show decrement.
  Candidate later: a short open-licence video of finger taps with decrement and a rest tremor (none searched in the cap).
- `h-pdd-criteria`: one picture. `b-pdd-dat-image` after `b-pdd-imaging`: DaT-SPECT, loss of putaminal uptake
  ('full stops') beside a normal scan ('commas'). Teaches what the scan shows, ahead of the table on what it cannot tell.
- `h-pdd-mimics`: two pictures after `b-pdd-atypical-table`. `b-pdd-psp-image`: sagittal MRI hummingbird sign (PSP).
  `b-pdd-msa-image` (hot cross bun, MSA-C) was DROPPED at review: at 390 px wide the cross is barely visible and the
  picture would not teach on a phone. Candidate for a clearer open-licence image or a Decode-style redraw later.
- `h-pdd-secondary`: none. `b-pdd-kf-image` (slit-lamp KF ring) was DROPPED at review: in this brown iris the ring is
  indistinguishable at phone width and the arrow is tiny. A clearer KF ring (lighter iris or gonioscopy) is a candidate later.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| pd-dat-spect-vs-normal | https://pmc-oa-opendata.s3.amazonaws.com/PMC12270353.1/cureus-0017-00000088177-i01.jpg | DaT-SPECT: loss of striatal uptake in parkinsonism beside a normal scan (Figure 1) | SPECT: Cureus 2025;17(7):e88177, CC BY 4.0, via PMC | c0d5eef13c606d2dcb7941b8691fdf1dacbb2c44b26dfcd1ac091ce3ae18f221 |
| psp-hummingbird-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13309713.1/cureus-0018-00000109779-i02.jpg | Hummingbird sign of progressive supranuclear palsy on sagittal MRI (Figure 2) | MRI: Cureus 2026;18(5):e109779, CC BY 4.0, via PMC | ef5e74e8c1ad37c2094229db82bf3535ae1ce6d84005c32a85b347434ec372e0 |

All four licences read from the PMC open-data JSON: `license_code` "CC BY". Sizes: DaT 750 x 368 (JPEG), PSP MRI
750 x 854 (JPEG), MSA MRI 969 x 1053 (WebP), KF ring 750 x 663 (JPEG). No faces, no brand names. None was already in
another note (sha256 grep, 15 Dec). Reviewer: the hot cross bun is faint at phone size (visible on zoom); the KF ring is
subtle in a brown iris (the caption says so). The DaT case is a 52-year-old psychiatric patient (article: drug-induced
parkinsonism or PD); the caption claims only "a patient with parkinsonism".

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 435, pages 3386 to 3399 (whole chapter). Original writing; guidelines by name only.
- Tuning (after review): 5 sections, 46 blocks, 9 questions (1, 2, 2, 2, 2), 17 cards (4, 3, 4, 3, 3), 2 pictures, no lesson.
- Not taught here: drug treatment, fluctuations, DBS (topic 2); non-motor management (topic 3).

## Verify

1. MDS 2015 lists (Postuma, Mov Disord 2015;30:1591-601): wording of each absolute exclusion and red flag as
   shortened here (levodopa 600 mg/day; leg-only over 3 years; falls within 3 years; autonomic failure within 5 years;
   OH 30/15 within 3 minutes; antecollis within 10 years); "probable" rule (1 red flag : 1 supportive, 2 : 2, more than 2
   excludes); established specificity "above 90%".
2. "About a quarter of patients never have tremor"; tremor the presenting sign "in most".
3. "About one in five labelled PD in general clinics has something else" (clinicopathological accuracy ~80%).
4. NICE NG71 wording on 123I-FP-CIT SPECT (tremor where essential tremor cannot be clinically differentiated).
5. Alpha-synuclein seed amplification assays and the 2024 biological definitions (SynNeurGe; NSD-ISS) described
   without numbers.
6. Atypical survival "roughly 6 to 10 years"; levodopa trial "up to about 1,000 mg a day".
7. Wilson disease: KF rings in "almost all" with neurological disease; ceruloplasmin under 20 mg/dL; INASL-ISPGHAN-MDSI
   2019 citation details (J Clin Exp Hepatol 2019;9:74-98); Taly 2007 (282 patients, Medicine 86:112-21).
8. Shin HW, Chung SJ, J Clin Neurol 2012;8:15-21 (drug-induced parkinsonism review) citation; flunarizine and
   cinnarizine as causes; levosulpiride in Indian PPI combinations (no Indian series cited; reviewer may add one).
9. Das SK et al., Neurology 2010;75:1362-9 (Kolkata) citation; Japanese encephalitis causing parkinsonism.
10. Manganese: methcathinone ('ephedrone') users, 'cock-walk' gait, T1 pallidal hyperintensity.
11. EASL-ERN Wilson guideline year (2025) cited in q-pdd-wilson references.

## Review (reviewer agent, 15 Dec 2026)

Confirmed: items 1 (MDS 2015 lists, thresholds and probable/established rules match Postuma 2015; validation specificity
of established criteria about 95%, Postuma 2018), 2, 3, 4 (NG71 1.2: consider 123I-FP-CIT SPECT where essential tremor
cannot be clinically differentiated), 5, 6, 7 (citations correct), 8, 9, 10, 11 (EASL-ERN, J Hepatol 2025).
Fixed: DaT alt text said the right spot is dimmer (it is the left in the image); caption now "one dimmer than the other".
Young-onset pearl softened (a gene is more likely, not the rule). MSA and KF pictures dropped (phone legibility).
Still open: no Indian series on levosulpiride-induced parkinsonism cited (statement kept, general).
