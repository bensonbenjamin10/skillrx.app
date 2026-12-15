# Media plan: shock-recognition (topic 1 of 2: Shock, recognise it, classify it, find the cause)

Harrison's 21e ch. 303 (pp. 2235-2240), split into two topics: this one (definition, classification and haemodynamic
profiles, bedside assessment, lactate, POCUS/RUSH) and `shock-resuscitation` (targets, fluid responsiveness, fluids,
vasopressors and inotropes, anaphylaxis, haemorrhagic shock). Septic shock specifics are left to ch. 304 (pointer
only); cardiogenic shock management to `hfm-acute` and `stemi-complications-secondary` (pointer only). This topic
holds the chapter's one active lesson (`b-shk-lesson`, undifferentiated shock: sort the signs, scan, read, treat),
closing the RUSH section. 2 pictures placed.

- `h-shk-what`: none. Definitions and oxygen-delivery physiology read better as text and one formula.
- `h-shk-types`: none. The haemodynamic profile is a table; a curve or schematic would repeat it.
- `h-shk-bedside`: none placed. A photo of knee mottling (mottling score) would teach; searched, none found with an
  open licence in the time cap.
- `h-shk-rush`: two pictures, both after `b-shk-pump`.
  1. `b-shk-effusion-image`: subxiphoid POCUS, large pericardial effusion (Cureus 2026, PMC13625755, Fig 4).
  2. `b-shk-rv-image`: apical four-chamber echo, RV/LV ratio above 1 in acute PE (Cureus 2026, PMC13710945, Fig 4).
     Shows the institution's name in a corner (no patient identifiers, no brand). A clearer labelled McConnell image
     (PMC13624069) was rejected for a manufacturer logo; tamponade images with RV collapse (PMC13754503) were under
     640 px.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| shock-pocus-large-effusion | https://pmc-oa-opendata.s3.amazonaws.com/PMC13625755.1/cureus-0018-00000117215-i04.webp | Subxiphoid point-of-care ultrasound: large pericardial effusion surrounding the heart (Figure 4) | Ultrasound: Cureus 2026;18(9):e117215, CC BY 4.0, via PMC | da41734ea5edcdba6ad19c1d01f7a5080d76b6267f87aa46d4af8bd8639317e2 |
| shock-echo-rv-dilated-pe | https://pmc-oa-opendata.s3.amazonaws.com/PMC13710945.1/cureus-0018-00000116979-i04.webp | Apical four-chamber echocardiogram: right ventricular dilatation, RV/LV ratio above 1 (Figure 4) | Echo: Cureus 2026;18(9):e116979, CC BY 4.0, via PMC | f0dc981a605bb7cfdce70ee5f9c02a0ad232785ac4d3c45ac703cf05e8a42265 |

## Drafting notes (builder, 15 Dec 2026)

- Source: ch. 303 as in book.json, `source.pages` 2235-2240 for both topics. Own words; no block-level pages or figures.
- Tuning: 4 sections, 8 questions (max 2 per section), 16 cards (3 to 5 per section), 1 lesson of
  4 steps and 5 minutes. Warm-up `q-shk-profile`, `q-shk-ivc`.

## Verify

1. ESICM 2014 definition wording and the hypotension thresholds (SBP < 90, MAP < 65, fall of 40 mmHg).
2. "Septic shock about six in ten" of ICU shock: SOAP II (De Backer, NEJM 2010) 62% septic, 16% cardiogenic, 16%
   hypovolaemic.
3. Shock index threshold "above about 1" (some sources use 0.9).
4. Capillary refill normal within 3 seconds, 10-second press (ANDROMEDA-SHOCK protocol); ANDROMEDA described as "at
   least as good" (primary outcome not significant, trend to benefit).
5. SSC 2021: lactate-guided resuscitation (weak); recheck interval "every 2 to 4 hours" (check wording).
6. "A third of septic patients with vasopressor-dependent hypotension have a normal lactate" (Sepsis-3 cohorts;
   check proportion).
7. CO2 gap > 6 mmHg and ScvO2 < 70% thresholds.
8. IVC thresholds (2.1 cm and 50% collapse, ASE 2015) written as "about 2 cm".
9. India block: dengue pulse pressure 20 mmHg or less (NVBDCP 2014); prazosin for red scorpion sting (Bawaskar BMJ
   2011, prazosin plus antivenom faster recovery); Russell's viper shock mechanisms.
10. Neurogenic shock level "above about T6".
