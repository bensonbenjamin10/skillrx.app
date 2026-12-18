# Media plan: vte-diagnosis (topic 1 of 2: DVT and PE, who gets them and how to diagnose them)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 3 pictures
placed (cap 4 per topic), no video. This topic holds the chapter's one active lesson (`b-vted-lesson`, one inpatient
taken from suspicion through Wells, test choice and ESC risk class), closing `h-vted-risk`.

- `h-vted-virchow`: none. Risk factors and Virchow's triad are lists and a table; a picture of a swollen leg or a
  triad diagram would be decorative.
- `h-vted-dvt`: none placed. A compression ultrasound (PMC13260017 Fig 1, CC BY, 750 px, a phone photo of the screen)
  was found and checked but left out to keep the topic at 4 pictures; the clearer candidate (PMC13681285 Fig 4) shows
  the scanner's brand name. A sharper CUS pair (vein open, then not compressing) would teach the sign well: candidate
  for a later pass or an own schematic.
- `h-vted-pe`: two pictures.
  1. `b-vted-ecg-image`, after `b-vted-pe-clinical`: 12-lead ECG, sinus tachycardia with S1Q3T3 labelled. Teaches the
     pattern exams show, while the text and trap say how rarely it appears.
  2. `b-vted-ctpa-image`, after `b-vted-imaging`: CTPA with a saddle embolus (coronal and two axial panels). Teaches
     what a filling defect looks like.
- `h-vted-risk`: one picture.
  3. `b-vted-rv-image`, after `b-vted-rv`: axial CTPA with RV 56 mm and LV 16 mm measured. Teaches the RV/LV ratio.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| vte-s1q3t3-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC13830035.1/cureus-0018-00000119016-i01.webp | ECG showing sinus tachycardia with an S1Q3T3 pattern in pulmonary embolism (Figure 1) | ECG: Cureus 2026;18(11):e119016, CC BY 4.0, via PMC | adfcb01133ccbc7a2af9c67fd0f2f56a7ecb5ca4e3fd669bef50a23117eca07a |
| vte-saddle-ctpa | https://pmc-oa-opendata.s3.amazonaws.com/PMC13809852.1/CCR3-14-e73845-g001.webp | CT pulmonary angiography showing a saddle embolus with bilateral central filling defects (Figure 2) | CT: Clin Case Rep 2026;14(11):e73845, CC BY 4.0, via PMC | 1d0f67d372f43c99e4b0648b9d516b71727857cbc6e84cef7aa5cbbb04bb980c |
| vte-rv-dilatation-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13809852.1/CCR3-14-e73845-g003.webp | Axial CT pulmonary angiography showing right ventricular dilatation with RV/LV ratio above 1.0 in acute PE (Figure 3) | CT: Clin Case Rep 2026;14(11):e73845, CC BY 4.0, via PMC | ef2769c2670071d4b1453b11140b42a0086fe6b063cffb56befb64d917a5929b |

Note: in PMC13809852 the file names do not follow the figure numbers: `g001` is Figure 2 (CTPA) and `g003` is Figure 3
(RV). Checked by eye against the captions.

## Drafting notes (builder, 14 Dec 2026)

- Source: Harrison's 21e, chapter 279; `source.pages` is the whole chapter, 2091 to 2100. No block-level pages,
  figure numbers or quotations. Guidelines cited by name.
- Scope: pathophysiology, risk factors, DVT and PE diagnosis, risk stratification. All treatment is in `vte-treatment`;
  this topic names only "anticoagulate while awaiting CT" and the intermediate-high plan, in the words used there.
- Tuning: 4 sections, 49 blocks, 10 questions (1, 3, 3, 3), 19 cards (5, 5, 5, 4), 3 pictures, 1 lesson (5 steps,
  6 minutes). Warm-up: `q-vted-age-ddimer`, `q-vted-esc-class`.

## Verify

1. Risk-factor grouping (strong, moderate, weak) as in the ESC 2019 table; check that IBD, transfusion and knee
   arthroscopy sit in "moderate".
2. India block: ENDORSE (Cohen, Lancet 2008) included Indian hospitals and showed low prophylaxis use; written without
   figures. The thrombophilia pattern in Indian young-DVT series (hyperhomocysteinaemia, protein C/S/AT deficiency more
   than FVL) is from memory of several Indian series; the second source is generic and needs a named study, or the
   claim should be softened.
