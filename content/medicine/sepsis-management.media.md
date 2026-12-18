# Media plan: sepsis-management (topic 2 of 2: the hour-1 bundle, antibiotics, circulation, source control)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture,
no video. This topic holds the chapter's one active lesson (`b-sem-lesson`, the first hour of septic shock from a
urinary source: what counts as organ dysfunction, bundle order, antibiotic choice in India, escalation to vasopressin
and hydrocortisone, source control), closing the fluids, vasopressors and steroids section.

- `h-sem-hour1`: none. The bundle is a numbered list and the timing a table; a picture would repeat them.
- `h-sem-abx`: none. Drug choices read best as a table.
- `h-sem-circ`: none in the note; the active lesson does the work. A passive-leg-raise schematic belongs to the shock
  chapter (ch. 303).
- `h-sem-source`: picture `b-sem-source-ct` after `b-sem-source` (picture pass 18 Dec): CT of emphysematous
  pyelonephritis, gas in and around the right kidney, a source that needs drainage (PMC13549588 Fig 1, CC BY 4.0, 1600
  x 697, no face, no brand). Reused from `uti-cystitis-pyelonephritis`: same file (sha256), title and credit copied
  exactly.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| emphysematous-pyelonephritis-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13549588.1/medi-105-e50601-g001.webp | CT of right emphysematous pyelonephritis with gas in the renal parenchyma and perinephric space (Figure 1) | CT: Medicine (Baltimore) 2026;105(36):e50601, CC BY 4.0, via PMC | 56c4b52173b79364ab347f3fafa55d6ebc0d3b2c63b7a81318d93ed857eef231 |

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 304 (pages 2241 to 2249). Own words; no block-level pages, figures or quotations.
- Tuning: 4 sections, 38 blocks, 9 questions (2, 2, 3, 2), 18 cards (4, 5, 5, 4), one lesson of 5 steps, 6 minutes.
  Warm-up: `q-sem-timing`, `q-sem-vaso`.
- Consistency with ch. 303 (`shock-resuscitation`, another builder): that note says albumin "is suggested when large
  volumes are needed" (SSC 2021). SSC 2026 Rec 45 suggests crystalloids alone over supplemental albumin; this note
  gives the 2026 position and names the 2021 one. The chapter reviewer should align the two. Vasopressin threshold
  (0.25 to 0.5 µg/kg/min) matches.

## Verify

1. SSC 2026 statements read in the guideline PDF (15 Dec 2026): Rec 10 (30 mL/kg in 3 h, conditional, low), 12
   (peripheral vasopressor start, conditional), 13 (MAP 65, strong), 14 (60 to 65 for age 65 or more, conditional),
   16 to 18 (antibiotic timing), 24 (source control ideally within 6 h), 27 (against empirical antifungals), 33
   (prolonged beta-lactam infusion, strong), 40 (procalcitonin plus clinical evaluation to stop), 43 to 47 (crystalloid
   first; balanced over saline; crystalloid alone over albumin; against starch, strong; against gelatin).
2. NOT read in the 2026 text (from secondary summaries or SSC 2021): vasopressin threshold and dose; adrenaline;
   dobutamine; corticosteroids (2026 "suggest IV corticosteroids for septic shock, conditional, low certainty" from
   RoundsRx and Critical Care Commute summaries); vitamin C, IVIG, blood purification (2026 suggests against
   haemoperfusion, high-dose haemofiltration, plasma exchange per summary); transfusion, glucose, VTE, stress ulcer,
   bicarbonate, ventilation, feeding (all SSC 2021); de-escalation "strong" in 2026 (Epocrates summary); anaerobe
   advice.
3. ICMR 2019 Table 3.1 and 3.2 regimens and doses as tabulated, the 45-minute culture rule and the piperacillin-
   tazobactam warning (read in the ICMR PDF; table columns were garbled in extraction, so preferred vs alternative is
   not stated in the note).
4. Schedule H1 covers carbapenems and third-generation cephalosporins.
5. NLEM 2022 lists noradrenaline, Ringer's lactate, normal saline and hydrocortisone.
6. "ICMR Antimicrobial Stewardship Program Guidelines 2018" title and year.
7. Trials named: ProCESS, ARISE, ProMISe; ANDROMEDA-SHOCK; CLOVERS not named; SOAP II; ADRENAL; APROCCHSS
   (fludrocortisone 50 µg); 6S, CHEST; MERINO; BLING III; VITAMINS; LOVIT 2022; EUPHRATES; TRISS; BICAR-ICU.
8. Lesson: meropenem chosen over piperacillin-tazobactam for urosepsis in shock with prior quinolone use (ICMR
   reasoning); check that this reads as intended for the reviewer.

## Review (reviewer agent, 15 Dec 2026)

Confirmed on the SCCM SSC 2026 guideline page: vasopressin added on escalating noradrenaline (conditional, moderate;
no dose threshold, so the table now names 0.25-0.5 as the 2021 threshold); adrenaline added if MAP inadequate on
noradrenaline plus vasopressin; IV corticosteroids in septic shock (conditional, low; no dose given, 200 mg/day kept
from 2021); against IV vitamin C (conditional, low), IVIG (conditional, low), haemoperfusion, high-dose haemofiltration
and plasma exchange (conditional, very low) and polymyxin B haemoperfusion (conditional, low); crystalloid alone over
albumin (conditional, moderate; albumin may fit after large volumes or cirrhosis, added to the table); antibiotic
timing, 30 mL/kg, MAP 65 and 60-65 for age 65+, peripheral start, starch, gelatin, balanced crystalloids, active fluid
removal, source control within 6 h, prolonged beta-lactam infusion (strong), procalcitonin, antifungals, anaerobes,
bicarbonate (pH 7.2 or below with AKIN 2-3), restrictive transfusion (strong). Noradrenaline first-line strong over
dopamine and adrenaline (SCCM page). `shock-resuscitation` aligned to this note on albumin, vasopressin and adrenaline.
