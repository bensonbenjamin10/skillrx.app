# Media plan: cmp-dcm-arvc (topic 1 of 3: Harrison's 21e ch. 259, cardiomyopathy and myocarditis)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1).
1 picture placed, no video, no active lesson (the chapter's one lesson is in `cmp-hcm-restrictive`).

- `h-cmpd-classify`: none. The five phenotypes are a table; a picture of each would need five images to teach one idea.
- `h-cmpd-dcm`: none placed. Wanted later: a cardiac MRI with the mid-wall septal LGE stripe of DCM next to a
  subendocardial infarct scar (after `b-cmpd-lge-pearl`). Not searched further within the chapter's picture time.
- `h-cmpd-treat`: none. Drug choices and PPCM are tables and text; nothing to picture.
- `h-cmpd-arvc`: one picture. `b-cmpd-arvc-image` after `b-cmpd-arvc-what`: H&E sections of RV myocardium with
  fibrofatty replacement (PMC13712164 Fig 1, Cureus 2026, CC BY; library id `arvc-rv-fibrofatty-histology`).
  Teaches what "fibrofatty replacement" looks like. An epsilon-wave ECG (PMC13501872 Fig 3) was seen and not used:
  the tracing also has RBBB, which would confuse the T-inversion criterion taught beside it.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| arvc-rv-fibrofatty-histology | https://pmc-oa-opendata.s3.amazonaws.com/PMC13712164.1/cureus-0018-00000116999-i01.webp | Fibrofatty replacement of right ventricular myocardium in arrhythmogenic cardiomyopathy, H&E (Figure 1) | Histology: Cureus 2026;18(9):e116999, CC BY 4.0, via PMC | 1fa1c35b935e15b8666c0a9ee299c7affc211e74f4a3413c5b5cdbad8347bf7e |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 259, `source.pages` the whole chapter 1954 to 1972. No block-level pages or figures.
- Scope: ESC 2023 classification and work-up, DCM causes, work-up and treatment, ICD in DCM, PPCM, ARVC.
  HCM, restrictive and infiltrative disease are in `cmp-hcm-restrictive`; myocarditis in `cmp-myocarditis`.
  HFrEF drugs point to the chronic heart failure management note (`hfm-chronic`).
- Verify:
  1. ESC 2023: genetic testing recommended for all patients meeting cardiomyopathy criteria (class I), cascade testing.
  2. ESC 2023 NDLVC definition wording; LVNC reclassified as hypertrabeculation (a trait).
  3. Alcoholic cardiomyopathy threshold "more than about 80 g a day for over 5 years".
  4. PVC burden for PVC-induced cardiomyopathy "usually more than about 10%".
  5. TRED-HF relapse about 40% within 6 months (Halliday, Lancet 2019: 44% by 6 months).
  6. DCM ICD: ESC 2022 VA / ESC 2023: IIa at LVEF 35% or less after 3 months OMT; consider at EF above 35% (ESC 2022
     says LVEF below 50% with 2 or more risk factors) with syncope, LGE, inducible SMVT, LMNA/FLNC/PLN/RBM20 (is DSP
     listed?). Check the risk-factor list and that the LMNA risk calculator is named.
  7. PPCM: EF "nearly always below 45%"; risk factors; 16 kDa prolactin; breastfeeding-compatible drugs (enalapril,
     captopril, metoprolol); bromocriptine IIb in ESC 2018; check what the ESC 2025 pregnancy guideline says on
     bromocriptine and anticoagulation, and update the citation if it supersedes 2018.
  8. ARVC 2010 Task Force criteria cells in `b-cmpd-arvc-ecg` (minor repolarisation: V1 and V2 only, or V4 to V6;
     TAD 55 ms or more; more than 500 PVCs per 24 h; family minor "sudden death under 35").
  9. ARVC: exercise restriction as class I in ESC 2023; ICD criteria; ARVC risk calculator.
  10. India block: thiamine deficiency and wet beriberi in heavy drinkers; Trivandrum HF registry cited only as a
      source for Indian HF context (check it supports the block, or replace).
- Tuning: 4 sections, 38 blocks, 8 questions (2, 2, 2, 2), 18 cards (4, 5, 5, 4), 1 picture, no lesson.
  Warm-up `q-cmpd-lmna`, `q-cmpd-arvc-ecg`. Aliases avoid the printed chapter title.

## Review (reviewer agent, 15 Dec 2026)

- Fixed: PPCM now cites the ESC 2025 pregnancy guideline (replaces 2018). Bromocriptine "may be considered" to aid LV
  recovery is class IIb (B); at least prophylactic LMWH with bromocriptine is IIa (C) (ESC 2025, as quoted in the NVVC
  endorsement statement, PMC13694674). Table rows updated.
- Fixed: TRED-HF relapse stated as 44% (nearly half) within 6 months, matching `hfm-chronic`.
- Fixed: ICD above 35% now reads "and below 50%" with risk markers adding up (ESC 2022 VA: LVEF below 50% with two or
  more risk factors). DSP kept in the high-risk gene list (ESC 2023 lists it for DCM/NDLVC).
- Confirmed from guideline knowledge: items 1, 2, 3, 4, 8 (2010 TFC cells correct), 9, 10 (Trivandrum HF Registry,
  Eur J Heart Fail 2015, supports Indian HF context). PPCM definition and 16 kDa prolactin agree with `hf-pathophysiology`.
- Still uncertain: exact ESC 2023 class for ARVC beta-blockers in all patients (text gives no class).
