# Media plan: wilms-staging-cog (topic 1 of 2, chapter 91 Wilms Tumor, Perez & Brady 8e)

## Coverage map (chapter 91, Wilms Tumor, PDF pages 5970-6013)

Topics: T1 = wilms-staging-cog, T2 = wilms-radiation-late-effects. Built from the licensed 8e chapter text (read 22 Dec 2026), sub-heading by sub-heading. Chapter about 24k tokens, so two topics.

| Chapter sub-heading | Where it is taught |
| --- | --- |
| Introduction (cure rate, paradigm) | T1 b-wt-intro |
| Epidemiology (incidence, peak age, multifocal, bilateral, syndromes) | T1 b-wt-intro |
| Biology (WT1, WT2/11p15, LOH 1p/16q, WTX, anaplasia genetics, SMARCB1, 11p15 in very low risk, 1q gain) | T1 b-wt-genes, b-wt-1q; 11p15 also b-wt-0532 |
| Pathologic classification (FH/UH, triphasic histology, nephrogenic rests, anaplasia FA/DA, CCSK, RTK) | T1 b-wt-histo, b-wt-anaplasia, b-wt-ana-pearl |
| Clinical presentation | T1 b-wt-present |
| Diagnostic workup (differential, imaging, labs, Table 91.1) | T1 b-wt-present, b-wt-workup, b-wt-ct-image |
| Natural history (local spread, peritoneal spread, metastatic sites, nodes) | T1 b-wt-present (venous spread), b-wt-surgery (nodes); metastatic sites T2 b-wtr-mets |
| Staging (NWTS history, NWTS-5 renal sinus rule, COG Table 91.2, spill upstaged to III) | T1 b-wt-staging, b-wt-trap-biopsy |
| COG risk groups (Table 91.3) | T1 b-wt-risk, b-wt-cog-logic |
| General management (incision, nephrectomy, node sampling, local stage in stage IV; Table 91.4) | T1 b-wt-surgery, b-wt-risk |
| RT guidelines Table 91.5; timing; dose; volume; WAI; WLI | T2 h-wtr-ind, h-wtr-tech |
| IMRT for lung and liver irradiation | T2 b-wtr-imrt, b-wtr-vmat-image |
| Summary of clinical trials; Table 91.6 NWTS-3/4 long-term results | T1 b-wt-nwts; per-stage survival numbers left out (historical, superseded by COG trial results given in T1) |
| NWTS-1 to NWTS-5 | T1 b-wt-nwts |
| NWTS-5 relapsed Wilms tumour study | T1 b-wt-relapse; relapse RT doses T2 b-wtr-cog |
| Clear cell sarcoma of the kidney | T1 b-wt-histo, b-wt-0321; RT T2 b-wtr-cog |
| Rhabdoid tumour of the kidney | T1 b-wt-histo, b-wt-0321; RT T2 b-wtr-cog |
| COG studies: AREN03B2 | Left out as a separate item: a biology banking protocol with no treatment question (its stage III node data are in b-wt-0532) |
| AREN0321 | T1 b-wt-0321; T2 b-wtr-principle |
| AREN0532 | T1 b-wt-0532 |
| AREN0533 | T1 b-wt-0533 |
| AREN0534 (bilateral and predisposed) | T1 b-wt-0534 (predisposed unilateral stratum left out: 34 patients, no RT question) |
| SIOP trials (SIOP-1, 5, 6, 9, 93-01, WT2001) | T1 b-wt-siop, b-wt-siop-trials, b-wt-compare; SIOP RT T2 b-wtr-siop |
| Late effects (musculoskeletal, CHF, pregnancy, ESRD, SMN, 35-year CCSS update) | T2 h-wtr-late |
| Next generation: UMBRELLA | T1 b-wt-siop-risk, b-wt-siop-trials; RT doses T2 b-wtr-umbrella |
| COG protocols AREN2231, AREN1921 | T1 b-wt-relapse; RT parts T2 b-wtr-timing, b-wtr-imrt |
| Future directions | T2 b-wtr-late-pearl (direction of de-escalation); biomarker research programmes left out (no decision) |
| References | left out |

## Media per level-1 section

1 picture placed.

- `h-wt-bio`: none. Tables carry it. Wanted later: a CC BY micrograph of diffuse anaplasia (multipolar mitosis) beside triphasic FH histology.
- `h-wt-stage`: 1 placed (b-wt-ct-image, after b-wt-present): CT of a left Wilms tumour with claw sign, IVC thrombus, liver and lung metastases.
- `h-wt-cog`: none. Trial text and the risk table carry it.
- `h-wt-siop`: none. The comparison table carries it.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| wilms-ct-ivc-thrombus-mets | https://pmc-oa-opendata.s3.amazonaws.com/PMC12476164.1/cureus-0017-00000091176-i01.jpg | Wilms tumour with IVC thrombus, liver and lung metastases, CT (Figure 1) | Scan: Cureus 2025;17(8):e91176, CC BY 4.0, via PMC | e0ca3d9101e3c479a6eeb00f5639eb88ead79a52fb9634ff67bf164140e69274 |

750 x 431 px, licence_code "CC BY" in the PMC S3 JSON. Toddler; no face visible.

## Drafting notes (builder, 22 Dec 2026)

