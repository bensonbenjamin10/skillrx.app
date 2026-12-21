# Media plan: gastric-staging-surgery (topic 1 of 3, chapter 64 Stomach Cancer, Perez & Brady 8e)

One line per level-1 section.

## Coverage map (builder, 21 Dec 2026; Perez 8e ch 64 sub-headings -> topic and section)

S = gastric-staging-surgery, A = gastric-periop-adjuvant-trials, R = gastric-rt-volumes-palliation.

| Chapter sub-heading | Where it is taught |
|---|---|
| Anatomy (regions, relations, GEJ serosa, coeliac axis level, lymphatics) | S `h-gas-anat` (b-gas-anat, b-gas-stations) |
| Epidemiology and risk factors (H. pylori, diet, HDGC/CDH1, syndromes, Lauren, cardia subtype, WHO, TCGA) | S b-gas-epi, b-gas-lauren, b-gas-tcga, signet image, india block. Left out: US incidence numbers (GLOBOCAN 2022 used instead); EBV prevalence detail |
| Patterns of spread (direct, intramural, nodal, peritoneal, liver) | S b-gas-spread |
| Clinical presentation | S b-gas-present |
| Diagnostic workup (endoscopy, EUS, CT, laparoscopy and cytology, MRI, PET, Table 64.2) | S b-gas-workup, b-gas-accuracy, q-gas-lap. Left out: Alliance A021302 (ongoing, no result); MRI accuracy figures (MRI only for liver lesions) |
| Staging (AJCC 8th, 2 cm rule, T/N/M, stage groups cTNM/pTNM/ypTNM, regional nodes) | S b-gas-ajcc-rule, b-gas-tnm, b-gas-cstage. Full pTNM and ypTNM grids left out (look-up tables, not taught); clinical grouping given |
| Pathology (histologies, site shift, Borrmann) | S b-gas-path, linitis image |
| Prognostic factors (T, N, R, PS, ethnicity, flow cytometry, molecular markers, ToGA) | S b-gas-path. Left out: flow cytometry, c-met/k-sam, p53 and receptor detail (not used in decisions); ToGA belongs to metastatic systemic therapy |
| General management: surgical management (endoscopic resection, gastrectomy types, margins, splenectomy, MIS, REGATTA, D levels, D1 vs D2 trials, D3, stage migration) | S `h-gas-surg` (b-gas-er, b-gas-gastrectomy, b-gas-dlevels, b-gas-dtrials, b-gas-d2-why, b-gas-mis, trap) |
| Failure patterns after surgical resection (Tables 64.4, 64.5; Korean N3 map; Stanford; ARTIST failure) | S b-gas-failure, b-gas-fail-pearl; A b-gas-artist (retroperitoneal failure); R b-gas-ctv-trap. Left out: Stanford 3-year series (small) |
| Indications for radiation therapy (INT-0116, unresectable, R1, Dutch R1 registry) | R b-gas-indications; A b-gas-calgb (R1 registry) |
| Simulation | R b-gas-sim |
| Treatment planning: target design (GTV, CTV by third, ITV/PTV) | R b-gas-gtv-ctv |
| Field design (nodal stations by site, Tables 64.6 to 64.9, kidney sparing, AP-PA vs multifield, motion, IGRT, IMRT) | R b-gas-postop-ctv, b-gas-ctv-table, b-gas-kidney-side, b-gas-technique, b-gas-ctv-trap. Tables 64.7 to 64.9 condensed into one site table (own structure) |
| Dose constraints | R b-gas-oar, b-gas-renal. RTOG 0617 heart analysis left out (lung trial) |
| Doses of radiation (45 to 50.4 Gy, escalation series) | R b-gas-dose |
| Results: unresectable or subtotally resected (Mayo 1969, GITSG, Chinese phase II) | R b-gas-unresect. Chinese DCF phase II left out (single-arm) |
| Resectable: adjuvant RT alone (British), neoadjuvant RT (Beijing), IORT (Kyoto, NCI) | A `h-gas-early-trials` |
| Adjuvant chemoradiation (South Africa, Mayo 1984, INT-0116 and 10-year update, CALGB 80101, Korean D2 series, meta-analysis, ARTIST, ARTIST 2, Chinese IMRT trial, CRITICS) | A `h-gas-int0116`, `h-gas-rt-on-chemo`. Left out: South African 20 Gy trial (subtherapeutic dose), Mayo 1984 (consent design flaw) named in drafting notes only. Added newer: Wang JAMA Netw Open 2026 (SOX vs SOX-RT) |
| Preoperative chemoradiation (Walsh, CALGB 9781, MDACC and RTOG 9904 phase II) | A b-gas-poet (junction context), cross-reference to the oesophageal note. Phase II series left out (superseded by TOPGEAR) |
| Preoperative CRT vs chemotherapy (POET, TOPGEAR and its RTQA, CRITICS-II) | A b-gas-poet, b-gas-topgear. CRITICS-II left out (phase II, no practice-changing result) |
| Adjuvant chemotherapy (Japanese UFT, ACTS-GC, SAMIT, CLASSIC, JACCRO GC-07, GASTRIC meta-analysis) | A b-gas-asia. SAMIT left out (Japan-specific drug comparison) |
| Perioperative chemotherapy (FAMTX/ECF history, MAGIC, ST03, ACCORD 07, EORTC 40954, FLOT4, VESTIGE) | A b-gas-magic, b-gas-flot, b-gas-immuno. Added newer: MATTERHORN, KEYNOTE-585, RESOLVE, PRODIGY. Left out: FAMTX/EAP history, ST03 (negative bevacizumab), FFCD1103 (ongoing) |
| Palliative radiation therapy (systematic review, Japanese prospective, Singapore 36 Gy/12) | R b-gas-pall, b-gas-bleed-plan, algorithm, india block. Added newer: RANTIGA 2026 |
| Sequelae of therapy (acute, nutrition, myelosuppression, acid suppression, Walter Reed late effects, renal, cardiac) | R b-gas-acute, b-gas-late, b-gas-renal |
| Conclusions and recommendations | A b-gas-current-pearl, algorithm; R b-gas-indications |

