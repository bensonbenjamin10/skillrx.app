# Media plan: cystitis, pyelonephritis and complicated UTI (topic 1 of 2, ch. 135)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed, no video, and the chapter's one active lesson (`b-u1-lesson`: sort sepsis and resistance markers, choose an
empirical drug in India, drain an obstructed kidney, narrow an ESBL by culture).

- `h-u1-who`: none. Organisms are a table; a Gram stain of Gram-negative rods would be decorative.
- `h-u1-dx`: none. A dipstick photo shows brand names; urine microscopy with white cell casts would teach but was not
  found under CC BY in the time cap. Candidate for a later pass.
- `h-u1-cystitis`: none. Drug choices are a table.
- `h-u1-pyelo`: two pictures. `b-u1-ct-pyelo-image` after `b-u1-duration`: four CT panels of acute pyelonephritis
  (striated nephrogram, wedge hypodensities, perinephric stranding, urothelial thickening), so a learner knows what
  the CT they order will show. `b-u1-epn-image` after `b-u1-complic`: gas in and around the kidney in emphysematous
  pyelonephritis, which `q-u1-epn` tests. Plus the active lesson.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| pyelonephritis-ct-signs | https://pmc-oa-opendata.s3.amazonaws.com/PMC13634368.1/cureus-0018-00000115775-i01.webp | CT signs of acute pyelonephritis: striated nephrogram, wedge-shaped hypodensities, perinephric stranding and urothelial thickening (Figure 1) | CT: Cureus 2026;18(9):e115775, CC BY 4.0, via PMC | 1d253a67678ceca666d36fc32aac42ba6e881aa3e5b3f36b2ce0b55f339c1b95 |
| emphysematous-pyelonephritis-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13549588.1/medi-105-e50601-g001.webp | CT of right emphysematous pyelonephritis with gas in the renal parenchyma and perinephric space (Figure 1) | CT: Medicine (Baltimore) 2026;105(36):e50601, CC BY 4.0, via PMC | 56c4b52173b79364ab347f3fafa55d6ebc0d3b2c63b7a81318d93ed857eef231 |

Licence: `license_code` "CC BY" in both PMC OA JSON files. 1600 x 1322 and 1600 x 697 px. No faces, no brand names
(the scanner overlay on the EPN image shows only study numbers and window settings).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 135; `source.pages` is the whole chapter, 1070 to 1077, split into two topics.
  Topic 2 (`uti-special-situations`) holds asymptomatic bacteriuria, pregnancy, catheters, recurrence and prostatitis.
- Tuning: 4 sections, 35 blocks, 7 questions (1, 2, 1, 3), 14 cards, 2 pictures, 1 lesson (4 steps, 6 minutes).

## Verify

1. IDSA 2025 cUTI definition: "beyond the bladder" (fever or systemic signs, flank pain/CVA tenderness, pelvic or
   perineal pain in men); pyelonephritis always cUTI; cystitis in men or with host factors not automatically cUTI.
2. IDSA 2025 empirical steps (severity, resistance risk, prior microbiology, antibiogram) and agents named; carbapenem
   for sepsis with resistance risk.
3. IDSA 2025 duration: about 7 days for responding cUTI including men; 5 to 7 days for fluoroquinolones; FQ or
   TMP-SMX preferred for oral step-down, oral beta-lactam acceptable after IV start.
4. Culture threshold 10^3 CFU/mL in symptomatic patients.
5. Nitrofurantoin eGFR cut-off: "below about 30 to 45" covers BNF (45, short course 30 to 44) and Beers (30).
6. Pivmecillinam dose 400 mg three times daily for 3 to 5 days (EAU 2025); TMP-SMX 20% resistance threshold.
7. ICMR AMRSN figures: "only about a quarter to a third susceptible to ciprofloxacin or third-generation
   cephalosporins"; carbapenem resistance "a fifth to a third of E. coli, around half of K. pneumoniae". Check against
   the latest annual report.
8. ICMR 2019 wording for pyelonephritis empirical choices (aminoglycoside or piperacillin-tazobactam to spare
   carbapenems in stable patients; carbapenem for sepsis); written generally, not quoted.
9. Drekonja JAMA 2021 (7 vs 14 days, afebrile men): cited for men; note it was afebrile UTI.
10. Abscess drainage size "about 3 to 5 cm" varies between sources.

## Review (reviewer agent, 15 Dec 2026)

- IDSA 2025 cUTI (checked against published summaries): complicated also covers any UTI with an indwelling
  catheter, stent or nephrostomy, so `b-u1-define` and `c-u1-define` were changed. Empirical agents with or without
  sepsis are 3rd/4th-generation cephalosporin, piperacillin-tazobactam or a fluoroquinolone; aminoglycosides are not
  first choice, so "an aminoglycoside" was removed from the IDSA sentence; carbapenem kept for prior resistant
  organisms; avoid FQ after FQ exposure within 12 months. Duration 7 days (FQ 5 to 7), longer (10 to 14) with
  catheters, abscess or obstruction: added to `b-u1-duration`. Oral step-down FQ or TMP-SMX preferred: confirmed.
- ICMR AMRSN 2023 (item 7): E. coli imipenem susceptibility 62.7%, K. pneumoniae 35.6%; ciprofloxacin and
  cephalosporin susceptibility under 20%. `b-u1-india-amr` corrected (it said a quarter to a third susceptible, and
  understated carbapenem resistance).
- ICMR treatment guidelines (item 8): pyelonephritis lists piperacillin-tazobactam, ertapenem, imipenem, meropenem
  and amikacin; no ceftriaxone. `q-u1-india` option B and its explanation corrected (it offered ceftriaxone).
- Confirmed without change: items 4, 5, 6, 9; item 10 (abscess size) still varies by source.
