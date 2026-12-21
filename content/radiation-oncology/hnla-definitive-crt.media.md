# Media plan: hnla-definitive-crt (topic 1 of 3, chapter 46 Locally Advanced Squamous Carcinoma of the Head and Neck, Perez & Brady 8e)

One line per level-1 section. 1 picture placed.

- `h-hnla-why`: none. Meta-analysis numbers; the timing table carries it.
- `h-hnla-gray`: none. Trial table and the repopulation arithmetic carry it.
- `h-hnla-rx`: `b-hnla-dose-image`, oropharyngeal IMRT colour-wash dose at three thresholds, showing a simultaneous integrated boost.
- `h-hnla-volumes`: none placed. Wanted later: a CC BY axial CT contouring atlas figure of neck levels II to IV (Grégoire 2014 style).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| hn-oropharynx-imrt-colourwash | https://pmc-oa-opendata.s3.amazonaws.com/PMC8817487.1/13014_2022_1991_Fig2_HTML.jpg | Colour wash dose distributions in an oropharyngeal cancer IMRT plan (Figure 2) | Plan: Radiat Oncol 2022;17:24, CC BY 4.0, via PMC | 91ea44bca0a5615cd6a44c8dda6ed2c32889063e66ee655833a4173228bdf77c |

## Drafting notes (builder, 21 Dec 2026)

- Source: Perez & Brady 8e chapter 46 (licensed text read once; own words and own tables). Guidelines newer than the book decide numbers.
- Coverage checked: MARCH (2006, 2017), MACH-NC (2009, 2021), concurrent vs induction vs adjuvant, NCOG vs EORTC bleomycin, Princess Margaret split course, Spanish 5-FU trial, Kasibhatla 2007, Lee and Eisbruch 2009, Duke 1998, German 95-06, Jeremic 2000, FNCLCC-GORTEC, RTOG 0129, cumulative cisplatin 200 mg/m², NCCN schedules, DAHANCA 6 and 7, RTOG 9003, BED, Grégoire 2014 and 2018, Biau 2019, QUANTEC, TMC IMRT vs 3D-CRT (Gupta 2012).
- The chapter itself does not cover target volumes or constraints; those come from the named guidelines.

## Verify

1. MARCH 2017: 33 trials, about 11,400 patients, 3.1% at 5 years and 1.2% at 10 years (book numbers); hyperfractionation largest benefit (8.1% at 5 years in the update; number left out of the note).
2. MACH-NC 2021: 107 trials, 19,805 patients, 6.5% at 5 years, 3.6% at 10 years; "little gain over 70".
3. Kasibhatla 2007 (10 to 12 Gy) and Lee and Eisbruch 2009 (8 Gy).
4. Duke 1998: locoregional control 70% vs 44% (book table); survival numbers left out (published 3-year OS 55% vs 34%).
5. Jeremic 2000: 5-year OS 46% vs 25%.
6. RTOG 0129: 743 patients, 8-year OS 48% both; 69% received three cycles.
7. NCCN: high-dose cisplatin category 1; elective dose 44 to 50 Gy (2 Gy) or 54 to 63 Gy (1.6 to 1.8 Gy); SIB intermediate 60 to 63 Gy.
8. Grégoire 2018: 5 mm plus 5 mm CTV-P concept; Grégoire 2014 levels I to X; Biau 2019 level selection rules (node-negative II to IV with VIIa for pharynx; node-positive add IB, V, VIIb).
9. QUANTEC: cord 50 Gy, brainstem 54 Gy (59 Gy small volume), parotid 25/20 Gy, constrictors under 50 Gy, larynx mean under 44 Gy, cochlea 45 Gy or less.
10. Gupta T 2012 (TMC): IMRT reduced grade 2 or worse xerostomia with similar control.
11. ICMR consensus document for head and neck cancers: title and year to confirm.