- `h-gas-anat`: `b-gas-signet-image`, H&E of signet ring cells (Cureus 2026, CC BY; reused from ugica-gastric with its exact title and credit). Wanted later: a drawn JGCA nodal station map on axial CT (we draw it; the book's EORTC-ROG figures are not CC BY).
- `h-gas-stage`: `b-gas-linitis-image`, endoscopy of linitis plastica (Cureus 2026, CC BY).
- `h-gas-surg`: none. Operative diagrams would not teach radiation decisions; the trials table carries it.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| gastric-linitis-endoscopy | https://pmc-oa-opendata.s3.amazonaws.com/PMC12945401.1/cureus-0018-00000102423-i03.jpg | Enlarged gastric folds of linitis plastica at endoscopy (Figure 3) | Endoscopy: Cureus 2026;18(1):e102423, CC BY 4.0, via PMC | eed8a0050589b77165b17164cc3e106ab3d72f62f5ddb8d0ad67266dc2a6a848 |
| ugica-signet-ring-he (already imported; reuse) | https://pmc-oa-opendata.s3.amazonaws.com/PMC13518105.1/cureus-0018-00000115251-i10.webp | Signet-ring cell gastric adenocarcinoma, H&E at high power (Figure 10) | Micrograph: Cureus 2026;18(8):e115251, CC BY 4.0, via PMC | cdc39ac046df2983b84472e98fe5cf90410c042eb98150fb418e20f073595343 |

## Drafting notes (builder, 21 Dec 2026)

- Source: Perez & Brady 8e chapter 64 (licensed text read in context, not saved; Drive copy in /tmp deleted); own words, own tables, own structure.
- Newer evidence used where the 8e text is older or wrong: FLOT4 origin (German), TOPGEAR final result as published, MATTERHORN, Wang 2026, RANTIGA 2026, Japanese 2021 endoscopic criteria, GLOBOCAN 2022, IGCLC 2020.
- Cross-references by exact title: 'Resectable oesophageal cancer: CROSS, ESOPEC and CheckMate 577'.

## Verify

1. GLOBOCAN 2022: about 970,000 new cases and 660,000 deaths (book's older 1.31 million / 819,000 replaced).
2. HDGC lifetime risk: book 70 to 80%; IGCLC 2020 (Blair, Lancet Oncol) lower modern estimates, about 25 to 40% by age 80; check exact figures.
3. TCGA proportions (CIN 50%, MSI 22%, GS 20%, EBV 9%) from the book; TCGA Nature 2014.
4. Minnesota reoperation series percentages (locoregional 67%, gastric bed 54%, nodes 42%, anastomosis/stumps 26%, peritoneal 41%).
5. Korean N3 relapse stations 16, 12, 14, 13, 9 (book, ref 112).
6. India: NCRP 2020 north-east (Aizawl) highest stomach cancer in men; Chennai relatively high; Phukan RK J Gastroenterol 2006;41:418 citation details.
7. AJCC 8th edition still current for stomach in 2026 (no version 9 stomach chapter yet): confirm on facs.org.
8. MSKCC laparoscopy series: book says more than 600 patients, M1 in 31%; cited as Sarela, Ann Surg 2006 (check the citation matches).
9. Japanese 2021 (6th ed) endoscopic resection absolute indications as written; the 8e text gives the older 2 cm rule.
10. Dutch D1D2 15-year: mortality 10% vs 4%, cancer death 37% vs 48%, locoregional recurrence 41% vs 22% (the 8e sentence here is garbled; numbers from Songun 2010).
11. MRC ST01, Italian IGCSG (Degiuli BJS 2014), Taiwan (Wu Lancet Oncol 2006), JCOG 9501, JCOG 0110 results as summarised.
12. Bozzetti Ann Surg 1999 subtotal vs total gastrectomy.
13. KLASS-01/02, CLASS-01, LOGICA, REGATTA (Fujitani Lancet Oncol 2016) as summarised.

## Reviewer check (independent reviewer, 21 Dec 2026)

Read Perez 8e ch 64 once from Drive (copy in /tmp deleted). Coverage map checked against every sub-heading: complete. Added: the EORTC-ROG 5 cm mucosal CTV margin and the under-5%-beyond-3-cm surgical finding (R b-gas-gtv-ctv); the T/N logic for remnant, bed and nodes after surgery (Tepper and Gunderson; R b-gas-postop-ctv). Originality: 6- and 8-word overlap scan of all three JSONs against the chapter found only trial numbers, citations and stock phrases; the one table phrase close to the book (left hemidiaphragm, R b-gas-ctv-table) was rewritten. No sentence, table or caption copied. Pictures: both downloaded from S3 and viewed; real, match captions, no faces or brands; PMC12945401 licence CC BY confirmed.

Confirmed or fixed (reviewer):
- Verify 1 GLOBOCAN 2022 (968,784 cases, 660,175 deaths): confirmed. Verify 2 IGCLC: Blair VR, Lancet Oncol 2020;21:e386 confirmed. Verify 3 TCGA 295 tumours and proportions: match the chapter. Verify 4, 5: match the chapter (Chang, Radiother Oncol, ref 112).
- Verify 6 India: Phukan J Gastroenterol 2006;41:418 is about diet (sa-um, smoked salted meat and fish, soda), not tuibur; tuibur is Phukan, Cancer Epidemiol Biomarkers Prev 2005;14:1892. Block text and sources fixed; ICMR consensus document (Shrikhande, IJMPO 2014;35:239) added.
- Verify 8: the MSKCC series is Sarela AI, Am J Surg 2006;191:134 (not Ann Surg); question reference fixed. More than 600 patients, M1 in 31%: matches the chapter.
- Verify 10: Dutch D1D2 row reworded so the mortality order is unambiguous (D1 4%, D2 10%).
- AJCC 8 clinical stage groups and T/N definitions checked against the AJCC table: correct. Japanese 2021 ER indications: correct.
