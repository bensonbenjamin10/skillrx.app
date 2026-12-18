# Media plan: skin and soft-tissue infections (Harrison's 21e ch. 129, topic 1 of 1)

One line per level-1 section: what media it has, or none and why. 2 pictures placed, no video, 1 active lesson.

- `h-ssti-layers`: none. The layer table carries the teaching; a cellulitis photo would add little that the text does
  not, and a clear erysipelas edge photo with a CC BY licence was not found in the time cap.
- `h-ssti-nf`: one picture and the chapter's active lesson.
  1. `b-ssti-nf-image` after `b-ssti-nf-pearl`: four-panel figure, induration outlined far beyond a small dusky patch,
     CT collection, pus along the fascia at surgery (kind: photo). Teaches "swelling beyond the redness" and what the
     surgeon finds. Panel D (ureteroscopy) is off-topic but explained in the caption. No face, no brand.
  2. `b-ssti-nf-lesson`: sort cellulitis versus necrotising signs, act on a low LRINEC, order tonight's actions.
- `h-ssti-muscle`: one picture.
  3. `b-ssti-pyo-ct` after `b-ssti-pyo-rx`: contrast CT of right psoas and iliacus pyomyositis (kind: scan).
     Teaches what a drainable intramuscular collection looks like.
- `h-ssti-clues`: none. A table of exposures; photos of bites would be decorative.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| nf-abdominal-wall-ct-surgery | https://pmc-oa-opendata.s3.amazonaws.com/PMC13549588.1/medi-105-e50601-g002.webp | Necrotising fasciitis of the abdominal wall: skin, CT and operative findings (Figure 2) | Photo and CT: Medicine (Baltimore) 2026;105(36):e50601, CC BY 4.0, via PMC | 42b26cef4e807b89180c15fe1048ef3bac645dd8c7b76bb2eeab9c4b9e2db34a |
| pyomyositis-psoas-iliacus-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13054438.1/cureus-0018-00000104844-i01.jpg | Contrast CT: multiloculated abscess in the right psoas and iliacus muscles (Figure 1) | CT: Cureus 2026;18(3):e104844, CC BY 4.0, via PMC | e7fef0602c7af1785338b239257a162708bc44b3ad5b78fd6bfd53d8f9e7d6ce |

1600 × 1266 px and 750 × 204 px. Licences checked in the PMC open-data JSON: `license_code` "CC BY" for both.
Neither sha256 was already used in content/medicine. Source captions: "(A) Clinical photograph showing right hip
induration, skin discoloration, tenderness, and crepitus. (B) Non-contrast CT ... posterolateral abdominal wall
abscess (asterisk) ... (C) Intraoperative findings revealing extensive pus accumulation and free air within the
muscular fascia ... (D) Cystoureteroscopy ..."; "contrast-enhanced CT images showing a multiloculated abscess
tracking along the entire swollen right psoas muscle into the iliacus, with enhancing septations".

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 129; `source.pages` 1034 to 1039 (whole chapter). No block-level pages, figures or
  quotations. Diabetic foot infection is cross-referred to `dmc-nerve-foot-heart`, TB psoas abscess to the TB notes,
  osteomyelitis to `osteomyelitis-bone-infection`.
- Tuning: 4 sections, 40 blocks, 8 questions (2, 3, 2, 1), 16 cards (5, 5, 4, 2), 2 pictures, 1 active lesson.

## Verify

1. IDSA 2014 mild non-purulent cellulitis duration "about 5 days, extended if not improved"; recurrent cellulitis
   prophylaxis threshold "3 to 4 or more attacks a year" with penicillin V twice daily or benzathine every 2 to 4 weeks.
2. IDSA 2014 indications for an anti-MRSA antibiotic after abscess drainage, as listed in `b-ssti-abscess`; the two
   trials referred to are Talan NEJM 2016 (co-trimoxazole) and Daum NEJM 2017 (clindamycin or co-trimoxazole).
3. "About one in three admitted cellulitis is a mimic" (pseudocellulitis figures range about 30%).
4. LRINEC point values and cut-offs (6 and 8); pooled sensitivity about 68% at 6 (Fernando, Ann Surg 2019).
5. Necrotising fasciitis mortality "about 20%"; IVIG for streptococcal toxic shock described as weak evidence.
6. Pyomyositis: S. aureus about 90%; suppurative stage at 10 to 21 days; antibiotic duration 3 to 4 weeks.
7. Gas gangrene incubation "within a day or so"; C. septicum association with colon cancer and neutropenia.
8. Bite table: amoxicillin-clavulanate pre-emptive 3 to 5 days for high-risk bites (IDSA 2014); Vibrio vulnificus
   regimen doxycycline plus ceftazidime or ceftriaxone; M. marinum clarithromycin plus ethambutol.
9. India: MMDP guideline wording (ADLA, limb hygiene); ICMR AMRSN 2023 MRSA share described only as "a large share";
   PVL-positive S. aureus in Indian pyomyositis series (sources named generally, confirm a specific citation).

## Review (reviewer agent, 15 Dec 2026)

Confirmed: IDSA 2014 (Stevens, CID 2014;59:e10) mild/moderate/severe non-purulent regimens and 5-day course; blood
cultures positive in 5% or fewer; recurrent cellulitis prophylaxis at 3 to 4 episodes a year (penicillin or
erythromycin twice daily, benzathine every 2 to 4 weeks); bite prophylaxis 3 to 5 days in high-risk bites; Vibrio
(doxycycline plus ceftazidime) and Aeromonas regimens; Talan NEJM 2016 and Daum NEJM 2017. LRINEC points (CRP 4, WBC 1/2,
Hb 1/2, Na 2, creatinine 2, glucose 1) and cut-offs 6 and 8 (Wong 2004); Fernando Ann Surg 2019 sensitivity 68% at 6.
WSES/SIS 2018: early debridement, second look within 24 hours, clindamycin for toxin, IVIG weak evidence. Pseudocellulitis
about 30% (Weng, JAMA Dermatol 2017). Pyomyositis stages and S. aureus about 90% in tropical series.

Fixed:
- Lesson step 2: the listed labs scored 6, not 5 (CRP 4 + WBC 17,000 1 + glucose 1). WBC changed to 14,500/µL so the
  score is 5 as the step says.
- Abscess antibiotic indications: "extensive cellulitis" and "failure of drainage" come from IDSA 2011 MRSA guidance;
  IDSA 2014 itself keys on SIRS and immunosuppression. Attribution changed to IDSA 2011 and 2014 (block, card, question).
- Pyomyositis duration: IDSA 2014 says 2 to 3 weeks (not 3 to 4) and vancomycin first empirically; text corrected.

Still uncertain: NF mortality "about 20%" (series range about 20 to 30%; kept); PVL-positive pyomyositis in Indian
series is cited generally, no single paper confirmed; ICMR AMRSN MRSA share deliberately left unquantified.
