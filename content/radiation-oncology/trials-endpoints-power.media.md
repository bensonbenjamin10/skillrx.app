# Media plan: trials-endpoints-power (topic 2 of 3, chapter 14 Methodology of Clinical Trials, Perez & Brady 8e, PDF pages 1200-1294)

Coverage map for the whole chapter: see trials-phases-designs.media.md.

## Media per section

- `h-te-endpoints`: none placed. Wanted later: a drawn RECIST 1.1 diagram (sum of diameters, 30% and 20% lines) (to draw).
- `h-te-random`: none; the methods table carries it.
- `h-te-power`: none; the events table carries it. Wanted later: a drawn curve of events needed against HR (to draw).
- `h-te-interim`: none placed. Wanted later: a drawn chart of O'Brien-Fleming vs Pocock boundaries across five looks (to draw).
- `h-te-ni`: none placed. Wanted later: a drawn confidence-interval diagram against a margin (the five cases in b-te-ci) (to draw; the classic Piaggio figure is not CC BY).

## Drafting notes (builder, 22 Dec 2026)

- Own words; calculations done by me: two-proportion sample sizes (50 vs 60%: 387 per arm; 50 vs 55%: about 1,565 per arm) and Schoenfeld events (z 1.96 and 0.8416 or 1.2816; HR 0.5: 65.3 and 87.5; 0.67: 196 and 262; 0.75: 379 and 508; 0.80: 631 and 844), precision n = 1.96² x 0.25 / E² (E 0.10: 96; 0.15: 43).
- Cross-refers anal-staging-chemoradiation (RTOG 87-04) and trials-phases-designs by exact title.

## Verify

1. RECIST 1.1 thresholds: 5 targets, 2 per organ, node target 15 mm short axis, CR nodes under 10 mm, PR 30%, PD 20% from nadir and 5 mm.
2. ICECaP (Xie, JCO 2017) MFS surrogate for OS in localised prostate cancer; CTNeoBC (Cortazar, Lancet 2014) pCR weak trial-level surrogate.
3. Five uncorrected looks give about 14% overall type I error; Pocock nominal about 0.016 for five looks.
4. Unequal 2:1 allocation costs about 12% more patients.
5. CHHiP margin HR 1.208; 60 Gy HR 0.84 (90% CI 0.68-1.03); 57 Gy HR 1.20 (90% CI 0.99-1.46).
6. RTOG 0415 margin HR 1.52; DFS HR 0.85 (95% CI 0.64-1.14).
7. FAST-Forward margin 1.6 percentage points at 5 years; 5-year IBTR 2.1% (40 Gy) vs 1.4% (26 Gy). Note: brest-wbi-hypofractionation b-wbi-trials says "10-year in-breast recurrence 2.1% vs 3.6% with 40 Gy", which looks garbled; its owner should check.
8. PROSPECT margin HR 1.29; HR 0.92 (90.2% CI 0.74-1.14).
9. Bassler (JAMA 2010) truncated trials overestimate effects.
10. HYPORT-Adjuvant described as a phase III comparison of 26/5 vs 40/15 with nodes allowed; its NI design and margin not stated (not confirmed).

## Review (independent reviewer, 22 Dec 2026)

Every number recalculated: two-proportion sizes 387 and 1,565 per arm; Schoenfeld events table; 2:1 allocation 9/8 = 12.5% more; precision n 96 and 43; five uncorrected looks about 14%; Pocock 0.016. All correct.
- Verify 5 confirmed (Dearnaley, Lancet Oncol 2016, PMC4961874): critical HR 1.208; 60 Gy HR 0.84 (90% CI 0.68-1.03); 57 Gy HR 1.20 (0.99-1.46); HRs reported with two-sided 90% CIs.
- Verify 7 confirmed (Murray Brunt, Lancet 2020, PMC7262592): margin 1.6 percentage points over an assumed 2% 5-year rate with 40 Gy (critical HR 1.81); 5-year IBTR 2.1% / 1.7% / 1.4%. 10-year (Brunt, Lancet Oncol 2026): 3.6% (40 Gy), 2.9% (27 Gy), 2.1% (26 Gy). The brest-wbi-hypofractionation trial-table row was reworded to name all three arms (one edit, r-ft-ff); its other 10-year mentions were already correct.
- Verify 6 and 8 agree with the published abstracts as recalled; not re-fetched.
- Fixed b-te-inflate: crossover inflation is division by (1 minus the crossover fraction) squared (10% crossover: about 23% more patients); the earlier wording was ambiguous.
