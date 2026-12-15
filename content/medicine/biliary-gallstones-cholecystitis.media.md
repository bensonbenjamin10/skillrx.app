# Media plan: biliary-gallstones-cholecystitis (topic 1 of 2, ch. 346: gallstones, biliary colic, acute cholecystitis, other gallbladder problems)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video. No active lesson here: the chapter's one lesson is in `biliary-cbd-cholangitis-cancer`
(`b-bcd-lesson`, cholangitis), where a step-by-step case teaches better.

- `h-bgc-stones`: none. Stone types and risk factors are a table and a list; a photo of extracted stones would be
  decorative.
- `h-bgc-silent`: one picture.
  1. `b-bgc-us-image`, after `b-bgc-usg`: ultrasound of a gallstone with a posterior acoustic shadow (blue arrow);
     red arrows mark a wall rent from perforation, said in the caption. Teaches what "echo with acoustic shadow" looks
     like.
- `h-bgc-acute`: none placed. An ultrasound of acute cholecystitis (wall thickening, pericholecystic fluid) was
  found (PMC13676432 Fig 1, CC BY) but shows the scanner model name in the corner, so it was rejected. Candidate for a
  later pass.
- `h-bgc-other`: none placed. A CT of gallstone ileus (Rigler's triad) or emphysematous cholecystitis would teach well;
  Europe PMC search was returning 503 errors within the 20-minute cap. Candidate for a later pass.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| gallstone-us-acoustic-shadow | https://pmc-oa-opendata.s3.amazonaws.com/PMC12187104.1/cureus-0017-00000084791-i01.jpg | Ultrasound of a gallstone with posterior acoustic shadow and a rent in the gallbladder wall (Figure 1) | Ultrasound: Cureus 2025;17(5):e84791, CC BY 4.0, via PMC | 4f64c13920623b3f9ceeb178a27bc28c7e5aba675412da7e153c3f69f1ef8e8b |

Checked: licence_code "CC BY" in the S3 JSON; 750 x 540 px; looked at by eye; no brand name or face.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 346; `source.pages` is the whole chapter, 2641 to 2651. No block-level pages,
  figure numbers or quotations. Guidelines cited by name.
- Scope: stone formation, silent stones, colic, TG18 cholecystitis, acalculous and other gallbladder problems, polyps.
  CBD stones, cholangitis, PSC/PBC and gallbladder cancer are in `biliary-cbd-cholangitis-cancer`.
- Tuning: 4 sections, 39 blocks, 10 questions (2, 2, 3, 3), 19 cards (5, 4, 5, 5), 1 picture, no lesson.
  Warm-up: `q-bgc-silent`, `q-bgc-grade`.

## Verify

1. "About 1 to 2% a year" of silent stones become symptomatic (Harrison; classic Gracie and Ransohoff figures).
2. Biliary pain duration "30 minutes to a few hours", "beyond about 6 hours think cholecystitis" (Rome IV biliary pain
   criteria say 30 min or more; the 6-hour cut is teaching convention).
3. Ultrasound "stones of 2 mm or more, sensitivity and specificity above 95%"; "10 to 15% of cholesterol stones
   radio-opaque"; "about half of black pigment stones radio-opaque".
4. Rapid weight loss: "stones form in up to a third"; UDCA for 6 months lowers the rate (trial data mixed for
   symptomatic disease, e.g. UPGRADE 2021).
5. UDCA dissolution: 10 to 15 mg/kg a day, about half recur within 5 years.
6. Silent-stone exceptions (stones over 3 cm, porcelain gallbladder, polyp 10 mm+, anomalous pancreaticobiliary
   junction) as in Harrison; sickle cell disease left out.
7. TG18 cholecystitis diagnostic and severity criteria, the grade-based flowchart (CCI 5 or less and ASA 2 or less for
   grade I/II surgery; grade III FOSF and negative predictors jaundice, neurological and respiratory dysfunction; CCI 3
   or less), and antibiotic durations (stop within 24 h after cholecystectomy for grade I/II; 4 to 7 days grade III).
8. "About a third of patients discharged on antibiotics come back" (recurrence figures vary 14 to 35% in series).
9. Acalculous cholecystitis "5 to 10%"; infection causes in India (typhoid, dengue, leptospirosis, scrub typhus,
   malaria) from Indian case series.
10. Dengue gallbladder wall thickening as plasma leakage: confirm wording against the NCVBDC dengue guideline (the
    reference in `q-bgc-dengue`); if the guideline does not mention the gallbladder, cite WHO 2009/SEARO 2011 instead.
11. India block: north-south gradient and stone composition from Khuroo (Gut 1989) and Unisa (HPB 2011); "women about
    twice as often" and "earlier in life" are general statements to check.
12. Polyp guideline: 2022 European joint guideline (Foley KG et al, Eur Radiol 2022) thresholds and the risk factors,
    including "Asian Indian ethnicity", and follow-up schedule (6 months, 1 year, 2 years; growth 2 mm or more).
13. EPISOD trial (Cotton PB et al, JAMA 2014) wording for post-cholecystectomy pain.

## Reviewer check (15 Dec 2026, a different agent from the builder)

- Confirmed against TG18 (Yokoe 2018 diagnostic/severity criteria; Okamoto 2018 flowchart; Gomi 2018 antimicrobials):
  items 7 (criteria, grades, CCI/ASA, FOSF and negative predictors, 24 h / 4 to 7 days). Fixed: grade III pressor
  criterion now "any dose of noradrenaline, or dopamine 5 µg/kg/min or more"; grade III early-surgery bullet now
  carries CCI 3 or less and ASA 2 or less.
- Item 12 confirmed against Foley KG et al, Eur Radiol 2022 (10 mm; 6 to 9 mm with risk factor; age over 60, PSC,
  Asian Indian ethnicity, sessile including focal wall thickening over 4 mm; follow-up 6 months, 1 and 2 years; growth
  2 mm). Sessile wording aligned.
- Item 8: softened to "up to a third". Early-surgery pearl: "no readmissions" changed to "fewer readmissions".
- Gallstone ileus: Rigler's triad is a plain-film sign, best seen on CT; wording fixed.
- Items 1 to 6, 9, 11, 13: consistent with Harrison and standard sources (Gracie and Ransohoff; Khuroo Gut 1989;30:201;
  Unisa HPB 2011;13:117; EPISOD JAMA 2014). Kept.
- Item 10, still uncertain: the NCVBDC 2014 dengue guideline text found does not mention the gallbladder; WHO SEARO 2011
  added as a reference to `q-bgc-dengue`. Gallbladder wall oedema as a plasma-leak sign is well supported in Indian
  ultrasound series (e.g. PMC6283506) but its exact guideline wording was not retrieved.