3. Age-adjusted D-dimer: validated for PE (ADJUST-PE); its use for DVT is accepted in practice (ASH 2018 permits it);
   check wording "keeps safety".
4. Wells DVT items and scoring (modified Wells with previous DVT, 2 or more likely); Wells PE two-level cut-off (more
   than 4 likely).
5. PERC eight items and the 15% gestalt threshold; YEARS thresholds 1000 and 500 ng/mL; pregnancy-adapted YEARS
   (Artemis, van der Pol, NEJM 2019).
6. Superficial vein thrombosis: fondaparinux 2.5 mg for 45 days for clots at least 5 cm (CALISTO); within 3 cm of the
   saphenofemoral junction treated as DVT (CHEST).
7. sPESI items and about 1% 30-day mortality at 0; ESC 2019 class table (high-risk: RV dysfunction and troponin "not
   needed"); TAPSE below 16 mm.
8. 2026 AHA/ACC acute PE guideline: exists (published Feb 2026, Circulation/JACC; AHA "Top Things to Know" page).
   Its categories "A to E" and their ingredients are written from press summaries only; reviewer to check against the
   guideline text. No 2025/2026 ESC PE update found at drafting.
9. Pregnancy imaging: relative breast and fetal doses of CTPA vs perfusion scan as in ESC 2019.

## Review (reviewer agent, 15 Dec 2026)

Checked every block, question, lesson step and card against ESC 2019 PE (no newer ESC PE guideline found; ESC 2025
pregnancy guideline only touches VTE in pregnancy), the 2026 AHA/ACC acute PE guideline (Creager MA et al., JACC
2026;87(13):1626-1710 / Circulation 2026;153:e977-e1051, Table 5 and Figure 2 read in the primary text), ASH 2018/2020,
CHEST 2021 and NICE NG158.

1. Confirmed: ESC 2019 strong/moderate/weak grouping as in the table (knee arthroscopy, transfusion, IBD moderate).
2. Fixed: India block. Unverifiable claim (protein C/S/AT deficiency commoner than FVL in Indians) removed; sources now
   named: Pinjala R, ENDORSE Indian subset, Indian J Med Res 2012 (2,058 patients, 10 hospitals; at risk 61.3% surgical,
   44.7% medical; recommended prophylaxis 16.3% and 19.1%) and NAMS task force report on VTE, Ann Natl Acad Med Sci
   (India) 2024 (FVL and prothrombin variant of limited role in Indians; hyperhomocysteinaemia studies).
3. Confirmed: age-adjusted D-dimer (ADJUST-PE; NICE NG158 allows it over 50).
4. Confirmed: Wells DVT items and 2-or-more cut-off; Wells PE two-level (>4 likely). Fixed: calf swelling is "more than
   3 cm" (was "3 cm or more") in text, table and question stem.
5. Confirmed: PERC eight items, gestalt below ~15%; YEARS 1000/500 ng/mL; pregnancy-adapted YEARS (Artemis).
6. Confirmed: SVT at least 5 cm, fondaparinux 2.5 mg 45 days (CALISTO); within 3 cm of SFJ treated as DVT.
7. Confirmed: sPESI items, ~1% 30-day mortality at 0; ESC 2019 class table and footnotes; TAPSE <16 mm; RV/LV >=1.0;
   instability definition.
8. Fixed: AHA/ACC block now states the categories from the primary text: A incidental asymptomatic; B symptomatic, low
   severity score; C elevated score, subdivided C1-C3 by RV and biomarkers; D incipient cardiopulmonary failure (D1
   transient hypotension, D2 with hypoperfusion, "normotensive shock"); E cardiopulmonary failure (E1 shock, E2
   refractory shock or arrest); R respiratory modifier. C1-C3 thresholds not stated in the note (Figure 2 not fully read).
9. Fixed: pregnancy imaging. ESC 2019 radiation table gives overlapping fetal doses for CTPA and perfusion scanning
   (both far below harm); the "fetus gets slightly more with perfusion" claim was removed; breast dose much higher with CTPA.
10. Softened: "most clots need two of the three" (not a guideline statement) now "many patients have more than one".
