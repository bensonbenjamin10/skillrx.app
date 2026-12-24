# Media plan: lungrt-stage3-crt (topic 2 of 3, chapter 57 Lung Cancer, Perez & Brady 8e)

Coverage map: see lungrt-early-sbrt.media.md (one map for the whole chapter).

One line per level-1 section. 1 picture placed.

- `h-ls3-who`: none. Trial history in text; nothing to see.
- `h-ls3-rt`: `b-ls3-plan-image`, a PET-fused 4D CT VMAT plan for stage III NSCLC with target and airway/oesophagus contours (Cancers 2026, Figure 1). Caption says plainly that its PET-core boost above 60 Gy is investigational. Wanted later: a CC BY involved-field CTV contouring figure at standard dose, and a DVH showing lung V20.
- `h-ls3-consol`: none. The trials table carries it.
- `h-ls3-port`: none placed. Wanted later: a CC BY PORT CTV figure (bronchial stump and stations 4R/7) and a Pancoast MRI showing plexus relation.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| lung-stage3-pet-vmat-plan | https://pmc-oa-opendata.s3.amazonaws.com/PMC13605950.1/cancers-18-03061-g001.webp | PET-guided VMAT plan for locally advanced NSCLC with target and airway contours (Figure 1) | Plan: Cancers (Basel) 2026;18(18):3061, CC BY 4.0, via PMC | 1eac3a392204eeb8b4bc63347354ab29f11b7636b9711eb15f91f628894a7187 |

Licence checked in PMC13605950.1.json: license_code "CC BY". 1600 x 1139 px.

## Drafting notes (builder, 21 Dec 2026)

- Source: Perez & Brady 8e chapter 57 (PDF pages 3577-3623), own words. Newer data (LAURA, PACIFIC-2, ADRIATIC, Lung ART final) and NCCN decide current practice.
- Coverage checked: Martini N2 series, EORTC 08941, INT 0139, neoadjuvant chemo-IO (CheckMate 816, KEYNOTE-671, AEGEAN) briefly, RTOG 73-01, CALGB 8433, RTOG 88-08, EORTC concurrent cisplatin, Furuse, RTOG 9410, Aupérin 2010, regimens and PROCLAIM, RTOG 0617, IFRT vs ENI (Yuan, PET-Plan), ESTRO-ACROP volumes, CTV margins, QUANTEC/NCCN constraints, post-pneumonectomy limits, treatment prolongation, PACIFIC, PD-L1 and EMA label, EGFR/ALK exclusion, PACIFIC-2, PACIFIC-6, GEMSTONE-301, SKYSCRAPER-03, LAURA, UTSW 60/15 vs 60/30, PORT meta-analysis 1998, Lung ART, PORT-C, ECOG 3590 (not written up), R1/R2 PORT, Pancoast (SWOG 9416, JCOG 9806 not written up).

## Verify

1. Aupérin 2010: 4.5% absolute at 5 years (chapter quotes 5.7% at 3 years); oesophagitis grade 3 to 4 about 4% to 18%.
2. Cisplatin-etoposide schedule (50 mg/m² d1, 8, 29, 36; etoposide 50 mg/m² d1-5, d29-33) and weekly carboplatin AUC 2 / paclitaxel 45-50 mg/m².
3. RTOG 0617 median OS 28.7 vs 20.3 months; heart V5/V30 association.
4. NCCN conventional constraints table: lung V20 35-40%, MLD 20 Gy; heart V50 25%, mean 20 Gy; oesophagus mean 34 Gy, max 105%; cord 50 Gy; plexus 66 Gy.
5. Post-pneumonectomy limits (V20 under about 10%, MLD under about 8 Gy) - from post-pneumonectomy IMRT series and NCCN footnotes; reviewer to confirm.
6. CTV margins 5-8 mm (ESTRO-ACROP) and nodal 3-5 mm; window settings W 1600 L -600 (topic 1).
7. About 2% survival loss per day of prolongation (chapter, RTOG pooled analysis).
8. PACIFIC: 713 patients, 2:1, 1-42 days, median PFS 16.8 vs 5.6, median OS 47.5 vs 29.1, 5-year OS 42.9% vs 33.4%; pneumonitis any grade about 34% vs 25%, grade 3-4 about 3%.
9. EMA PD-L1 1% restriction; FDA any PD-L1.
10. PACIFIC-2 negative; SKYSCRAPER-03 negative; GEMSTONE-301 PFS benefit; PACIFIC-6 safety.
11. LAURA median PFS 39.1 vs 5.6 months (HR 0.16).
12. Hypofractionation 55 Gy/20 and 60 Gy/15 (UTSW randomised trial: no difference).
13. Lung ART: 501 patients, 54 Gy/27, 3-year DFS about 47% vs 44%, mediastinal relapse about 25% vs 46%, more cardiopulmonary deaths (chapter: 8% vs 0%; we left the figures out).
14. PORT-C: 394 patients, 50 Gy, DFS 40.5% vs 32.7% not significant (journal year: JAMA Oncol 2022).
15. R1 54-60 Gy and R2 60-70 Gy (NCCN).
16. SWOG 9416: 45 Gy/25 with cisplatin-etoposide, 5-year OS 44%; plexus maximum about 66 Gy.
17. India: radiotherapy machine density vs IAEA benchmark (we gave no number for India).

## Reviewer checks (independent reviewer, 21 Dec 2026)

- Chapter's etoposide "days 19 through 33" is a misprint; days 29 to 33 kept (RTOG 9309 / Albain schedule). Chapter's paclitaxel 40-50 mg/m²; we keep 45-50 (common practice), consistent.
- Aupérin 2010: 4.5% at 5 years (chapter quotes 5.7% at 3 years: both correct, different time points). Oesophagitis 4% to 18% confirmed.
- PACIFIC, LAURA (39.1 vs 5.6 months, HR 0.16), RTOG 0617 (28.7 vs 20.3 months), PORT-C, Lung ART (3-year DFS 47% vs 44%, mediastinal relapse 25% vs 46%) confirmed. Lung ART: the chapter reports cardiopulmonary deaths 8% vs 0%; we give no figure.
- India block: removed the "one machine per 250,000" figure (IAEA and WHO benchmarks are quoted variously as one per million or four per million); now says only that India is far below international benchmarks.
- Picture: sha256 matches, CC BY, 1600 x 1139; tumour is right perihilar at carina level, so alt now says "right perihilar" (was "right lower lobe").
- Originality: no copied sentences or tables.
