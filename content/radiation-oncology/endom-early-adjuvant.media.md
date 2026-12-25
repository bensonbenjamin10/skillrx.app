# Media plan: endom-early-adjuvant (topic 2 of 3, Perez & Brady 8e chapter 77, Endometrial Cancer)

## Coverage map

The chapter-wide coverage map is in endom-staging-molecular.media.md. This topic teaches: the stage I-II RT trials (PORTEC-1, GOG 99, ASTEC/EN.5, Sorbe 2009, PORTEC-2, Sorbe 2012), salvage of vaginal relapse, RT recommendations by risk (rebuilt from ESGO 2021 and NCCN; the book's table 77.5 is not reproduced), GOG 249, early serous/clear cell, cervical involvement, VBT technique, schedules and toxicity. Added beyond the 8e text: PORTEC-2 10-year/molecular analysis, PORTEC-4a (Lancet Oncol 2026), RAINBO, PORTEC-3 molecular, ESGO 2021 risk-group treatment.

## Media per section

1 picture placed (reviewer, 21 Dec 2026):
- `h-ea-vbt`: b-ea-cyl-image, sagittal CT vaginal cuff HDR plan with 5 mm rind and 700/1050 cGy isodoses (Cancers 2025, CC BY).
- `h-ea-vbt-trials`, `h-ea-trials`, `h-ea-mol`, `h-ea-recs`: none; tables and algorithm carry them.
- Active lesson candidate (not written; chapter allows at most one): VBT EQD2 and surface-dose calculation.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| endom-vcb-cylinder-plan | https://pmc-oa-opendata.s3.amazonaws.com/PMC12427286.1/cancers-17-02751-g001.jpg | Vaginal cuff HDR brachytherapy planning on CT: target rind, organ contours, cylinder reconstruction and isodose plan (Figure 1) | Figure: Cancers (Basel) 2025;17(17):2751, CC BY 4.0, via PMC | 38ecfcac9d73b2d31fc0cd363bca2088f41c820079b20a772f54836e87e620ef |

## Verify

1. PORTEC-1: 715 pts, 46 Gy/23, 5-y LRR 14% vs 4%, OS 85% vs 81%, complications about 25% vs 6%; HIR LRR near 20% without RT.
2. GOG 99: about 392 eligible (8e text says 190: likely misprint), 50.4 Gy, 2-y recurrence 12% vs 3%, HIR 26% vs 6%, 4-y OS 86% vs 92%.
3. ASTEC/EN.5: 905 pts, isolated vaginal/pelvic 6.1% vs 3.2%, OS 84% both (8e prints P = .2; published P = 0.02).
4. PORTEC-2 5-year (Nout, Lancet 2010): vaginal 1.8% vs 1.6%, pelvic 3.8% vs 0.5%. The 8e text quotes 3-year figures (0.9 vs 1.9; 3.5 vs 0.6); the published 5-year primary analysis is used here.
5. PORTEC-2 eligibility as stated (age >60 with IC G1-2 or IB G3; IIA except G3 >50%).
6. PORTEC-2 7-year QoL figures (faecal leakage 10.6 vs 1.8%, urgency 23.3 vs 6.6%; 8e text) restated as "about one in ten" and "about a quarter".
7. PORTEC-4a (van den Heerik, Lancet Oncol 2026): 564 pts, 2:1, vaginal recurrence 4.5% vs 1.6%, HR 2.71, margin 7%; checked against ASCO Post summary 12 Jan 2026. Profile definitions (favourable = POLEmut or CTNNB1-wt NSMP; intermediate = MMRd or CTNNB1-mutant NSMP; unfavourable = p53abn, substantial LVSI, L1CAM) from memory of the protocol (Wortman, IJGC 2018); check, and check whether "stage I-II" eligibility wording is exact.
8. RAINBO arms (RED olaparib, GREEN durvalumab, ORANGE progestin de-escalation, BLUE POLE de-escalation): from memory; check eligibility stages.
9. GOG 249 (Randall JCO 2019): 601 pts, 5-y RFS 0.76 vs 0.76; nodal recurrence about 9% vs 4%. The 8e text quotes 3-year RFS 82% both.
10. Sorbe 2012 numbers (527; pelvic 5.3% vs 0.4%) from 8e text.
11. ABS 2012 schedules (7x3 @5 mm, 5.5x4 @5 mm, 6x5 surface; boosts 5.5x2 @5 mm or 4-6 Gy x2-3 surface).
12. Surface:5 mm dose ratio of about 1.4-1.5 for a 3 cm cylinder: estimated, check with a TG-43 plan.
13. ESGO HIR recommendations wording (VBT for pN0; EBRT for pNx with substantial LVSI; chemo considered for high grade + substantial LVSI).
14. ASTRO 2023 endometrial guideline named in source.guidelines; not quoted.

## Reviewer check (21 Dec 2026, independent reviewer)

- 7 PORTEC-4a: confirmed from the Lancet Oncol 2026 abstract (Europe PMC). Favourable = POLEmut or NSMP CTNNB1-wildtype; intermediate = MMRd or NSMP CTNNB1-mutant; unfavourable = p53abn, substantial LVSI or L1CAM. Eligibility from the protocol paper (IJGC 2020, PMC7788476): IA G3 with invasion; IB G1-2 with age >=60 and/or LVSI; IB G3 without LVSI; stage II microscopic G1. Profile arm 46/40/14%; vaginal relapse 4.5 vs 1.6%, HR 2.71, margin 7%, upper bound 5.3%. Toxicity/QoL report (Br J Cancer 2026) added; "awaited" removed.
- PORTEC-1/2 molecular response to RT (Horeweg JCO 2023, PMC10522107) added to b-ea-mol-rationale.
- 8 RAINBO: corrected from the programme paper (IJGC 2023, PMC9811074): RED invasive I-III, olaparib 2 y; GREEN stage II with LVSI or III, durvalumab 1 y; ORANGE ER+ stage II with LVSI or III (not "low-grade"); BLUE stage I-III phase II, no treatment or RT alone for higher risk (was "no chemotherapy").
- 11 ABS 2012 schedules: 7 x 3 and 5.5 x 4 at 5 mm and 8.8 x 4 at the surface confirmed (Li, JACMP 2016, PMC5874121, citing ABS). "6 Gy x 5 at the surface" could not be confirmed: replaced by 8.8 x 4; boost row reduced to "2-3 fractions of about 4-6 Gy" (8e text: 4-5 Gy per fraction with EBRT); EQD2 range corrected from 13-22 to about 9-24 Gy. q-ea-depth and c-ea-sched now use 8.8 x 4.
- 12 Surface:5 mm ratio: about 1.5 for a 3 cm cylinder at mid-length (Li 2016: ~10.x Gy surface for 7 Gy at 5 mm, 5 cm length), 1.5-1.7 across 2.5-3.5 cm cylinders (Rep Pract Oncol Radiother 2024, PMC11664800: 7 x 3 at 5 mm gives 32-36 Gy at the surface). Text changed from 1.4-1.5 to about 1.5 (1.5-1.7); the placed picture shows the 150% line on the surface.
- PORTEC-1 OS wording made explicit (81% RT vs 85% observation).
- Coverage added from the chapter: tailored VBT length (3.5-7 cm), cylinder under 3 cm needs more fractions, slower vault healing after laparoscopic/robotic surgery, VBT not in the chemotherapy week. b-ea-boost merged into b-ea-planning to stay at 50 blocks.
- 13 ESGO: 2025 update named in source.guidelines and the recs table (see topic 1 Verify 11).
- 1-6, 9, 10 match the 8e text or primary papers (GOG 249 5-y RFS 76% both; 8e quotes 3-y 82%).
