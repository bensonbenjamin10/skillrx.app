# Media plan: ph-diagnosis (topic 1 of 2, Harrison's 21e ch. 283: pulmonary hypertension)

One line per level-1 section: what media it has, or none and why. 2 pictures placed and the chapter's one active
lesson (`b-phd-lesson`, a step-by-step work-up: echo, group, PVR sum, vasoreactivity rule). No video.

- `h-phd-define`: none. Definitions are numbers in a table; a pressure-tracing diagram would add little to the table
  and the PVR pearl.
- `h-phd-groups`: none. The classification is a table; no single picture teaches five groups.
- `h-phd-clinical`: one picture. `b-phd-cxr-image` after `b-phd-cxr`: PA chest X-ray in Eisenmenger syndrome with an
  aneurysmal main pulmonary artery, very large hilar arteries and peripheral pruning. Why: "large central arteries,
  pruned periphery" is a pattern learnt by sight and is a common exam film.
- `h-phd-workup`: one picture and the lesson. `b-phd-echo-image` after `b-phd-echo`: TR jet of 5.5 m/s, D-shaped LV and
  dilated RV in one figure. Why: the D-shaped septum and the TR Doppler peak are what the echo grading reads. The
  active lesson closes the section: the work-up is an order of decisions and is better done than read.

Cross-references: COPD notes (group 3, named in `b-phd-group23`); venous thromboembolism notes (CTEPH, named in
`b-phd-group4` and `b-phd-screen`); treatment, risk and CTEPH management in ph-treatment.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| ph-eisenmenger-cxr-pa-aneurysm | https://pmc-oa-opendata.s3.amazonaws.com/PMC13403276.1/ytag374f4.jpg | Chest radiograph in Eisenmenger syndrome: aneurysmal main pulmonary artery and enlarged hilar arteries (Figure 4) | X-ray: Eur Heart J Case Rep 2026;10(6):ytag374, CC BY 4.0, via PMC | 3eda31465fe21dde57110ffd7d1c5366c5bcf89ebc4bea2ab8d3892cb17daf4a |
| ph-echo-trv-d-shaped-lv | https://pmc-oa-opendata.s3.amazonaws.com/PMC13229385.1/cureus-0018-00000108187-i02.jpg | Echocardiogram in severe PH: tricuspid regurgitant velocity, D-shaped left ventricle and dilated right ventricle (Figure 2) | Echo: Cureus 2026;18(5):e108187, CC BY 4.0, via PMC | 9a51682b9d6bd695d2e495739cdc8ebeb6b2b6929c82826b77609d3d2c6a90ff |

Both licences checked in the PMC open-data JSON (`license_code` "CC BY"). Sizes 752 x 752 and 750 x 1644. Neither
shows a face or a brand (the echo carries only machine settings text). Neither sha256 was already used in
content/medicine. The X-ray patient had an ASD with Eisenmenger physiology; the echo patient had multifactorial PH
(sarcoidosis, HFrEF and chronic clot), which the caption says.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 283, pages 2121 to 2130 (whole chapter). No block page refs, figure numbers or quotations.
- Tuning: 4 sections, 41 blocks, 9 questions (2, 2, 2, 3 per section), 18 cards (4, 5, 4, 5), 2 pictures,
  1 active lesson (5 steps, 6 minutes).

## Verify

1. ESC/ERS 2022 and 7th WSPH 2024 definitions: mPAP above 20, PAWP 15 or less, PVR above 2 WU; IpcPH PVR 2 or
   less; CpcPH PVR above 2; exercise PH slope above 3 mmHg/L/min; "unclassified PH" row (mPAP above 20, PAWP 15 or
   less, PVR 2 or less).
2. Normal resting mPAP about 14 mmHg (Kovacs 2009 data).
3. BMPR2 "commonest cause of heritable PAH; dominant with incomplete penetrance" (no number given on purpose).
4. Definite drug associations list (aminorex, fenfluramine, dexfenfluramine, benfluorex, methamphetamine, dasatinib):
   matches the ESC/ERS 2022 table?
5. "About one in ten with systemic sclerosis develop PAH" (estimates 5 to 12%).
6. India block: RHD as a common cause of PH in young Indian adults; sickle cell in central and western tribal belts;
   the four sources named.
7. Echo grading thresholds (2.8 and 3.4 m/s) and the list of "other signs" (ESC/ERS 2022 table).
8. Right descending pulmonary artery "wider than about 16 mm" on CXR.
9. Diagnosis delay "two years or more" from first symptom.
10. DLCO below 45% predicted as the pointer to lung disease, SSc or PVOD.
11. Vasoreactivity: positive if mPAP falls 10 mmHg or more to 40 or less with CO unchanged or up; about 10% of IPAH.
12. Screening: SSc yearly (DETECT), BMPR2 carriers/relatives yearly, liver transplant candidates by echo, HIV not
    routinely.
13. Clubbing "does not belong to idiopathic PAH".

### Reviewer check (15 Dec 2026)

- 1, 7, 10, 11, 12: confirmed against ESC/ERS 2022 (definitions, echo probability table, DLCO under 45%, vasoreactivity
  criteria, screening of SSc, BMPR2 carriers, liver transplant candidates; HIV not routine); 7th WSPH 2024 kept the
  mPAP above 20 / PVR above 2 WU definitions and the exercise slope above 3 mmHg/L/min.
- 2 (Kovacs 2009: 14 ± 3 mmHg), 3, 4 (subset of the ESC/ERS 2022 "definite" list, which also has toxic rapeseed oil),
  5 (5 to 12%), 8, 9, 13: consistent with standard sources; no change.
- 6: India block now cites an Indian source: PRO-KERALA (Int J Cardiol 2018: group 2 59%, valvular 27%, group 1 21%).
  Sickle cell wording widened to central, western and southern tribal communities, sourced to the National Sickle Cell
  Anaemia Elimination Mission (2023).
- Consistent with vte-treatment (CTEPH follow-up at 3 to 6 months, V/Q screen) and copd notes.
