# Media plan: GI bleeding: where from, how sick, and the upper GI sources (ch. 48, topic 1 of 2)

One picture placed, no video, no active lesson (the chapter's one lesson is in `gib-lower-small-bowel`; the ulcer-bleed
lesson already lives in `pud-complications`).

- `h-ga-site`: none. Presentation-to-source is a table; a stool photo would add little and risks being unpleasant
  without teaching more than the words.
- `h-ga-risk`: none. Scores are a table and a mnemonic; the Glasgow-Blatchford table itself is in `pud-complications`
  and is cross-referred, not repeated.
- `h-ga-sources`: picture `b-ga-dieu-image` after `b-ga-dieu`: endoscopy of a gastric Dieulafoy lesion, a small
  protruding vessel on normal mucosa, being clipped. Teaches why it is missed (no ulcer around it). Wanted later: an
  open-licence GAVE (watermelon stomach) photo; two Europe PMC searches timed out, none placed.
- `h-ga-drugs`: none. Antithrombotic handling is a table; nothing to see.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| gib-dieulafoy-endoscopy | https://pmc-oa-opendata.s3.amazonaws.com/PMC13685901.1/fmed-13-1949159-g003.webp | Gastric Dieulafoy lesion at endoscopy, treated with clips (Figure 3) | Endoscopy: Front Med 2026;13:1949159, CC BY 4.0, via PMC | 691f862218535596f9b72e82c4f04dbe2c2bf9efdf9d9d9be062bbd07d20ac55 |

Licence_code "CC BY" read from the S3 .json. 1525 x 743 px. Checked by eye: two endoscopic panels, each labelled
"Gastric body"; no face, no brand. The article's caption places the lesion near the cardia; the panels' own labels say
gastric body, so the alt text and caption say only what is visible.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 48, whole chapter range (311-314). No book PDF. Counts: 42 blocks, 9 questions, 18 cards.
  Warm-up: q-ga-site, q-ga-score.
- Cross-refers to `pud-complications` (GBS table, transfusion targets, endoscopy timing, Forrest, aspirin restart) and
  `cirrhosis-complications` (variceal bundle) instead of repeating them. Transfusion threshold and "IV PPI before
  endoscopy" are restated in one line each so this note stands alone; they match those notes.

## Verify

1. Haematochezia with haemodynamic instability from an upper source in about 10 to 15% (ACG 2023 LGIB guideline).
2. BUN-to-creatinine ratio above 30 favours an upper source (ACG 2023); urea = BUN x 2.14, so a urea-to-creatinine
   ratio of about 65 is equivalent (arithmetic; check the wording is not misleading).
3. Melaena from about 50 to 100 mL of blood (same figure as `pud-complications`).
4. ESGE 2021 and ACG 2021 advise against routine nasogastric aspiration or lavage.
5. "About four in five bleeds stop on their own" (upper GI, general figure).
6. AIMS65 items and cut-offs (albumin < 3.0 g/dL, INR > 1.5, altered mental status, SBP 90 or less, age 65 or more;
   Saltzman, Gastrointest Endosc 2011); complete Rockall 2 or less as low risk; pre-endoscopy Rockall range 0-7,
   complete 0-11.
7. "GBS to decide discharge, AIMS65/Rockall for mortality" framing (Stanley et al, BMJ 2017 comparison).
8. Baveno VII: vasoactive drug and antibiotic prophylaxis (ceftriaxone 1 g/day) before endoscopy; endoscopy within
   12 hours.
9. India block: Anand D, Gupta R, Dhar M, Ahuja V, J Dig Endosc 2014;5(4):139-143: 114 ED patients; portal hypertension
   56.14%, peptic ulcer 14.91%, erosions 12.28%, Mallory-Weiss 8.77%, gastric malignancy 4.38%, Dieulafoy 1.75%
   (read from the DOAJ abstract record, not the full text).
10. Dieulafoy: usually within about 6 cm of the gastro-oesophageal junction on the lesser curve; often missed at first
    endoscopy; clips or band ligation.
11. GAVE vs PHG features; GAVE not improved by TIPS or beta-blockers; APC first-line, band ligation and RFA alternatives.
12. Aortoenteric fistula: third/fourth part of duodenum; herald bleed; CT angiography.
13. Haemobilia triad (Quincke); haemosuccus pancreaticus from splenic artery pseudoaneurysm; embolisation.
14. Antithrombotics: ESGE 2021 (warfarin with instability: 4-factor PCC plus IV vitamin K); DAPT: keep aspirin, P2Y12
    decision with cardiology, restart within about 5 days; ACG-CAG 2022 (suggests against routine PCC/FFP and against
    specific reversal agents in most GI bleeds; check that "specific reversal only if life-threatening" fits);
    warfarin and DOAC restart around day 7 (check against ESGE 2021 and ACG-CAG 2022 wording).
15. Endoscopic therapy at INR up to about 2.5 (ESGE 2021); no need to correct fully before endoscopy.
16. Observational data that restarting anticoagulation lowers thromboembolism and mortality with a small rise in
    rebleeding (e.g. Qureshi, Am J Cardiol 2014; meta-analyses).
