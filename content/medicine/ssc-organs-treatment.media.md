# Media plan: systemic sclerosis, lung, kidney, gut and treatment (ch. 360, topic 2 of 2)

Harrison's 21e, chapter 360; `source.pages` 2771 to 2786 (whole chapter). No block-level pages, figure numbers or
quotations. 2 pictures placed, no video, 1 active lesson (the chapter's only one).

- `h-ssco-ild`: picture `b-ssco-ild-image` after `b-ssco-ild-who` (picture pass 18 Dec): single axial HRCT of the
  bases in an SSc patient, ground-glass, septal thickening and early traction bronchiectasis (PMC13655409 Fig 8, CC BY
  4.0, 1600 x 1331, no face, no brand). The earlier thin strip (PMC13744362 Fig 3) stays rejected.
- `h-ssco-pah`: none. DETECT and the catheter numbers are words and a table; an echo still would not teach more.
- `h-ssco-src`: the active lesson `b-ssco-src-lesson` (sort the clues, pick the drug, decide on a rising creatinine,
  reveal the long view on dialysis). Doing the decisions teaches "never stop, never replace the ACE inhibitor"
  better than reading it. A renal biopsy (onion-skin arteries) would help; none found in the cap.
- `h-ssco-other`: picture `b-ssco-gave-image` after `b-ssco-gut` (picture pass 18 Dec): GAVE on endoscopy in a patient
  later diagnosed with limited SSc (PMC12674828 Fig 1, CC BY 4.0, 750 x 750, no face, no brand). The tumour-like NBI
  image of PMC13352125 was rejected (not the striped form).

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| ssc-ild-hrct-basal | https://pmc-oa-opendata.s3.amazonaws.com/PMC13655409.1/cureus-0018-00000116119-i08.webp | HRCT in systemic sclerosis: basal ground-glass, septal thickening and traction bronchiectasis (Figure 8) | HRCT: Cureus 2026;18(9):e116119, CC BY 4.0, via PMC | bf52997157424ca0286e2237a0ca2963696205b424dd0537d7bb6e48bf1cfaf0 |
| gave-watermelon-endoscopy | https://pmc-oa-opendata.s3.amazonaws.com/PMC12674828.1/cureus-0017-00000096021-i01.jpg | Gastric antral vascular ectasia on upper GI endoscopy before argon plasma coagulation (Figure 1) | Endoscopy: Cureus 2025;17(11):e96021, CC BY 4.0, via PMC | a07945a18083abadcfc07eea91e6a6dead07077edabf03564aa0c660c36cca7a |

## Drafting notes (builder, 15 Dec 2026)

- Scope: ILD, PAH, renal crisis, gut, heart, skin, joints and the EULAR 2023 table. Classification, antibodies,
  Raynaud's and MCTD are in `ssc-diagnosis`.
- Cross-refers by name to `ild-ipf` (antifibrotics, PPF), `ild-approach` (HRCT patterns) and `ph-diagnosis` /
  `ph-treatment` (PH work-up and risk). Kept in step: `ild-ipf` lists SENSCIS for SSc-ILD; `ph-diagnosis` gives
  "about one in ten" and the ESC/ERS 2022 haemodynamic definition (mPAP above 20, PAWP 15 or less, PVR above 2 WU).
- Tuning: 4 sections, 35 blocks, 8 questions (2, 2, 2, 2), 16 cards (5, 3, 4, 4), 0 pictures, 1 lesson.

## Verify

1. ILD prevalence ("more than half on HRCT; a quarter to a third clinically important") and risk factors.
2. ACR/CHEST 2023 screening: HRCT plus PFT at diagnosis; PFT every 3 to 6 months in the first year(s). Progression
   definition used (FVC fall 10% or more, or 5 to 9% with DLCO fall 15% or more) is the ATS/ERS/JRS/ALAT 2022 PPF /
   OMERACT style: confirm wording.
3. Tocilizumab: focuSSced; FDA approval for SSc-ILD (March 2021). Not stated in text; only trial named.
4. EULAR 2023 SSc-ILD list (MMF, CYC, rituximab, tocilizumab, nintedanib) and skin list (MTX, MMF, rituximab);
   AHSCT for selected patients.
5. DETECT: applicability (SSc over 3 years, DLCO below 60%), the six step-1 variables and step-2 echo items.
   FVC%/DLCO% ratio "above about 1.6" as a bedside clue.
6. SSc-PAH: no anticoagulation (ESC/ERS 2022 advises against in CTD-PAH); sotatercept as add-on in patients not at
   low risk; AMBITION included CTD-PAH.
7. SRC: "about 5% of all SSc, 10 to 15% of early diffuse"; within 4 years; prednisolone "more than 15 mg a day";
   normotensive SRC "about one in ten"; captopril titration (6.25 to 12.5 mg start, towards 50 mg three times a
   day; BP to baseline over about 72 hours, UK guidance); up to half come off dialysis, often 6 to 18 months;
   transplant after about 2 years; preventive ACE inhibitor associated with worse outcomes (observational).
8. India block: generic availability of nintedanib, bosentan, ambrisentan, tadalafil; rituximab biosimilars; NTEP
   2021 TPT guideline wording on immunosuppressed groups.

## Review (reviewer agent, 15 Dec 2026)

- 2 corrected: ACR/CHEST 2023: HRCT plus full PFTs at screening; for SSc-ILD, PFTs every 3 to 6 months in the first year, then less often when stable. Progression definition now labelled as the SSc-ILD trial convention (relative FVC 10%, or 5 to 9% with DLCO 15%) and contrasted with the 2022 PPF criteria in `ild-ipf`.
- 3, 4 confirmed against EULAR 2023 (Ann Rheum Dis 2025;84:29-40): ILD MMF/CYC/RTX, nintedanib alone or with MMF, tocilizumab; skin MTX/MMF/RTX, tocilizumab "may be considered" in early inflammatory dcSSc (added); AHSCT selected early dcSSc.
- 5 confirmed: DETECT applicability and items (Coghlan, Ann Rheum Dis 2014).
- 6 confirmed: EULAR 2023 "anticoagulants (warfarin) not recommended" in SSc-PAH (now attributed); initial ERA+PDE5i from AMBITION post hoc; riociguat added to the table.
- 7 corrected: SRC hypertension threshold now 140/90 or a rise of 30 systolic / 20 diastolic (SRC classification criteria, PMC4826472); other SRC figures consistent with standard sources.
- 8: IPSSR source removed (not confirmed); Janardana 2019 cohort cited.
