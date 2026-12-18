# Media plan: Lower, small-bowel and occult GI bleeding (ch. 48, topic 2 of 2)

One picture placed, no video, and the chapter's one active lesson (`b-gl-lesson`: score an Oakland by hand, switch to
CT angiography when the shock index passes 1, rank tests by the bleeding rate they detect, embolise a blush, restart
aspirin).

- `h-gl-lower`: none. Causes and the Oakland score are tables; nothing a picture shows better.
- `h-gl-find`: picture `b-gl-cta-image` after `b-gl-rates`: CT angiography with active rectal extravasation
  (absent before contrast, appearing in the arterial phase, growing in the venous phase) and, below, a mimic that is
  already dense before contrast. Teaches how to read the phases. Then the active lesson.
- `h-gl-sb`: none placed. Wanted later: an open-licence capsule or enteroscopy photo of a small-bowel angioectasia (the
  candidate found, PMC13647297 Fig 1, is 400 x 599 px, below the 640 px floor; a further search timed out).
- `h-gl-occult`: none. Text, a pearl and an India block; nothing to see.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| gib-cta-active-bleed | https://pmc-oa-opendata.s3.amazonaws.com/PMC13768375.1/261_2026_5610_Fig1_HTML.webp | CT angiography: active rectal bleeding and a bleeding mimic (Figure 1) | CT: Abdom Radiol 2026;51(12):6309-6319, CC BY 4.0, via PMC | aa5f2ef4fe1686405788c36678700984ef7803fbfef5e1b0b2d94157d8058a7b |

Licence_code "CC BY" read from the S3 .json. 968 x 602 px. Checked by eye: five axial CT panels labelled a to e with
arrows; no face, no brand, no patient identifiers. Alt text and caption follow the article's own figure legend.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 48, whole chapter range (311-314). No book PDF. Counts: 38 blocks (one active lesson,
  5 steps), 8 questions, 16 cards. Warm-up: q-gl-unstable, q-gl-cap.

## Verify

1. Oakland score items and points (Oakland et al, Lancet Gastroenterol Hepatol 2017) and the 8-or-less discharge
   threshold in BSG 2019. ACG 2023 may cite 10 or less from US validation; not mentioned here; check.
2. BSG 2019 pathway: shock index > 1 to CT angiography; positive CTA to catheter angiography and embolisation within
   60 minutes in centres with 24/7 IR; negative CTA to upper endoscopy; stable with Oakland > 8 to colonoscopy on the
   next available list.
3. ACG 2023: non-urgent inpatient colonoscopy; trials showed no benefit of colonoscopy within 24 hours on rebleeding or
   mortality.
4. Bleeding rates detected: RBC scan about 0.1 mL/min, CTA 0.3-0.5, catheter angiography 0.5-1.
5. India block: J Dig Endosc 2019;10(3):158-162 (sub-Himalayan North India, 138 chronic LGIB; anorectal 19.56%, IBD
   19.56%, colorectal carcinoma 17.39%, infective 11.59%, radiation proctitis 9.42%) read from the DOAJ abstract; authors
   not seen; "diverticular bleeding not among the leading causes" inferred from the listed categories; check.
6. Small-bowel bleeding 5-10% of GI bleeds; ACG 2015 terminology; capsule first after negative bidirectional endoscopy;
   ESGE 2022 "ideally within 48 hours" of an overt bleed.
7. Heyde syndrome: acquired vWD type 2A; valve replacement usually stops bleeding.
8. Meckel's rule of 2s figures; pertechnetate scan.
9. Octreotide and thalidomide reduce transfusion needs in refractory angioectasia bleeding (OCEAN trial, Lancet
   Gastroenterol Hepatol 2023; Chen et al, NEJM 2023 thalidomide).
10. BSG 2021 IDA: bidirectional endoscopy for men and post-menopausal women; coeliac serology; urinalysis; pre-menopausal
    criteria (upper GI symptoms, age 50 or more, family history, recurrence after iron).
11. NFHS-5 (2019-21): anaemia in women 15-49 57.0%, men 15-49 25.0%. Anaemia Mukt Bharat (2018): IFA and biannual
    albendazole deworming.
12. Ischaemic colitis watershed areas, course; diverticular bleeding "most stop on their own; a minority rebleed".
13. Post-polypectomy bleeding up to about 2 weeks.

## Review (reviewer agent, 15 Dec 2026)

- CONFIRMED: Oakland items, points, range 0-35 and arithmetic in q-gl-oakland and the lesson (15); <=8 discharge
  (BSG 2019); shock index >1 to CTA, embolisation within 60 min with 24/7 IR, negative CTA to upper endoscopy;
  ACG 2023 non-urgent inpatient colonoscopy and CTA first when unstable; transfusion 7/8 g/dL; small-bowel 5-10%
  (ACG 2015); NFHS-5 57.0% / 25.0%; India LGIB series percentages and title from the DOAJ record (Clinical Spectrum
  of Chronic Lower GI Bleeding in Sub-Himalayas, 138 patients; diverticular disease not listed).
- FIXED: q-gl-oakland distractor C rationale (4 = haemoglobin points only); anticoagulant restart wording aligned with
  ESGE "within or soon after 7 days"; India source title.
- UNCERTAIN, kept as general statements: OCEAN octreotide trial citation (published Gastroenterology 2024, not Lancet
  Gastroenterol Hepatol as in Verify 9; the note names no journal); ESGE 2022 "within 48 hours" capsule timing.
