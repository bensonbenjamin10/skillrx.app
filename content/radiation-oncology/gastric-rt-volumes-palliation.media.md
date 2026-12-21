# Media plan: gastric-rt-volumes-palliation (topic 3 of 3, chapter 64 Stomach Cancer, Perez & Brady 8e)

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

- `h-gas-indications`: none.
- `h-gas-volumes`: none placed. Wanted later: a CC BY axial CT contouring atlas of gastric nodal stations (no CC BY atlas found in a short search; Wo 2013 atlas is not open). We can draw one.
- `h-gas-dose`: none. The constraint table carries it.
- `h-gas-pall-tox`: none. The bleeding algorithm carries it.

## Drafting notes (builder, 21 Dec 2026)

- Source: Perez & Brady 8e chapter 64 (licensed text read in context, not saved; Drive copy in /tmp deleted); own words, own tables, own structure.
- Newer evidence used where the 8e text is older or wrong: FLOT4 origin (German), TOPGEAR final result as published, MATTERHORN, Wang 2026, RANTIGA 2026, Japanese 2021 endoscopic criteria, GLOBOCAN 2022, IGCLC 2020.
- Cross-references by exact title: 'Resectable oesophageal cancer: CROSS, ESOPEC and CheckMate 577'.

## Verify

1. Moertel Lancet 1969: 48 patients; mean survival 13 vs 5.9 months.
2. GITSG: 18% vs 7% long-term survival (book).
3. Fasting 2 to 3 hours (book: more than 2 hours).
4. EORTC-ROG (Matzinger 2009): CTV by thirds, 3 cm duodenum, vessel + 5 mm, ITV 1.5 cm without motion data, PTV 5 mm.
5. Wo JY et al. Pract Radiat Oncol 2013 atlas is the likely source of the book's station lists by site (book ref 118); confirm.
6. Para-aortic coverage to mid-L3 (book).
7. 202-patient 3D-CRT vs IMRT series: grade 3-4 acute 70% vs 49% (book ref 123).
8. NCCN dose 45 to 50.4 Gy; boost wording for R1 (check current NCCN Principles of RT).
9. Constraints: book values (kidney 70% of one <20 Gy; combined V20 <=50%; liver 70% <30 Gy; cord 45 Gy; heart V40 <30%, V25 <50%) and QUANTEC kidney mean <15-18 Gy and V20 <32%. Check the current NCCN gastric constraint table and use its numbers if they differ.
10. Tey J et al. Oncotarget 2017 systematic review: 74/67/68%; BED 39 cut-off.
11. Japanese prospective bleeding trial: 56/78/90% at 2/4/8 weeks (book ref 183; first author probably Saito, check).
12. Singapore prospective 36 Gy/12 (Tey, book ref 184): median survival 85 days.
13. RANTIGA (Epifani, Strahlenther Onkol 2026; PMC13391449): 100 patients; 95% Hb stable at 4 weeks; rebleeding 38.5% at median 164 days.
14. MASCC/ESMO 2016: upper abdomen moderate emetic risk; 5-HT3 RA +/- dexamethasone.
15. NCDB treatment interruptions: book says keep cumulative breaks under 7 days.
16. Late gastric effects: <50 Gy uncommon; 50 to 55 Gy up to 9%; 60 Gy 5 to 15% (book).
17. NCCN follow-up intervals as written.
18. India block: NCG gastric guideline existence and wording; no specific Indian trial cited.

## Reviewer check (independent reviewer, 21 Dec 2026)

Read Perez 8e ch 64 once from Drive (copy in /tmp deleted). Coverage map checked against every sub-heading: complete. Added: the EORTC-ROG 5 cm mucosal CTV margin and the under-5%-beyond-3-cm surgical finding (R b-gas-gtv-ctv); the T/N logic for remnant, bed and nodes after surgery (Tepper and Gunderson; R b-gas-postop-ctv). Originality: 6- and 8-word overlap scan of all three JSONs against the chapter found only trial numbers, citations and stock phrases; the one table phrase close to the book (left hemidiaphragm, R b-gas-ctv-table) was rewritten. No sentence, table or caption copied. Pictures: both downloaded from S3 and viewed; real, match captions, no faces or brands; PMC12945401 licence CC BY confirmed.

Confirmed or fixed (reviewer):
- Verify 5: the book's per-site station lists come from Hallemeier and Haddock (Springer 2017, book ref 118), not Wo 2013; table caption now credits Smalley 2002, Hallemeier 2017 and EORTC-ROG; Wo 2013 kept as the CT atlas.
- Verify 7: the 202-patient series is Monigi, Adv Radiat Oncol 2020;5:369 (preoperative chemoradiation); named.
- Verify 8: the "boost to 50.4 to 54 Gy" figure could not be traced to NCCN; removed (NCCN allows a higher boost to a positive margin in selected cases). Dose-escalation series named (Henning IJROBP 2000; Arcangeli IJROBP 2002, 55 Gy, in-field recurrence 7.5%).
- Verify 11: Saito T, JROSG 17-3, Gastric Cancer 2022;25:411: 55 patients; 56/78/90% are per-protocol rates, intention-to-treat 47/53/49%. Block now says so; q-gas-bleed distractor C reworded.
- Verify 12: Tey J, Cancer Med 2019 phase II (named); responses 80% bleeding, 100% obstruction and pain; median survival 85 days.
- Verify 13: RANTIGA (Epifani, Strahlenther Onkol 2026;202:862) is retrospective; wording fixed.
- Verify 15: McMillan IJROBP 2015 (named). Verify 16 and Walter Reed: ulceration 20 to 30% at 45 to 59 Gy (was "a fifth"). Verify 1-4, 6, 9 (book constraints): match the chapter.
- Verify 18: NCG GI guidelines 2019 include "Management of gastric cancer" (tmc.gov.in): exists.
