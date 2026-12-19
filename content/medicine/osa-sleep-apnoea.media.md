# Media plan: osa-sleep-apnoea (topic 1 of 1, Harrison's 21e ch. 297: sleep apnea)

One line per level-1 section: what media it has, or none and why. 1 picture (picture pass). The chapter's one active lesson
is here (`b-osa-lesson`, closing `h-osa-treat`): choosing the test, reading the AHI, sorting the plan and fixing poor
CPAP use. Why: the order (score, test, read, treat, troubleshoot) is learnt by doing it once.

- `h-osa-airway`: none. A drawing of the collapsing pharynx would help; no open-licence picture found in the time
  cap. Candidate for a Decode-style redraw (awake open airway vs collapse in sleep).
- `h-osa-diagnosis`: 1 picture (picture pass, 18 Dec 2026): `b-osa-psg-img` after `b-osa-terms`, polysomnography epoch
  with labelled obstructive apnoeas and hypopnoeas, continued effort and desaturations (CC BY-NC-ND: agreement,
  LEGAL-PENDING).
- `h-osa-treat`: the active lesson and a treatment table. A CPAP mask photo would be decorative; device photos
  carry brand names.
- `h-osa-beyond`: none. Cheyne-Stokes tracing would teach; not found in the cap.

Cross-references: obesity drugs and surgery in `obesity-evaluation-management` (which also names sleep apnoea as
organ dysfunction in clinical obesity); hypertension work-up in the hypertension notes; NIV in
`vent-mechanical-ventilation`.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| osa-psg-obstructive-apnoeas | https://pmc-oa-opendata.s3.amazonaws.com/PMC13688716.1/PCN5-5-e70433-g002.webp | Polysomnogram: obstructive apnoeas and hypopnoeas with continued effort and oxygen desaturation (Figure 2) | Tracing: PCN Rep 2026;5(4):e70433, CC BY-NC-ND 4.0, via PMC (licence agreement, LEGAL-PENDING) | b923f47c00c21e078041c64a5c9a01c4d158b3a7c1937071f61b3524e9263365 |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 297; `source.pages` 2204 to 2208 (whole chapter). No block-level pages, figures or
  quotations. One topic: the chapter is 5 pages.
- Tuning: 4 sections, 36 blocks, 9 questions (1, 3, 3, 2), 17 cards (4, 5, 5, 3), 0 pictures, 1 lesson.

## Verify

1. STOP-BANG items and bands (Chung, Chest 2016): BMI over 35, age over 50, neck over 40 cm; 0 to 2 low, 3 to 4
   intermediate, 5 to 8 high.
2. AASM 2017 diagnostic guideline (Kapur, JCSM 2017): questionnaires not to diagnose; HSAT or PSG for uncomplicated
   adults at increased risk of moderate to severe OSA; PSG after negative, inconclusive or inadequate HSAT; PSG
   first for significant cardiorespiratory disease, neuromuscular weakness, hypoventilation, chronic opioids,
   stroke, severe insomnia.
3. AASM scoring: apnoea 90% drop for 10 s; hypopnoea 30% drop with 3% desaturation or arousal (recommended rule).
4. ICSD-3 diagnostic criteria (AHI 15 or more alone; 5 or more with symptoms or listed comorbidity). Epworth above
   10.
5. AASM 2019 PAP guideline (Patil, JCSM 2019): strong for sleepiness; conditional for QoL and hypertension; APAP or
   in-lab titration to start.
6. Adherence definition 4 h on 70% of nights (CMS).
7. SAVE (McEvoy, NEJM 2016): no CV benefit; mean use about 3.3 h.
8. SURMOUNT-OSA (Malhotra, NEJM 2024): AHI change about minus 25 (trial 1) and minus 29 (trial 2) vs about minus 5
   with placebo; FDA approval for moderate to severe OSA with obesity, December 2024.
9. AASM/AADSM 2015 oral appliance guideline.
10. Hypoglossal nerve stimulation: STAR (Strollo, NEJM 2014) AHI 29.3 to 9.0 at 12 months; 2023 FDA label
    expansion to AHI 15 to 100 and BMI up to 40; exclusion of complete concentric collapse on DISE.
11. SERVE-HF (Cowie, NEJM 2015): ASV increased all-cause and CV mortality in HFrEF (EF 45% or less) with
    predominantly central apnoea; AASM 2016 ASV update.
12. ATS 2019 OHS guideline (Mokhlesi, AJRCCM 2019): bicarbonate 27 screen; CPAP first for stable OHS with severe
    OSA; NIV at discharge after acute hypercapnic admission; weight loss 25 to 30%.
13. India: Sharma SK et al., Chest 2006 (Delhi): OSA (AHI 5 or more) about 13.7%, OSAS about 3.6% (4.9% men, 2.1%
    women); INOSA guidelines 2014 (Indian J Med Res 2015) advice on lower suspicion thresholds and Asian BMI cut-offs.
14. Modafinil and solriamfetol for residual sleepiness on CPAP.

### Reviewer (15 Dec 2026)
Confirmed: STOP-Bang (Chung 2016), AASM 2017 testing, AASM scoring rule, ICSD-3, AASM 2019 PAP, CMS adherence, SAVE,
SURMOUNT-OSA (AHI -25.3 and -29.3 vs about -5; FDA December 2024), STAR, 2023 HNS label, SERVE-HF (EF 45% or less),
ATS 2019 OHS. Fixed: Delhi OSAS prevalence in men 4.9% ("about 5%", was "about 4%"); SURMOUNT-OSA resolution was
about 42–50%, so "about half still had OSA" (was "most"); hypertension reference renamed to ESC 2024 (not ESC/ESH).
Uncertain: INOSA advice wording kept general.
