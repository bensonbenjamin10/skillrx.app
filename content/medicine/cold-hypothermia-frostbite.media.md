# Media plan: hypothermia and frostbite (topic 1 of 1, Harrison's 21e ch. 464)

One line per level-1 section: the media it carries, or none and why. 2 pictures placed, no video, 1 active lesson
(`b-cold-lesson`, a trekker in HT III who arrests on the way to ECLS; the chapter's only lesson).

- `h-cold-who`: none. Risk groups are a table; a photograph of a cold person would be decorative.
- `h-cold-stage`: 1 ECG, `b-cold-ecg-image`: Osborn (J) waves at about 28°C, arrowed in inferior and lateral leads.
  The ECG sign is what the doctor must recognise and not mistake for STEMI.
- `h-cold-rewarm`: none, plus the lesson. The decisions are carried by the methods table, the algorithm and the case.
- `h-cold-local`: 1 photo series, `b-cold-fb-image`: one hand from day 1 to 10 months after severe frostbite. It
  teaches the single most useful point, that demarcation takes weeks and amputation waits.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| hypothermia-osborn-waves-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC11187455.1/cureus-0016-00000060644-i01.jpg | Osborn waves in accidental hypothermia on a 12-lead ECG (Figure 1) | ECG: Cureus 2024;16(5):e60644, CC BY 4.0, via PMC | 7ab1b6a812e0f889bc99c47df6298462cb60fd11874c3f11a4951f947c021769 |
| frostbite-hand-progression | https://pmc-oa-opendata.s3.amazonaws.com/PMC10863192.1/13049_2024_1184_Fig2_HTML.jpg | Progression and recovery of severe frostbite of the hand over 10 months (Figure 2) | Photo: Scand J Trauma Resusc Emerg Med 2024;32:11, CC BY 4.0, via PMC | 292bad10e279d13a8c92d46fe12562ebd4d28dee84984e2330a4d35ca7466fdf |

Licences checked in the S3 records (`PMC11187455.1.json`, `PMC10863192.1.json`): `license_code` "CC BY". Sizes
750 x 407 and 1959 x 1105. Both looked at: no face, no brand name. The ECG's figure also shows giant R waves and
premature atrial beats; the caption speaks only to the Osborn waves, which the source's own caption arrows.
Europe PMC returned 500 and 504 on 17 Dec 2026, so these were found through OpenAlex as the brief allows.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 464, pages 3630 to 3634 (whole chapter range). Original writing; guidelines named only.
- Chapter split (5 pages, so 1 topic): `cold-hypothermia-frostbite`.
- Tuning: 4 sections, 36 blocks, 8 questions (1, 2, 2, 3), 16 cards (3, 4, 4, 5), 2 pictures, 1 lesson.
  Warm-up: `q-cold-stage`, `q-cold-fb-rewarm`.
- High-altitude pulmonary and cerebral oedema are named only; they belong to the altitude chapter.

## Verify

1. Revised Swiss staging (ICAR MEDCOM, Musi et al. Resuscitation 2021): stage by consciousness, temperature ranges
   approximate; the stage labels and the "risk of arrest" column as written.
2. ERC 2021: up to 3 shocks below 30°C then hold; adrenaline withheld below 30°C and given at double intervals
   between 30 and 35°C.
3. HOPE score variables (age, sex, mechanism with asphyxia, CPR duration, potassium, temperature) and the 10% cut-off.
4. ECLS indications for HT III: systolic below 90 mmHg, ventricular arrhythmia, core below 30°C (algorithm node n3).
5. Warmed IV fluids 38 to 42°C.
6. Potassium threshold: the note avoids a number; older guidance used 12 mmol/L (8 mmol/L in avalanche, ERC 2015)
   and ERC 2021 prefers HOPE.
7. Frostbite rewarming water 37 to 39°C for about 30 minutes (WMS 2024).
8. Iloprost within 48 hours (Cauchy 2011 trial treated up to 72 h; WMS 2024 wording); FDA approval of iloprost
   (Aurlumyn) for severe frostbite, February 2024.
9. Thrombolysis within 24 hours of rewarming for deep frostbite (WMS 2024).
10. Bone scan timing days 2 to 4 for predicting amputation.
11. NDMA cold wave and frost guidelines: year (2021) and title as cited.
12. Iloprost availability in India (stated as available; check brand availability and access route).
13. Chilblains: nifedipine for severe or recurrent cases.
14. Lactate and coagulation statements (clotting normal at 37°C in the lab while the patient is coagulopathic).

## Review (reviewer agent, 17 Dec 2026)

Confirmed or fixed against sources:
- Verify 1: the revised Swiss system (Musi et al., Resuscitation 2021, ICAR MEDCOM) stages by AVPU (alert I; voice or confused II; pain or unresponsive with vital signs III; no vital signs IV), drops shivering and temperature bands, and grades risk of arrest. ERC 2025 still prints the original Swiss stages with approximate bands (35-32, 32-28, 28-24, below 24°C). Fixed: table caption names ERC 2025, HT III band now "about 28 to 24°C", and `b-cold-physiology` now describes the revised system.
- Verify 2: ERC 2025 (Resus Council UK 2025 special circumstances text): up to 3 shocks below 30°C then delay; withhold adrenaline below 30°C; 6 to 10 minute interval at 30 to 35°C. Fixed "double the interval" wording in block, question and card; all ERC 2021 citations updated to ERC 2025.
- Verify 4: ERC 2025 ECPR transfer criteria add heart rate below 45/min. Fixed in algorithm node n3 and card `c-cold-ecls-ind`.
- Verify 3: HOPE variables correct; ERC 2025 names HOPE for prognosis. The 10% cut-off is the HOPE derivation/ERC 2021 threshold, kept.
- Verify 7: WMS 2024 rewarming 37 to 39°C for about 30 min confirmed.
- Verify 8 and 9: WMS 2024 iloprost within 72 h of injury (not 48 h); tPA within 24 h. Fixed table, question, cards, summary. FDA approval of iloprost (Aurlumyn) Feb 2024 confirmed.
- Verify 10: WMS 2024 gives no fixed imaging day; imaging row reworded without "days 2 to 4".
- Verify 12: claim that iloprost is available in India removed (IV iloprost access unverified); now says access varies.
- Verify 11: NDMA cold wave and frost action plan guidelines exist; year 2021 kept.
- Pictures: both looked at; S3 `license_code` "CC BY", sha256 matches. ECG source caption: core 28.1°C, Osborn waves augmented after premature atrial beats; caption and alt correct. Frostbite figure: source says right hand, day 1 to 10 months. Fixed alt text: the residual black crust at 3 months is on the thumb tip, not the little finger.

Still uncertain: Verify 6 potassium (no number given, fine), 13, 14 left as written (standard teaching).
