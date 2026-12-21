# Media plan: prostlr-ebrt-sbrt (topic 3 of 3, chapter 72 Low-Risk Prostate Cancer, Perez & Brady 8e)

Coverage map for the whole chapter: see prostlr-surveillance.media.md. No active lesson (the chapter's one lesson is in prostlr-brachytherapy).

## Media per section

- `h-plre-dose`: none. Trials table.
- `h-plre-sbrt`: none placed. Wanted later: an SBRT prostate dose-wash with urethra sparing (CC BY).
- `h-plre-plan`: none placed. Wanted later: axial and sagittal CT/MRI with prostate CTV, PTV and fiducials; a GUD/apex contouring figure (the chapter's McLaughlin figures are not CC BY).
- `h-plre-tox`: 1 picture, `b-plre-spacer-image` (gel and balloon spacers on T2 MRI).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| prostate-rectal-spacers-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13214214.1/12894_2026_2139_Fig1_HTML.jpg | Hyaluronic acid gel and balloon rectal spacers on axial T2 MRI (Figure 1) | Scan: BMC Urol 2026;26:127, CC BY 4.0, via PMC | 7dfa58100e70cc606ba7de2e57f29d801a8341b610dc33e83c0f948f9a2c52e3 |

Licence checked in PMC13214214.1.json: CC BY. 794 x 330 px. Product names appear only in the source caption, not in the image; our caption names the spacer types, not brands.

## Verify

1. MD Anderson (Kuban 2008) low-risk 78 vs 70 Gy: 88% vs 63%; grade 2+ GI 26% vs 13%.
2. PROG 95-09 low-risk subgroup 10-year ASTRO failure 28.2% vs 7.1%.
3. RTOG 0415 (Lee 2016): ~1,100 low-risk men, 5-year DFS 85.3% vs 86.3%; late grade 2 GI/GU HR about 1.5-1.6.
4. CHHiP 5-year BCR-free 88.3% (74/37), 90.6% (60/20), 85.9% (57/19); ~15% low risk; 97% had short ADT.
5. PROFIT 1,206 men; HYPRO 820 men, 64.6 Gy/19.
6. ASTRO/ASCO/AUA 2018 recommendation strength for moderate hypofractionation in low risk (strong) and ultrahypofractionation (conditional).
7. PACE-B (van As, NEJM 2024): 874 randomised; 5-year freedom from biochemical/clinical failure 95.8% vs 94.6%; late RTOG grade 2+ GU 26.9% vs 18.3%, GI 10.7% vs 10.2%; control arms 78/39 or 62/20. The chapter prints "78 Gy in 29 fractions" (misprint for 39) and "884" patients.
8. PACE-B SBRT dose: 36.25 Gy in 5 to PTV with 40 Gy to CTV; rectal V36 Gy <1 cm³ (protocol).
9. HYPO-RT-PC (Widmark 2019): 1,200 men, 42.7 Gy/7, 84% FFS both arms.
10. PACE-A: 123 men; pad use 46.7% vs 4.5% at 2 years; EPIC bowel 88.7 vs 97.3; sexual bother 57.7 vs 29.3.
11. MIRAGE (Kishan, JAMA Oncol 2023): 156 randomised; acute grade 2+ GU 24.4% vs 43.4%, GI 0% vs 10.5%. The chapter prints 178 patients and GI 29.5% vs 44.7%; primary publication used and the difference stated in the note.
12. ESTRO-ACROP 2018 (Salembier): low-risk CTV prostate only; intermediate +1 cm SV; high +2 cm. Chapter: proximal 1.5 cm SV for low risk; both stated.
13. PTV margins (8-10 mm, 5 mm posterior without IGRT; 5-6 mm with daily IGRT; 3-5 mm SBRT) as in the chapter.
14. CT vs MRI prostate volume (30-40% larger on CT; Roach, Rasch).
15. QUANTEC bladder V80 ≤15% (prost-risk-definitive uses the same); the chapter prints "V80 less than 5%" for QUANTEC and lists NRG GU010 bladder limits; check GU010 values before adding them.
16. Penile bulb QUANTEC: mean to 95% <50 Gy, D70 ≤70 Gy, D90 ≤50 Gy.
17. MSKCC IMRT vs 3D late grade 2+ rectal 13% vs 5%.
18. Mariados 2015 spacer: rectal V70 12.4% vs 3.3%; 3-year grade 2+ rectal 5.7% vs 0%; hyaluronic acid spacer randomised trial (14% vs 3% in the chapter).
19. EBRT PSA nadir at about 2-3 years without ADT.
20. Alternate-day SBRT and less rectal toxicity (King, Stanford, early series).

## Drafting notes (builder, 21 Dec 2026)

Same source handling as topic 1.

## Reviewer check (independent reviewer, 21 Dec 2026)

Read Perez 8e ch 72 once (Drive ch072; tool copy deleted). Originality: automated 6-word overlap and sentence-similarity scan against the chapter found only shared facts and generic phrases; no copied sentences, tables or captions.

- 7 confirmed: PACE-B (van As, NEJM 2024; ASCO Post summary) 874 randomised (433 SBRT, 441 control), 9.3% low and 90.7% favourable intermediate risk, no ADT; 5-year 95.8% vs 94.6%; 5-year cumulative late RTOG grade 2+ GU 26.9% vs 18.3% (P <0.001), GI 10.7% vs 10.2%. The chapter's "8.5% vs 5.9%" GU figure and 2-year 3% vs 2% are different measures (prevalence at a time point); the note uses the cumulative incidence.
- 8 confirmed: SBRT 36.25 Gy/5 to 95% of the PTV with a secondary 40 Gy to 95% of the CTV (PACE-B protocol paper, Lancet Oncol 2019). Rectal wall V18.1 Gy <50%, V29 Gy <20%, V36 Gy <1 cm³ is the published PACE-style constraint set (BMJ Open 2024 table); kept as "for example".
- 11 corrected: MIRAGE randomised 178 (the chapter is right), 156 treated, 154 analysed; acute grade 2+ GU 24.4% vs 43.4%, GI 0% vs 10.5% (P = .003); spacers 47% vs 42%; only ~19% favourable risk. Block now says 178 randomised and 156 treated, gives spacer balance, and attributes the benefit to the smaller margins as the authors do (the earlier "not the machine alone" claim went beyond the trial). Summary "halves" changed to "nearly halves" (43% to 24%).
- 15 confirmed: QUANTEC bladder (Viswanathan, IJROBP 2010, from RTOG 0415) V65 ≤50%, V70 ≤35%, V75 ≤25%, V80 ≤15%. The 8e "V80 less than 5%" is a misprint; the table now says so. The GU010 cell no longer says "lowers each step" (the chapter's GU010 V70 equals QUANTEC); GU010 values remain attributed to the chapter, not independently verified.
