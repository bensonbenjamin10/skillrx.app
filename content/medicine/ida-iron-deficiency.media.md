# Media plan: iron deficiency anaemia, iron balance, causes, diagnosis and treatment (topic 1 of 2, Harrison's 21e ch. 97)

One line per level-1 section: the media it carries, or none and why. 2 pictures placed, no video, and the chapter's
one active lesson (`b-ida-lesson`: one microcytic anaemia from the count to the cause; pick the confirming test, sort
the work-up, choose the oral dose, calculate the IV deficit with Ganzoni).

- `h-ida-iron`: none. Absorption, ferroportin and hepcidin are a pathway that prose and the stages table carry; a
  published schematic would be someone else's figure, and a Decode-style redraw is not worth the budget here.
- `h-ida-causes`: none. Causes and the Anaemia Mukt Bharat schedule are tables. A hookworm endoscopy picture
  (PMC12590994, Am J Trop Med Hyg 2025, CC BY) was looked at and rejected: three panels in a 690 x 193 strip, each
  too small to teach. A duodenal Ascaris endoscopy image (PMC13730291 Fig 2) was rejected: blurred, and Ascaris is
  not a main cause of blood loss.
- `h-ida-diagnosis`: two pictures. `b-ida-koilonychia-image` after `b-ida-features` (koilonychia, arrows on two
  spoon-shaped nails; teaches the sign) and `b-ida-smear-image` after `b-ida-blood` (hypochromic microcytes with wide
  central pallor and a pencil cell; teaches the film). A Perls stain contrasting absent and abundant marrow iron was
  wanted; none with a CC BY licence and usable figure was found within the time cap.
- `h-ida-treatment`: none; the active lesson is the media for this section. A photo of an infusion or a tablet
  would be decorative.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| ida-koilonychia | https://pmc-oa-opendata.s3.amazonaws.com/PMC13730291.1/cureus-0018-00000117435-i01.webp | Koilonychia with spoon-shaped nails in chronic iron deficiency anaemia (Figure 1) | Photo: Cureus 2026;18(10):e117435, CC BY 4.0, via PMC | bb1762785b347563a6de1317e81f82d205b14988154f72d2f43676aa62ae69c1 |
| ida-pencil-cell-smear | https://pmc-oa-opendata.s3.amazonaws.com/PMC11565493.1/cureus-0016-00000071595-i01.jpg | Peripheral smear with pencil cells in microcytic hypochromic anaemia (Figure 1) | Smear: Cureus 2024;16(10):e71595, CC BY 4.0, via PMC | 8bbea0e2b01af312d0ef2f7661b2b33972fe31ecea8a5630b97b22dd1cb7b062 |

Licences read from the PMC open-data JSON (`license_code` "CC BY" for both). Koilonychia: WebP, 1600 x 1137 px, a
hand on a cloth, no face, no brand. Smear: JPEG, 750 x 903 px, no labels other than the authors' arrow. Neither
sha256 was used in another note (grep of content/medicine, 15 Dec 2026). Source articles: "Severe Iron Deficiency
Anemia With Koilonychia and Endoscopically Detected Duodenal Ascariasis in an Elderly Male" (Cureus 2026) and
"Eosinophilic Duodenitis Presenting As Severe Iron Deficiency Anemia" (Cureus 2024).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 97, pages 747 to 753 (whole chapter). Original writing; guidelines named only. Split
  into two topics (7 pages): this one (iron deficiency) and `ida-hypoproliferative` (frame, anaemia of
  inflammation, of CKD, endocrine and marrow causes).
- Tuning: 4 sections, 44 blocks, 10 questions (2, 2, 3, 3), 19 cards (5, 4, 5, 5), 2 pictures, 1 active lesson
  (4 steps, 5 minutes).

## Verify

1. Body iron "3 to 4 g in a man, 2 to 3 g in a woman"; daily marrow need "20 to 25 mg"; losses "about 1 mg a day in a
   man, 1.5 to 2 mg in a menstruating woman"; pregnancy "roughly 1 g".
