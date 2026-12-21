# Media plan: labc-nact-ibc-recon (topic 2 of 3, chapter 63 Breast Cancer: Locally Advanced and Locally Recurrent, Perez & Brady 8e)

## Coverage map

The full chapter-63 coverage map is in labc-pmrt-evidence.media.md. This topic teaches: locoregional RT after neoadjuvant chemotherapy (MD Anderson series, NSABP B-18/B-27 pooled analysis, NCDB, MSKCC subtype series, NSABP B-51, Alliance A011202), inflammatory breast cancer (definition, epidemiology, mimics, workup, trimodality treatment, dose and bolus, non-responders), and reconstruction with PMRT (timing and type, ESTRO-ACROP 2019 targets, chest wall boost harm, FABREC, RT CHARM).

## Media, one line per level-1 section (1 picture placed)

- `h-ln-nact`: none. The risk table and algorithm carry it.
- `h-ln-ibc`: one picture. `b-ln-ibc-img`, after `b-ln-ibc-def`: clinical photographs of classic and non-classic IBC (no faces).
- `h-ln-recon`: none. Wanted later: a CT plan of chest wall and nodal radiation over a tissue expander with its metal port (none CC BY found within the cap).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| breast-ibc-presentation-photos | https://pmc-oa-opendata.s3.amazonaws.com/PMC8446552.1/CAM4-10-6261-g002.jpg | Clinical photographs of inflammatory breast cancer with non-classic and classic presentations (Figure 1) | Photo: Cancer Med 2021;10(18):6261-72, CC BY 4.0, via PMC | 2dd462dfae49b0483d016248575c257d49bba41f03b6872ece58275df9d4881d |

Picture checked: licence CC BY (PMC S3 json), 709 x 216 px (long side over 640, but a short strip: the reviewer may prefer a larger photo if one is found), viewed; torsos only, no faces, no brands.

## Drafting notes (builder, 21 Dec 2026)

