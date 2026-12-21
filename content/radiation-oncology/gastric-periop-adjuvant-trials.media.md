# Media plan: gastric-periop-adjuvant-trials (topic 2 of 3, chapter 64 Stomach Cancer, Perez & Brady 8e)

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

- `h-gas-early-trials`: none. The trials table carries it.
- `h-gas-int0116`: none. Wanted later: a drawn INT-0116-style field on a DRR (we draw it; the book's Smalley 2002 figures are not CC BY).
- `h-gas-chemo`: none. Wanted later: a CC BY Kaplan-Meier curve from FLOT4 if one exists (Lancet, not CC BY).
- `h-gas-rt-on-chemo`: none. The head-to-head table and algorithm carry it. Wang JAMA Netw Open 2026 KM curves exist (PMC13270272) but survival curves add little over the numbers.

## Drafting notes (builder, 21 Dec 2026)

- Source: Perez & Brady 8e chapter 64 (licensed text read in context, not saved; Drive copy in /tmp deleted); own words, own tables, own structure.
- Newer evidence used where the 8e text is older or wrong: FLOT4 origin (German), TOPGEAR final result as published, MATTERHORN, Wang 2026, RANTIGA 2026, Japanese 2021 endoscopic criteria, GLOBOCAN 2022, IGCLC 2020.
- Cross-references by exact title: 'Resectable oesophageal cancer: CROSS, ESOPEC and CheckMate 577'.

## Verify

1. British Stomach Cancer Group (Hallissey Lancet 1994): 436 patients; LRF 10% vs 27%; 5-year OS 12% RT vs 20% surgery alone.
2. Beijing (Zhang IJROBP 1998): 370 cardia; 40 Gy/20; 5-year 30% vs 20%.
3. INT-0116: 556; D0 54%, D1 36%, D2 10%; median OS 36 vs 27; 3-year OS 50 vs 41; RFS 48 vs 31; G3 41%, G4 32%, 1% deaths; 17% stopped; QA 35%/6.5%. Smalley JCO 2012 long-term; weaker effect in diffuse type.
4. INT-0116 relapse pattern: local 29% vs 19%; distant 18% vs 33% (as proportions of relapses, from the book).
5. CALGB 80101 (Fuchs JCO 2017): 546; 5-year OS 44% both.
6. Dutch R1 registry (409 patients): median OS 24 vs 13 months (book; first author likely Stiekema, check).
7. MAGIC: 503; 5-year 36% vs 23%; HR 0.75; about 40% completed postoperative chemotherapy (check exact: 42% completed all treatment).
8. ACCORD 07 (Ychou JCO 2011): 224; 5-year OS 38% vs 24%; R0 84% vs 73%.
9. FLOT4 is German (AIO), not Dutch as the 8e text says; median OS 50 vs 35; HR 0.77; pCR about 16% vs 6%.
10. ACTS-GC 5-year 72% vs 61%; CLASSIC 5-year DFS 68% vs 53%; JACCRO GC-07 3-year RFS 66% vs 50%; GASTRIC meta-analysis HR 0.82.
11. MATTERHORN (Janjigian NEJM 2025) EFS improvement; durvalumab approval status in India and NCCN category: check current NCCN.
12. KEYNOTE-585 missed EFS significance; VESTIGE stopped for futility (DFS 11.4 vs 20.8 months).
13. ARTIST: 458; 7-year DFS HR 0.74 p=0.09; N+ and intestinal benefit. ARTIST 2: 546; 3-year DFS 65/74/73%.
14. Wang X et al. JAMA Netw Open 2026 (PMC13270272): 620; SOX-RT 50.4 Gy vs SOX; 3-year DFS 70.5% vs 69.3%, HR 0.98 (read from the abstract).
15. Chinese 380-patient IMRT trial: LR 15.6% vs 24.2%, RFS 50 vs 32 months, OS NS (book; first author not named here).
16. CRITICS: 788; median OS 43 vs 37; about 60% started postoperative treatment.
17. TOPGEAR (Leong NEJM 2024;391:1810): 574; pCR 17% vs 8%; median OS 46 vs 49; HR 1.05; RTQA 28% resubmission. Check page number.
18. POET: pCR 16% vs 2%; 3-year OS 47% vs 28%; local PFS HR 0.37.
19. NCCN current wording on postoperative chemoradiation (R1/R2; less than D2 without preoperative therapy, pT3-4 or N+).