2. Stage table thresholds: transferrin saturation "under about 16 to 20%" for iron-deficient erythropoiesis.
3. WHO 2024 haemoglobin cut-offs: pregnancy under 11 g/dL first and third trimester, under 10.5 second; severe under 8
   outside pregnancy and under 7 in pregnancy.
4. BSG 2021 wording: bidirectional endoscopy or CT colonography, urine test for blood, coeliac serology for all; the
   criteria for GI investigation in pre-menopausal women (age 50, symptoms, family history). FOBT not used to decide.
5. NFHS-5 figures: women 15 to 49 57.0%, children 6 to 59 months 67.1%, pregnant women 52.2%, men 25.0%.
6. Anaemia Mukt Bharat: launch year 2018, "under POSHAN Abhiyaan", the six groups (is the WRA group "20 to 24 years"
   in the original?), six interventions, and every dose in `b-ida-amb-doses` (syrup 1 mL with 20 mg iron and 100 µg
   folic acid twice weekly; pink 45 mg + 400 µg weekly; blue 60 mg + 500 µg weekly; red 60 mg + 500 µg daily in
   pregnancy from the second trimester for 180 days and 180 days postpartum).
7. Thalassaemia trait prevalence "about 3 to 4% overall" in India.
8. WHO 2020 ferritin: under 15 adults, under 12 under-fives, under 70 adults with inflammation (under 30 for children
   with inflammation, not quoted).
9. Oral iron: elemental iron of fumarate 210 mg (68 mg) and gluconate 300 mg (35 mg); response "Hb up about 1 to 2
   g/dL within 3 to 4 weeks, normal in about 2 months"; continue "about 3 months" after normal (BSG says 3 months).
10. FCM: up to 1,000 mg (20 mg/kg) per infusion over at least 15 minutes; ferric derisomaltose 20 mg/kg; iron sucrose
    100 to 200 mg per dose; "observe for 30 minutes"; hypophosphataemia "about half" with FCM (PHOSPHARE trials).
11. Ganzoni formula constants (2.4, 500 mg stores) and the target haemoglobin used (Ganzoni original used 15 g/dL;
    13 used here for the worked examples).
12. India IV iron block: "two IFA tablets daily for mild to moderate anaemia in pregnancy", "IV iron in second and
    third trimester when oral fails or anaemia is moderate to severe late in pregnancy", "FCM being added in many
    states", "severe anaemia under 7 g/dL referred". Name the MoHFW and FOGSI documents exactly.
13. Platelets "sometimes above 600 x 10^9/L" in iron deficiency.
14. ESC 2023 focused update named in sources for IV iron in HFrEF; the threshold (ferritin under 100, or 100 to 299
    with saturation under 20%) is not stated in the note.

## Review (reviewer agent, 15 Dec 2026)

- 3 confirmed: WHO 2024 Hb cut-offs (men under 13, non-pregnant women under 12; pregnancy under 11, second trimester
  under 10.5; severe under 8, under 7 in pregnancy).
- 4 FIXED: BSG 2021 (Snook, Gut 2021;70:2030-51, read via PMC8515119): coeliac serology and urinalysis for all;
  pre-menopausal women investigated if 50 or over, no longer menstruating, red-flag symptoms, strong family history,
  or IDA out of proportion to menses or recurrent (wording in `b-ida-gi-trap` updated). BSG finds insufficient grounds
  for FIT triage; FOBT wording kept. One tablet daily, alternate days if not tolerated, 3 months after Hb normal;
  adequate response 20 g/L by 4 weeks (consistent with "1 to 2 g/dL in 3 to 4 weeks").
- 5 confirmed: NFHS-5 57.0 / 67.1 / 52.2 / 25.0%.
- 6 confirmed: AMB 2018 under POSHAN Abhiyaan, 6 x 6 x 6, and every dose in `b-ida-amb-doses` (WRA group in the
  original is 20 to 24 years; the note does not state an age, so no change).
- 8, 9, 10, 11 confirmed. 10 refined: FCM hypophosphataemia given as "about half or more (58% in the pooled data the
  BSG cites)".
- Still uncertain, kept general: 7 (thalassaemia trait 3 to 4%), 12 (exact MoHFW/FOGSI document titles), 13.