- Source: licensed Perez & Brady 8e chapter 63 sections on RT after neoadjuvant chemotherapy, IBC, and fractionation with reconstruction. Own words; the risk table regroups the B-18/B-27 facts by nodal response with ranges (unlike the book's Table 63.3 layout).
- Newer than the 8e text, stated in blocks: NSABP B-51 (NEJM 2025; ASCO Post 18 Jun 2025: 1,556 analysed, IBCR-FI 92.7% vs 91.8%, HR 0.88; LRRFI 98.9% vs 98.4%); B-51 8-year update (San Antonio Dec 2026, CancerNetwork 10 Dec 2026: 1,641 randomised, IBCRFI 90.9% vs 89.3%, HR 0.91; OS 91.0% vs 91.7%; TNBC interaction exploratory); RT CHARM (Poppe, JCO 2026; ASCO Post Oct 2026: 825 evaluable, complications 12.3% vs 10.2%, non-inferior; LRR 1.5% vs 2.2%; grade 2 dermatitis 20% vs 42%; autologous 8.7% vs implant 15.5% complications from the ASTRO 2024 report).

## Verify

1. Alliance A011202: no primary results found by search on 21 Dec 2026; block says "awaited". Check before sign-off whether results have been reported.
2. B-51: whether residual breast disease was allowed (block and q-labc-b51 say it was not an exclusion; eligibility required ypN0 only). Check the protocol.
3. B-51 8-year TNBC interaction direction (HR 2.40 reported; block only says "behaved differently").
4. Huang 2004 (542 PMRT vs 134 none; 10-year LRR 11% vs 22%; stage III pCR 3% vs 33%) and McGuire 2007 (106 pCR; stage III 7.3% vs 33%).
5. B-18/B-27 pooled table ranges (ypN0 breast pCR 0% to about 6%; ypN0 residual about 6% to 12%; ypN+ 11.2% to 22.5%).
6. MSKCC series (233 women; TNBC 20%, HER2 6%, HR+ 4%).
7. IBC definition (AJCC 8th: one third of the breast, under 6 months) and epidemiology (1% to 2% of cases written; book says 0.5% to 2%; about 10% of deaths).
8. MD Anderson IBC dose (51 Gy BID plus 15 Gy BID; 10-year LRC 77% vs 58%) and Bristol 2008 factors for 66 Gy (age under 45, poor response, positive/close margins, 4 or more nodes).
9. ESTRO-ACROP 2019 implant-reconstruction target definition (tissue between skin and implant; dorsal tissue only for deep tumours): written from knowledge, check against the paper.
10. Chest wall boost with reconstruction series (746 women; necrosis 8% vs 3%; infection 13% vs 6%; LRR 4.3% vs 5.4%): author not named.
11. Panades 2005 (308 women, LRFS about 60% vs 34% with mastectomy).

## Reviewer check (independent reviewer, 21 Dec 2026)

Picture: re-downloaded (sha256 matches), licence CC BY confirmed in the PMC S3 json, caption checked against the paper's Figure 1 legend (A non-classic, B classic with swelling, flattened nipple and diffuse skin change). It is only 709 x 216 px, but each panel still shows the teaching point (diffuse erythema and swelling vs patchy erythema); kept. No faces, no brands. A larger CC BY IBC photograph would be an upgrade later.

Confirmed or changed (sources):
- Verify 1: Alliance A011202 has NOT reported: ClinicalTrials.gov NCT01901094 (API, checked 21 Dec 2026) "active, not recruiting", primary completion estimated Jan 2031, no results. Blocks, q-labc-ypsln and summary now say so.
- Verify 2: B-51 eligibility: biopsy-proven cT1-3N1, ypN0 by ALND or SLNB with 2 or more nodes; breast pCR NOT required (78-79% had breast pCR, randomisation stratified by it; CancerNetwork 10 Dec 2026). Block, algorithm and q-labc-b51 now state that residual breast disease was allowed; clipped-node removal is written as "ideally" (not a B-51 requirement).
- Verify 3: B-51 8-year TNBC interaction: HR 2.40, i.e. MORE recurrences with nodal RT (22 vs 9 events), exploratory. The old "be cautious with triple-negative" advice pointed the wrong way; removed. 5-year figures confirmed (ASCO Post Jun 2025: 1,556; IBCR-FI 92.7% vs 91.8%, HR 0.88; LRRFI 98.9% vs 98.4%).
- NEWER GUIDELINE: ASTRO-ASCO-SSO PMRT guideline (J Clin Oncol 2025): cT4 or cN2-3 PMRT regardless of response; ypN1 recommended; cT1-3N1 to ypN0 conditional (may omit with ypT0N0). Algorithm changed: cT3N1 no longer in the "irradiate whatever the response" branch (B-51 included cT3N1); pearl and summary narrowed to cT4/cN2-3/IBC.
- RT CHARM checked (ASCO Post 21 Oct 2026, JCO 2026 doi 10.1200/JCO-26-00474): 898 enrolled, 825 evaluable; complications 12.3% hypofractionated vs 10.2% conventional (non-inferior); 3-year LRR 1.5% vs 2.2%; grade 2 dermatitis 20% vs 42%. The block listed the arms in one order and the rates in the other; now labelled by schedule. Autologous 8.7% vs implant-only 15.5% confirmed (ASTRO 2024 release).
- Verify 4-8, 11: Huang 2004, McGuire 2007, B-18/B-27 table ranges, MSKCC 233, IBC definition and epidemiology (book 0.5% to 2%; kept "1% to 2%"), MD Anderson 51+15 Gy BID (77% vs 58%), Panades 308 (about 60% vs 34%) all match the 8e text. Bristol 2008 66 Gy factors from knowledge (consistent with the MD Anderson series); not re-checked against the paper.
- Verify 9: ESTRO-ACROP 2019 implant target written from knowledge; still to check against the paper.
- Verify 10: the 746-woman chest wall boost series matches the 8e text (necrosis 8% vs 3%, infection 13% vs 6%, 10-year LRR 4.3% vs 5.4%); author not found by search, so left unnamed.
