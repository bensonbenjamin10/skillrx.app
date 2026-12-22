# Media plan: ovary-wai-histotype-rt (topic 2 of 3, Perez & Brady 8e chapter 78, Ovarian and Fallopian Tube Cancer)

## Coverage map

The chapter-wide coverage map is in ovary-staging-systemic.media.md. This topic teaches: adjuvant and consolidative WAI (PMH, NCIC, MD Anderson, Danish, Italian, Austrian, Swedish-Norwegian), IP P-32, why WAI left practice, WAI technique, dose and organ limits, moving strip versus open field, WAI-IMRT, acute and late toxicity, the clear cell and non-serous population data (Hoskins 2012, Swenerton 2011), granulosa cell tumours (biology, relapse, RT), germ cell markers, dysgerminoma and other germ cell tumours. Added beyond the 8e text: FOXL2 and AMH, ESMO non-epithelial guideline, ESMO-ESGO 2024 stance on RT, OVAR-IMRT studies.

## Media per section

1 picture placed:
- `h-ow-technique`: `b-ow-vmat-image`, 3-isocentre VMAT whole peritoneal plan with axial and coronal dose wash (Open Med 2026, CC BY). Caption says plainly it is an 8 Gy palliative ascites plan used to show the target shape.
- `h-ow-history`: none; the trials table carries it. Wanted later: a historical open-field WAI simulation film (none found CC BY).
- `h-ow-clearcell`: none; wanted later: clear cell histology (hobnail cells) CC BY.
- `h-ow-nonepi`: none; markers table carries it. Wanted later: Call-Exner bodies photomicrograph.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| ovary-whole-peritoneal-vmat-plan | https://pmc-oa-opendata.s3.amazonaws.com/PMC13656049.1/j_med-2026-1546_fig_001a.webp | Volumetric modulated arc plan for whole peritoneal radiotherapy: arcs, axial and coronal dose distribution (Figure 1) | Figure: Open Med (Wars) 2026;21(1):20261546, CC BY 4.0, via PMC | d2f2fc0a9410af3fa80f7405697d43a9f88b986486a908c5edd5f196d5dbbd10 |

(1600 x 2239 px; licence_code "CC BY" in the PMC S3 JSON. The figure is panel 1a; panel 1b, sagittal and DVH, not used.)

## Verify

1. PMH Dembo trial: about 147 patients, 10-year survival 64% vs 40%, benefit with residual under 2 cm (numbers from 8e text); reference year (Am J Obstet Gynecol 1979) and the PMH scheme (pelvis 22.5 Gy in 10 then abdomen 22.5 Gy in 22) from memory.
2. NCIC (Klaassen JCO 1988) 257 patients; MD Anderson WAI vs melphalan 71 vs 72%, 14% serious late GI with moving strip.
3. Austrian consolidation trial (Pickel, Gynecol Oncol 1999): stage IC-IV, benefit mainly stage III; check author/year and stage range.
4. Swedish-Norwegian (Sorbe IJGC 2003): PFS 56 / 36 / 35%; 172 of 742 randomised.
5. French late toxicity series: enteritis 20%, surgery 8%, deaths 4% at 14 years (8e text).
6. WAI dose 30 Gy in 1.2-1.5 Gy, kidneys <15 Gy, liver 30 Gy (8e text); QUANTEC bilateral kidney mean <15-18 Gy and mean liver <30-32 Gy.
7. Pooled bowel complication rates 1.4% at 22.5 Gy vs 14% at 30 Gy; added pelvic RT doubling to 20-25% (8e text). Fyles 1992 reference in q-ow-bowel to confirm.
8. OVAR-IMRT-01/02 (Heidelberg): 30 Gy in 1.5 Gy consolidation, feasibility only; confirm trial names and journals.
9. Hoskins (JCO 2012): 241 stage I-II clear cell; 22.5 Gy abdomen / 45 Gy pelvis after 3 cycles; ~20% DSS benefit for IC (not rupture alone) and II. **Book differs slightly:** 8e text says benefit most pronounced with negative or unknown cytology; check the paper.
10. Swenerton (Ann Oncol 2011): ~700 women; benefit in non-serous, not serous; 8e text says no benefit in stage II, check.
11. ESMO-ESGO 2024 consensus: no adjuvant RT for early ovarian cancer including clear cell; confirm wording.
12. Granulosa: FOXL2 C134W ~95%; relapse 15-25% of stage I, median ~5-6 years; Wolf (Gynecol Oncol 1999) 14 patients, 6 CR, 3 NED 10-21 years.
13. Granulosa RT dose "around 45-50 Gy with boost": practice, no guideline number.
14. Dysgerminoma bilateral 10-15% (8e says up to 20% including microscopic); historical RT 20-25 Gy plus ~10 Gy boost (8e: 25 Gy in 12-14 fractions plus 10 Gy).
15. ESMO non-epithelial guideline (Ray-Coquard, Ann Oncol 2018) recommendations quoted.

## Reviewer check (22 Dec 2026, a different agent; chapter read once from Drive)

- Picture re-checked: downloaded from S3, sha256 matches, 1600 x 2239, PMC JSON licence "CC BY" (Open Med (Wars) 2026;21(1):20261546). Shows the arcs, axial and coronal dose wash as the caption says; no faces or brands.
- Item 1: Dembo, Am J Obstet Gynecol 1979;134:793 (147 patients) confirmed from the chapter's reference list. `b-ow-pmh` reworded.
- Danish (Sell, Gynecol Oncol 1990: WAI vs pelvic RT plus cyclophosphamide) and Italian (Chiara, Am J Clin Oncol 1994: WAI vs cisplatin-cyclophosphamide) comparisons made precise in `b-ow-trials`.
- Item 3: Pickel, Gynecol Oncol 1999;72:215-219 confirmed.
- Item 5: the French series is Petit, Gynecol Oncol 2007 (106 stage III women).
- Item 8: OVAR-IMRT-02 final phase II results published (Radiat Oncol 2019); named in `b-ow-moving`.
- Items 9-10: Hoskins JCO 2012;30:1656 and Swenerton Ann Oncol 2011;22:341 confirmed as citations. The 8e text reports the Hoskins benefit as disease-free survival and says it was largest with negative or unknown cytology; the note keeps the paper's disease-specific survival framing and does not quote the cytology subgroup. Swenerton: the note claims only "non-serous, not serous", which the 8e text also states.
- Added the PMH 27.5 Gy escalation (no gain) to `b-ow-decline`; dysgerminoma bilaterality now notes up to 20% with microscopic disease (8e).
- Originality: `b-ow-dose-bowel` and the clear cell / renal sentence in `b-ow-cc-bio` were close to the book's sentence order and were rewritten.
- CTCAE v5 named in the toxicity table caption, to match the cx- and endom- notes.
