# Media plan: Peripheral artery disease, claudication, CLTI and acute limb ischaemia (ch. 281, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, 1 active lesson (`b-pad-lesson`, closing `h-pad-acute`): an AF patient off anticoagulation with an
acute leg, Rutherford grading, first steps in order, surgery versus lysis, and reperfusion compartment syndrome. The
chapter's only lesson.

- `h-pad-present`: none. Presentations and the claudication-versus-spinal table teach in words; a photo of a pale
  foot would be generic. A Decode-style diagram "level of block → level of pain" could be added later.
- `h-pad-dx`: none for now. A labelled schematic of ABI measurement (cuff on arm and ankle, Doppler on DP and PT)
  would teach the technique; no CC BY figure without a brand name was found within the time cap.
- `h-pad-treat`: none. Drugs and trials are tables and prose.
- `h-pad-acute`: the lesson only. A photo of a white, mottled acute leg would help; none found with a clean licence.
- `h-pad-buerger`: one picture. `b-pad-buerger-image`, after `b-pad-buerger`: four leg and ankle angiograms with
  segmental occlusions and corkscrew collaterals (kind scan). Teaches the angiographic sign that separates Buerger
  disease from atherosclerosis.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| buerger-corkscrew-collaterals | https://pmc-oa-opendata.s3.amazonaws.com/PMC12295072.1/jcm-14-04841-g002.jpg | Buerger disease: segmental infrapopliteal occlusions bypassed by corkscrew collaterals (Figure 2) | Angiogram: J Clin Med 2025;14(14):4841, CC BY 4.0, via PMC | 895aab51d77b8f1946a12bccdb6f0405d450d7868834a43ac565286759e1513e |

738 × 437 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Europe PMC returned 503; found
through OpenAlex (CC BY filter) and fetched from the S3 copy. The figure's panels are labelled A to D in the image.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 281; `source.pages` 2107 to 2114 (whole chapter). No block-level pages, figures
  or quotations.
- Cross-references, not repeated: the diabetic foot (offloading, infection, Charcot) in `dmc-nerve-foot-heart`;
  Leriche and the aorta in `aorta-aneurysm-dissection`; anticoagulation for AF in `af-stroke-prevention`; the vasculitic
  causes in the vasculitis notes. Raynaud phenomenon is only listed here (systemic sclerosis note owns it).
- Tuning: 5 sections, 37 blocks, 7 questions (2, 1, 2, 1, 1), 18 cards (4, 3, 5, 3, 3), 1 picture, 1 lesson (4 steps).

## Verify

1. ACC/AHA 2024 ABI bands (0.90 or less; 0.91 to 0.99 borderline; 1.00 to 1.40; above 1.40) and TBI 0.70 or less.
2. Proportion with classic claudication ("fewer than a third"): Harrison's and guideline wording vary (10 to 35%).
3. Supervised exercise dose: 30 to 45 minutes, at least 3 times a week, at least 12 weeks (ACC/AHA 2024).
4. Cilostazol 100 mg twice daily; heart failure contraindication (boxed warning); pentoxifylline "not recommended".
5. ESC 2024 LDL target below 55 mg/dL in PAD; BP target below 130/80 mmHg.
6. COMPASS (Eikelboom, NEJM 2017) and VOYAGER PAD (Bonaca, NEJM 2020): outcomes listed; ACC/AHA 2024 class for
   low-dose rivaroxaban in symptomatic PAD.
7. BEST-CLI (Farber, NEJM 2022): benefit limited to the cohort with an adequate single-segment great saphenous vein.
8. Rutherford ALI categories: sensory and motor findings and Doppler signals as tabled.
9. Buerger disease: "usually men under 45"; Shionoya criteria source and year (Int J Cardiol 1998); iloprost role.
10. National tobacco quitline number 1800-11-2356 (NTCP); Indian Buerger epidemiology wording (bidi smokers,
    amputation burden): add an Indian series as a source if one is confirmed.
11. ICMR type 2 diabetes guideline 2018: foot screening wording; IWGDF 2023.

## Review (reviewer agent, 17 Dec 2026)

1. ABI bands and TBI 0.70 or less: ACC/AHA 2024 (and 2016) bands confirmed; above 1.40 non-compressible confirmed.
   Note added in the pearl that IWGDF (used in dmc-nerve-foot-heart) distrusts an ABI above 1.3, so the two notes
   no longer appear to contradict each other.
2. "Fewer than a third have classic claudication": within the published 10 to 35%; kept.
3. Supervised exercise: ESC 2024 SET recommended (I, A), at least 3 times a week, at least 30 min (IIa, B); ACC/AHA
   2024 class 1. 12-week minimum kept. **Fixed**: "roughly doubles walking distance, often more than a stent" softened
   to "substantially, in trials as much as a stent" (CLEVER).
4. Cilostazol: ACC/AHA 2024 avoid in heart failure (boxed warning); pentoxifylline not recommended: confirmed.
   Question stem reworded (three options were not walking drugs).
5. ESC 2024 LDL below 55 mg/dL and 50% or more reduction (I, A) confirmed; ESC SBP target 120 to 129 if tolerated.
6. COMPASS (Eikelboom NEJM 2017), VOYAGER PAD (Bonaca NEJM 2020) confirmed. ESC 2024: rivaroxaban 2.5 mg bd plus
   aspirin for high ischaemic, non-high bleeding risk (IIa, A). **Fixed**: table row now "high ischaemic and low
   bleeding risk"; VOYAGER result stated as the combined endpoint, not each component. Asymptomatic PAD row
   **fixed**: ESC 2024 antiplatelet only "may be considered" (IIb), e.g. with diabetes.
7. **Fixed**: BEST-CLI benefit was on MALE or death combined (fewer reinterventions and amputations); death alone did
   not differ. Text said fewer limb events "and deaths".
8. Rutherford ALI table: standard SVS categories; confirmed.
9. Buerger: Shionoya S, Int J Cardiol 1998 (criteria: onset before 50); Olin criteria use under 45. **Fixed**: "usually
   men under 45" now "onset before 45 to 50". Iloprost role (Fiessinger, Lancet 1990) kept.
10. Quitline 1800-11-2356 (NTCP) confirmed. **Fixed** India block: the unsourced "women increasingly seen" and generic
    "series report many amputations" replaced by a real Central Indian series (147 patients, all male bidi smokers,
    mostly in their 20s, gangrene in 103 of 167 limbs; Indian J Vasc Endovasc Surg 2017, DOAJ record); added as source.
11. ICMR T2DM 2018 and IWGDF 2023 foot screening: real documents, wording general; kept.

Picture: re-downloaded; sha256 and 738 x 437 match; license_code "CC BY". Looked at it: four infrapopliteal
angiograms, white arrows (A, B) and black arrows (C, D). Original legend: arrows mark segmental occlusions (A, B) and
stenoses (C, D) bypassed by corkscrew collaterals; alt and caption agree. Legend says "courtesy of B Fazeli and K
Kroger": material inside a CC BY article, acceptable; no brand or face.
