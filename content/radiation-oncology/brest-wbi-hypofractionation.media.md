# Media plan: brest-wbi-hypofractionation (topic 2 of 4, chapter 62 Breast Cancer: Early Stage, Perez & Brady 8e)

## Coverage map

The full chapter-62 coverage map is in brest-bct-evidence.media.md. This topic teaches: hypofractionated whole-breast irradiation (START A/B, Ontario, ASTRO 2011 and 2018, FAST, FAST-Forward with its 10-year results), HYPORT-Adjuvant, dose and fractionation, radiation beams, boost (EORTC, Lyon) and boost techniques (clips, cavity scores), treatment position, treatment volume, tangent alignment and CLD, 3D-CRT/IMRT trials, heart dose and DIBH.

One line per level-1 section. 1 picture placed. This topic holds the chapter's one active lesson (`b-wbi-lesson`, prescribing and checking a whole-breast course: schedule, boost, heart-sparing workflow, plan review; 4 steps, 7 minutes).

- `h-wbi-dose`: none. The trials table carries it; the radiobiology is cross-referred to rb-altered-fractionation (Hall), not repeated.
- `h-wbi-boost`: none placed. Wanted later: an electron boost set-up or a CT with clipped cavity and boost PTV (no CC BY figure found within the cap).
- `h-wbi-plan`: one picture. `b-wbi-dibh-image`, after `b-wbi-heart`: axial dose distributions in breath-hold and free breathing showing the heart leaving the tangents. The active lesson is also here.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| breast-dibh-vs-fb-dose | https://pmc-oa-opendata.s3.amazonaws.com/PMC13724562.1/fonc-16-1917416-g003.webp | Axial dose distribution for left breast radiotherapy in deep inspiration breath-hold and free breathing (Figure 3) | Dose plan: Front Oncol 2026;16:1917416, CC BY 4.0, via PMC | 4fa811f5f346aeeca2294a6ef51ee46996567fed0b2d79d94ea0c7daa8e1787a |

## Drafting notes (builder, 21 Dec 2026)

- Source: Perez & Brady 8e chapter 62 (hypofractionation, ASTRO 2018 summary, boost trials, technique, cardiac sections). Own words. HYPORT, HYPORT-Adjuvant, RTOG 1005, IMPORT HIGH, RCR 2022 consensus added from knowledge and web checks (HYPORT-Adjuvant protocol, Trials 2020, PMC7526182; QoL report 2026).
- Coverage checked: conventional fractionation, START A and B, Ontario, FAST, FAST-Forward, ASTRO 2011 vs 2018, RCR 2022, NCCN schedules, HYPORT and HYPORT-Adjuvant, EORTC boost (20-year), Lyon, ASTRO boost indications and dose, SIB (RTOG 1005, IMPORT HIGH), boost technique and clips, positioning, ESTRO CTV, tangents, homogeneity and IMRT trials, CLD, Darby 2013, DIBH, FAST-Forward OAR constraints.

## Verify

1. START B 10-year locoregional relapse 4.3% (40 Gy) vs 5.5% (50 Gy); n 2,215.
2. Ontario 10-year local recurrence 6.2% vs 6.7%.
3. FAST-Forward 5-year IBTR 2.1% / 1.7% / 1.4%; 4,110 randomised. Reviewer added 10-year results (Brunt, Lancet Oncol 2026): IBTR 3.6% / 2.9% / 2.1%; moderate or marked clinician-assessed late effects 13.1% / 19.3% / 14.4%; nodal substudy 469 women, 5-year control consistent, not powered.
4. FAST 28.5 Gy and 30 Gy weekly arms; 30 Gy more toxic.
5. RCR 2022 consensus recommends 26 Gy/5 for breast/chest wall without nodes.
6. NCCN wording on 26 Gy/5 and weekly schedules.
7. HYPORT: corrected by reviewer. HYPORT and HYPORT-B were palliative phase I/II studies in inoperable locally advanced cancer (35 Gy/10; 26 Gy/5 with SIB to 32 Gy; 58 treated; IJROBP 2023), not an adjuvant phase II. HYPORT-Adjuvant (NCT03788213; protocol Trials 2020, PMC7526182; registry record checked): 2,100 planned, 40 Gy/15 + SIB 8 Gy vs 26 Gy/5 + SIB 6 Gy (or sequential 12 Gy/4 in both), SCF for N+ or post-NACT, IMN/axilla per institution, primary end point 5-year LRR (not yet reported). Interim (Radiother Oncol 2022, 271 patients): grade 3 dermatitis 1.1%, none with SIB, QA met. The builder's per-arm grade 2 dermatitis figures (2.2% vs 9.6%) could not be traced to a primary source and were removed. QoL report (Radiother Oncol 2026): 2,173 evaluable, 69.4% RNI, global QoL at 18 months equal (71.75 vs 71.80).
8. EORTC 22881 20-year: IBTR 16.4% vs 12.0%; 40 or under about 36% vs 24%; severe fibrosis 1.8% vs 5.2%.
9. RTOG 1005 and IMPORT HIGH SIB doses (48 Gy/15; IMPORT HIGH 53 Gy arm more induration).
10. FAST-Forward OAR constraints, checked against the protocol (v5.2, section 12.3) and the ICR planning pack: 40 Gy/15 lung V12 Gy under 15%, heart V2 Gy under 30% and **V10 Gy** under 5% (the draft said V13: corrected); 26 Gy/5 lung V8 Gy under 15%, heart V1.5 Gy under 30%, V7 Gy under 5%. Constraints exclude boost and nodal dose; heart dose otherwise as low as possible.
11. CLD 1.5 / 2.5 / 3.5 cm gives about 6 / 16 / 26% lung (Bornstein, per the chapter).
12. IMRT trials: Pignol (358, moist desquamation) and Donovan (306, photographic change).
13. "DIBH roughly halves mean heart dose" (approximate teaching figure).

## Reviewer checks (21 Dec 2026, a different agent)

- Confirmed against the chapter: START A/B design and numbers, Ontario (42.5/16, separation over 25 cm excluded), ASTRO 2011 and 2018 statements, EORTC boost (5,318; 16 Gy/8), Lyon 10 Gy, electron boost 9 to 16 MeV with 2 to 3 cm margin, six clips, CLD 1.5/2.5/3.5 cm to 6/16/26%, Pignol (358) and Donovan (306), Darby 7.4% per Gy.
- Pictures: DIBH figure downloaded from S3 and viewed; matches caption; no faces or brands.
- Originality: no copied sentence, table or caption.
