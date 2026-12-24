# Media plan: rb-altered-fractionation (topic 3 of 3, chapter 900 Time, Dose, and Fractionation in Radiotherapy, Hall & Giaccia 8e, provisional)

One line per level-1 section. 1 picture placed. No active lesson (the chapter's lesson is in rb-bed-eqd2).

- `h-rb-hyperacc`: none placed; the trials table carries it. Wanted later: own timeline diagram of the RTOG 9003 four arms and CHART against a 7-week course.
- `h-rb-hypo`: one picture. `b-rb-prostate-iso-image`, after `b-rb-breast`: LQ isoeffect curve for 90% control in high-risk prostate cancer (dose per fraction against number of fractions) with trial schedules marked. Kind diagram, with longDescription.
- `h-rb-sbrt`: none placed. Wanted later: own drawing of LQ vs universal survival curve diverging above about 8 to 10 Gy.
- `h-rb-india`: none; text only.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| rb-prostate-isoeffect-curve | https://pmc-oa-opendata.s3.amazonaws.com/PMC10377316.1/cancers-15-03659-g003.jpg | Modelled dose per fraction against number of fractions for 90% control in high-risk prostate cancer (Figure 3) | Figure: Cancers (Basel) 2023;15(14):3659, CC BY 4.0, via PMC | 36fcefab9bb2d4568eae6c2d05085c6ab0aad9f4e18f627cbce186769598a382 |

Picture checks (builder): licence_code "CC BY" in the S3 .json; 770 × 476 px; looked at: a line graph with axis labels and circles, no brand or face. The paper's own α/β estimate is not quoted in the note.

## Drafting notes (builder, 19 Dec 2026)

- Source: Hall & Giaccia 8e, chapter 900 (provisional). Own words. BED values in the SBRT table computed with LQ: 54/3 = 151.2, 48/4 = 105.6, 50/5 = 100.0, 60/8 = 105.0 Gy10. PACE-B check: 36.25/5 = 90.6 Gy EQD2 at α/β 1.5, 74.3 at α/β 3.

## Verify

1. RTOG 9003 (Fu 2000 IJROBP 48:7-16; Beitler 2014 IJROBP 89:13-20): arms and doses; "over 1,000 patients"; concomitant boost in the last 12 treatment days; long-term survival benefit for hyperfractionation only.
2. DAHANCA 6&7 (Overgaard, Lancet 2003): 5-year locoregional control 70% vs 60%.
3. CHART: Saunders Lancet 1997 (NSCLC 2-year 29% vs 20%); Dische Radiother Oncol 1997 (head and neck, no difference).
4. MARCH (Bourhis, Lancet 2006): 15 trials; 3.4% absolute survival gain at 5 years; about 8% with hyperfractionation.
5. RTOG 0129 (Nguyen-Tan JCO 2014): no survival difference.
6. EORTC accelerated trial (Horiot 1997): 72 Gy in 5 weeks, excess late toxicity; check schedule wording.
7. Intergroup 0096 (Turrisi NEJM 1999): 5-year 26% vs 16%. CONVERT (Faivre-Finn Lancet Oncol 2017): 2-year 56% vs 51%; oesophagitis similar.
8. START A/B 10-year (Haviland 2013): START B local-regional relapse 4.3% vs 5.5%.
9. FAST-Forward (Murray Brunt 2020): 5-year IBTR 2.1% (40 Gy), 1.7% (27 Gy), 1.4% (26 Gy); 27 Gy more normal tissue effects. FAST trial 30 Gy and 28.5 Gy once weekly.
10. CHHiP 5-year 88.3%, 90.6%, 85.9%. HYPO-RT-PC (Widmark, Lancet 2019) 42.7 Gy in 7, 84% both. PACE-B (NEJM 2024) 95.8% vs 90.3%; comparator 78/39 or 62/20; no ADT.
11. Garcia-Barros 2003 (Science) endothelial apoptosis; the "8 to 10 Gy" threshold wording.
12. Onishi 2004 (Cancer 101:1623-31) BED10 at least 100 Gy; RTOG 0236 (Timmerman JAMA 2010) 3-year primary control 97.6%; RTOG 0813 five-fraction range for central tumours.
13. RTOG 9005 (Shaw 2000): 24, 18, 15 Gy by diameter.
14. India: RTOG 9714 (Hartsell JNCI 2005) retreatment 18% vs 9%; Roa 2004 and 2015 (40/15 and 25/5 in elderly GBM); TMC HYPORT-Adjuvant design (26 Gy in 5 vs 40 Gy in 15, nodal irradiation included) and current status; ABS 2012 HDR schedules 7 Gy × 4 and 9 Gy × 2.

## Reviewer check (independent reviewer, 19 Dec 2026)

- Confirmed from memory of the primary papers and recalculated: RTOG 9003 arms and AFX-S 67.2 Gy; DAHANCA 6&7 70% vs 60%; CHART 29% vs 20%; MARCH 3.4% and about 8%; Intergroup 0096 26% vs 16%; CONVERT 56% vs 51%; START B 4.3% vs 5.5%; FAST-Forward 5-year 2.1/1.7/1.4%; CHHiP 88.3/90.6/85.9% (PMC4961874); HYPO-RT-PC 84%; PACE-B 95.8% vs 90.3%; RTOG 9005 24/18/15 Gy; RTOG 9714 18% vs 9%; SBRT BED table 151.2/105.6/100/105.
- Added: FAST-Forward 10-year (Lancet Oncol 2026, via ASCO Post): IBTR 2.1% (26 Gy) vs 3.6% (40 Gy).
- Fixed: PACE-B first author is van As; RTOG 0236 prescription was 60 Gy in 3 without heterogeneity correction (reported as 54 Gy); RTOG 0813 tested 10 to 12 Gy × 5 only (8 fractions is from other series); ABS 2012 lists 7 Gy × 4 after 45 Gy but not 9 Gy × 2 (removed; 9 Gy × 2 reaches only about 73 Gy EQD2, cx-brachytherapy).
- HYPORT-Adjuvant: 2,173 evaluable, 69% nodal RT; acute toxicity and 18-month QoL similar; control results awaited (2026). Note updated.
- Picture: downloaded, sha256 and 770 × 476 match; licence CC BY. Article text (PMC10377316 Figure 3) says the circles are RT+ADT high-risk schedules lying below the TCP 0.9 curve; caption, alt and longDescription said "close to the curve" and "trial schedules" and were corrected.
- Not independently re-searched (left as written, standard figures): Horiot 1997 wording, Garcia-Barros 2003, Onishi 2004.