- Source: Perez & Brady 8e ch 91 (Kalapurakal and Paulino). Own words, own tables (risk table, staging table with an RT column, focal vs diffuse table, COG vs SIOP comparison are our layouts, not the book's Tables 91.2-91.4).
- Coverage set checked: NWTS-1 to 5, NWTS-5 relapse strata, AREN0532, AREN0533, AREN0321, AREN0534, SIOP-1/5/6/9, SIOP 93-01, WT2001 (doxorubicin and blastemal reports), UMBRELLA, AREN2231, AREN1921, 1q gain (Gratias, Chagtai), LOH 1p/16q (Grundy 2005), Faria anaplasia definitions.

## Verify

1. 1q gain: NWTS-5 1,114 patients, 28%, 8-year EFS 77 vs 90%, OS 88 vs 96% (Gratias JCO 2016); SIOP WT2001 586 patients, 5-year EFS 75 vs 88% (Chagtai JCO 2016). From the chapter.
2. WT1 germline frequency "about 1 in 5 sporadic tumours" (chapter says 20% of sporadic WT have WT1 mutations; most are somatic). Wording "Tumour suppressor; germline in most children with WAGR, Denys-Drash or GU anomalies with renal failure" rests on the chapter's 82% figure.
3. LOH 1p+16q frequency "a few percent" (about 5% in NWTS-5; from knowledge, not the chapter).
4. Anaplasia outcomes: stage II-IV FA 90/100/100%, DA 55/45/4% at 4 years (Faria 1996, from chapter). Faria definitions (FA: one or a few sharply demarcated foci inside the primary) from knowledge; check wording against the 1996 paper.
5. AREN0532 very low risk: 116 patients, 4-year EFS 89.7%, OS 100% (Fernandez, from chapter). Stage I-II LOH on DD4A EFS 87.3% vs 68.8% NWTS-5; stage III without LOH DD4A+RT EFS 88%; nodes positive with LOH EFS 73.8%.
6. AREN0533: lung CR 46%; CR arm EFS 79.5%, OS 96.1%; incomplete arm EFS 88.5%, OS 95.4%; overall 85.4/95.6 vs 72.5/84.0 NWTS-5; EPM EFS 76%; LOH stage III-IV regimen M EFS 90.2% vs 61.3%.
7. AREN0321: stage I anaplasia 18 patients, 100% EFS with DD4A + 10.8 Gy; stage II-IV DA RFS 73 vs 58%; stage III local relapse 6.4 vs 14.8%; 4 (6%) toxic deaths.
8. AREN0534: 189 bilateral, EFS 82.1%, OS 94.9%; 39% bilateral NSS; 84% surgery by 12 weeks; DA EFS 61%.
9. WT2001 doxorubicin: chapter gives 2-year EFS 93 vs 88%, 5-year OS 97 vs 96%; the Lancet 2015 paper reports 92.3 vs 88.2% and 96.5 vs 95.8% (approx). Note uses "92 vs 88" and "96 vs 95": check against Pritchard-Jones 2015.
10. SIOP 93-01 progression during preoperative chemotherapy about 5% (chapter).
11. COG preoperative-chemotherapy exceptions (bilateral, IVC thrombus above hepatic veins): from COG practice, not stated in the chapter.
12. India block: SIOP PODC guideline (Israels 2013); ICMR Wilms tumour consensus document (exists? title and year not confirmed); InPOG; AIIMS and TMC series having lower survival due to stage and abandonment (general statement, no specific numbers).
13. Book vs newer: the 8e text describes AREN2231 as opening in 2024; check current status. COG LTFU version: chapter cites version 5.0; notes use version 6 (2023).

## Reviewer check (independent reviewer, 22 Dec 2026)

Chapter 91 read once from Drive (copy deleted). Coverage map checked sub-heading by sub-heading against the chapter: nothing missing. Originality: no sentence, table or caption copied; i-wt-siop-trials1 reworded further from the book's sentence.

- Item 9, WT2001 (Pritchard-Jones, Lancet 2015, PubMed 26164096 abstract): 583 randomised; 2-year EFS **92.6% vs 88.2%** (difference 4.4%, inside the 10% margin); 5-year OS **96.5% vs 95.8%**. The draft's "OS 96 vs 95" rounded wrongly; now exact in i-wt-siop-trials5, q-wt-dox and c-wt-wt2001.
- Item 12, ICMR: the document exists: Prasad M, Vora T, Agarwala S et al. Management of Wilms tumor: ICMR consensus document. Indian J Pediatr 2017;84(6):437-445. It prefers preoperative chemotherapy (4 weeks VA; 6 weeks VAD if metastatic), CECT chest/abdomen/pelvis at diagnosis and re-evaluation, radical nephroureterectomy with node sampling at week 5 (week 7 if metastatic), RT mainly for stage III-IV. India block rewritten around it with the full citation. The unsourced "AIIMS and TMC series report lower survival" claim no longer names centres.
- AREN0533, AREN0532, AREN0534, AREN0321 numbers in b-wt-0532/0533/0534/0321 match Dome et al. JNCCN 2021 (PMC8805512) and the chapter. AREN0321 stage III diffuse anaplasia flank dose: 19.8 Gy (Dome calls it 20 Gy).
