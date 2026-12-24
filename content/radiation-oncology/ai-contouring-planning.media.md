# Media plan: ai-contouring-planning (topic 2 of 3, chapter 32 Artificial Intelligence and Data Science as Applied to Radiation Oncology, Perez & Brady 8e)

The full chapter coverage map is in ai-foundations-llm.media.md (same map for all three topics).

## Media per section

1 picture placed.

- `h-aic-contour`: none. The atlas versus deep-learning table carries it.
- `h-aic-metrics`: b-aic-overlay-image, deep-learning and manual OAR contours overlaid on a cervix planning CT (PMC13373109 Fig 2). Teaches what overlap metrics measure and where edges differ. Wanted later: a drawn diagram of Dice versus Hausdorff on two overlapping shapes (our own).
- `h-aic-planning`: none placed. Wanted later: a DVH with a KBP prediction band and the achieved plan line (CC BY search not run inside the cap).
- `h-aic-qa`: none. Text.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| ai-autoseg-cervix-ct-overlay | https://pmc-oa-opendata.s3.amazonaws.com/PMC13373109.1/43046_2026_382_Fig2_HTML.jpg | Auto-segmented and manual OAR contours on a pelvic and abdominal planning CT (Figure 2) | Scan: J Egypt Natl Canc Inst 2026;38:46, CC BY 4.0, via PMC | 7865989ae3eb5d34ee326beb84d3e3fb76fbdbcb6b9f6fdabe2f598fa1709bc3 |

Licence checked in the S3 .json: license_code "CC BY". 794 x 444 px. Viewed before choosing; no faces, no brand names (panel legends read "DC" and "Manual").

## Drafting notes (builder, 22 Dec 2026)

- Source: licensed Perez 8e ch 32 read once from Drive; own words, own tables. KBP mechanics, contour metrics beyond Dice, commissioning and automation bias added from outside the chapter for the task focus.
- Cross-referred by exact title: "QA programmes in radiotherapy: TG-142 machine QA, TG-100 FMEA, chart checks, peer review and AERB rules".

## Verify

1. TotalSegmentator: chapter says over 100 structures (27 organs, 59 bones, 10 muscles, 8 vessels = 104) and 1,204 training CTs with 117 structures. The published v1 paper (Wasserthal, Radiol Artif Intell 2023) had 104 classes on 1,204 CTs; v2 lists 117. Note says "over 100 ... the current version lists 117". Check.
2. KBP description (geometry-based DVH estimation; RapidPlan in Eclipse as the commercial example); no library-size number given on purpose (vendor advice varies).
3. DL dose prediction "within a few per cent": the chapter quotes DVH predictions within 1.6% in prostate and lung studies.
4. RL for HDR cervix inverse planning outperforming human planners: retrospective studies only, as in the chapter.
5. "A few dozen cases per site" for local commissioning: typical of published practice, not a guideline number. Check against Vandewinckele 2020 and AAPM guidance.
6. AERB expectation of documented acceptance and QA of planning tools (Safety Code SC-1 Rev 1, 2011): AERB has no AI-specific rule that we know of; wording kept general.
7. Sherer MV et al. Radiother Oncol 2021 (metrics review); Ge and Wu Med Phys 2019 (KBP review); Miften TG-218 2018.

## Reviewer check (independent reviewer, 22 Dec 2026)

1. TotalSegmentator: the 2023 paper (Wasserthal, Radiol Artif Intell 2023;5:e230024) segmented 104 structures on 1,204 CTs; the 8e's "117" is version 2. Block now says so; card unchanged ("over 100").
2. "A few dozen cases per site" for commissioning: not verified as a published number; removed. "ESTRO and AAPM groups" replaced by the named Vandewinckele 2020 paper.
3. AERB: safety code title corrected (Radiation Therapy Sources, Equipment and Installations); wording now "QA programme run by qualified medical physicists; no AI-specific rule".
4. Jaccard: "always lower than Dice" corrected (equal at 0 and 1). q-aic-target distractor A no longer calls the chiasm "contoured well" (clashed with q-aic-dice).
5. Picture re-downloaded from S3: sha256 matches, 794 x 444, licence CC BY (S3 .json), shows DL vs manual OAR outlines as captioned, no faces or brands.
