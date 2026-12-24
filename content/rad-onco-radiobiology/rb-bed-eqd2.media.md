# Media plan: rb-bed-eqd2 (topic 2 of 3, chapter 900 Time, Dose, and Fractionation in Radiotherapy, Hall & Giaccia 8e, provisional)

One line per level-1 section. No picture placed (a calculation topic). This topic holds the chapter's one active lesson (`b-rb-gap-lesson`, correcting a 3-fraction gap in week 3 of 70 Gy in 35 for oropharyngeal cancer: does it matter, cost in days and EQD2, RCR order, the late-tissue cost of 2.3 Gy fractions, the catch-up plan; 5 steps, 8 minutes).

- `h-rb-bed`: none; the EQD2 table and worked example carry the arithmetic. Wanted later: own drawing of BED and EQD2 against dose per fraction for α/β 10 and 3.
- `h-rb-apply`: none. Wanted later: own diagram of summing EBRT and HDR EQD2 for target and organs.
- `h-rb-time`: the active lesson is the media here. Wanted later: own redrawing of the Withers "hockey stick" (TCD50 against overall time; flat to about 4 weeks then rising), drawn from the published data, not copied.

## Drafting notes (builder, 19 Dec 2026)

- Source: Hall & Giaccia 8e, chapter 900 (provisional). Own words. Every EQD2 and BED value was computed with the formulas in the note (script in /tmp/build-rb, values rounded to 0.1 Gy): 40/15 = 42.2 (α/β 10) and 45.3 (α/β 3); 26/5 = 32.9 and 42.6; 60/20 = 65.0 and 72.0; 36.25/5 = 52.1 and 74.3; 30/10 = 32.5 and 36.0; 20/5 = 23.3 and 28.0; 8/1 = 12.0 and 17.6; 54/3 = 126.0 and 226.8. Lesson: 46 Gy in 20 × 2.3 Gy = 47.2 (α/β 10) and 48.8 (α/β 3). Cervix example: 45/25 = 44.3 (α/β 10), 43.2 (α/β 3); 7 Gy × 4 = 39.7; 8 Gy × 3 = 36.0.

## Verify

1. Barendsen 1982 (extrapolated tolerance dose) and Fowler 1989 (Br J Radiol 62:679-94) as BED origins.
2. Nieder C et al. Int J Radiat Oncol Biol Phys 2006: cumulative cord BED at most 135.5 Gy2, each course at most 98 Gy2, interval at least 6 months.
3. Withers HR et al. Acta Oncol 1988;27:131-46: onset about 4 weeks (Tk 21 to 28 days), about 0.6 Gy per day.
4. Dprolif 0.6 to 0.9 Gy per day for head and neck (Withers; Fowler; the RCR 2019 guidance's own figure should be checked).
5. Head and neck: about 1% local control per day (Fowler and Lindstrom 1992 review); check wording.
6. Cervix: 0.5 to 1% pelvic control per day beyond about 56 days (Fyles 1992 Radiother Oncol 25:273-9; Petereit 1995 IJROBP 32:1301-7); EMBRACE II overall time aim 50 days.
7. RCR 2019 (4th ed.) categories and order of preference for compensation; whether category 1 allows up to 2 days' prolongation (left out of the note).
8. IAEA-ACC (Overgaard J et al. Lancet Oncol 2010;11:553-60): six vs five fractions a week improved locoregional control; check that Indian centres took part (the note says only "low- and middle-income countries").
9. Dale RG. Br J Radiol 1985;58:515-28 (incomplete repair).

## Reviewer check (independent reviewer, 19 Dec 2026)

- All EQD2/BED values, the worked example (44.8 Gy at α/β 3.5; 77.1 Gy prostate), cervix sums (83.9 Gy; 80.3 Gy for 8 Gy × 3) and the lesson (5 calendar days; 47.2 and 48.8 Gy; Saturday plus two BID days) recomputed: correct.
- Nieder 2006 (osti 20850269): ≤135.5 Gy2 cumulative, ≤98 Gy2 per course, interval ≥6 months. Confirmed.
- RCR 2019 4th ed. (BFCO(19)1): category 1 (H&N, cervix, NSCLC, SCLC, oesophageal and anal squamous) no more than 2 days' prolongation; Appendix B lists weekend, twice daily (≥6 h), larger fractions, then extension; working K = 0.9 Gy BED10/day after 28 days. Fixed: the note had credited RCR with "0.6 to 0.9 Gy per day" as EQD2; now Withers 0.6 Gy (EQD2) and RCR 0.9 Gy BED10 (about 0.75 Gy EQD2), and the lesson uses 3.8 Gy EQD2 for the RCR value. Category 1 2-day rule added.
- Fixed: H&N "about 1% per day" now 1 to 2% (Fowler and Lindstrom review median about 14% per week, PMC4597087); cervix now 0.7 to 1% per day (Fyles 1992: 1% beyond 30 days; Petereit 1995: 0.7% beyond 55 days); the old "beyond 56 days" threshold was wrong for Fyles.
- EMBRACE II (Pötter 2018, PMC5862686): maximum OTT 50 days; CTV-HR D90 aim >90 Gy, limit >85 Gy. Confirmed; consistent with cx-treatment-chemoradiation and cx-brachytherapy.
- IAEA-ACC: 908 patients from Asia, Europe, Middle East, Africa, South America; 5-year LRC 42% vs 30%. Note wording ("low- and middle-income countries") kept.
- Fixed: q-rb-sum distractor D (96 Gy is α/β 3 for both parts); q-rb-eqd2 reference QUANTEC replaced with RCR 2019; lesson step 4 wording on repopulation.
