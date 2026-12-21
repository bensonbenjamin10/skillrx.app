# Media plan: pancrt-staging-resectability (topic 1 of 3, chapter 65 Pancreatic Cancer, Perez & Brady 8e)

One line per level-1 section. 0 pictures placed (the chapter's one picture went to topic 3).

- `h-pc-spread`: none. Text carries it. Wanted later: our own drawn diagram of the pancreas with the SMA, SMV/PV, coeliac axis and CHA.
- `h-pc-workup`: none. Wanted later: a CC BY pancreas-protocol CT pair (parenchymal and portal phases) showing a hypodense head mass.
- `h-pc-staging`: none. The NCCN table carries it. Wanted later: CC BY axial CT of SMA abutment (under 180 degrees) vs encasement.
- `h-pc-surgery`: none. Algorithm and failure table carry it.

## Coverage map (chapter 65 sub-headings -> topic and section)

Chapter read once from Drive (licensed 8e text, PDF pages 4247-4304), not saved.

| Chapter sub-heading | Where it is taught |
|---|---|
| Anatomy and pathways of spread | T1 `h-pc-spread` (b-pc-anatomy, b-pc-spread) |
| Epidemiology and risk factors | T1 `h-pc-spread` (b-pc-epi, india block) |
| Clinical presentation | T1 `h-pc-spread` (b-pc-present, pearl) |
| Evaluation (CT, EUS, ERCP, laparoscopy, MRI, PET) | T1 `h-pc-workup` (b-pc-ct, b-pc-eus, b-pc-mri-pet, table) |
| Tumor staging (AJCC 2017, Table 65.1) | T1 `h-pc-staging` (b-pc-ajcc, own stage table) |
| Resectability (Isaji consensus, Table 65.2) | T1 `h-pc-staging` (NCCN table, b-pc-abc); NCCN used as the primary system per the task |
| Pathologic classification, molecular changes | T1 `h-pc-surgery` (b-pc-path) |
| General management: operative considerations (Whipple, PPPD, volume, age, nodes, extended lymphadenectomy, margins, CA19-9, laparoscopic resection) | T1 `h-pc-surgery` (b-pc-whipple, b-pc-nodes-margins, b-pc-prog); CA19-9 in `h-pc-workup` |
| Cause of death and patterns of failure (Table 65.3) | T1 `h-pc-surgery` (b-pc-failure, own table, pearl) |
| RT techniques: dose-limiting tissues | T2 `h-pa-crt` (OAR table) |
| Treatment volumes, fields and doses (2D four-field borders, postoperative fields, RTOG atlas, SIB) | T2 `h-pa-crt` (b-pa-postop-tech, including the old 2D borders); SIB in T3 `h-pl-ablative` |
| Adjuvant: historical prospective studies (GITSG, EORTC, ESPAC-1) | T2 `h-pa-early` |
| Adjuvant systemic therapy (CONKO-001, Ueno, ESPAC-3, ESPAC-4, PRODIGE 24, APACT) | T2 `h-pa-chemo` (JASPAC-01 added) |
| Adjuvant chemoradiation (RTOG 9704, CA19-9, QA, RTOG 0848) | T2 `h-pa-crt` |
| Neoadjuvant rationale, neoadjuvant CRT (MD Anderson, SEER, Golcher, PREOPANC, PREOPANC-2, CONKO-007) | T2 `h-pa-neo`; CONKO-007 in T3 `h-pl-induction` (it is a LAPC trial). Golcher and the SEER analysis left out as superseded by PREOPANC |
| Neoadjuvant chemotherapy (NEONAX, PACT-15, Prep-02, SWOG S1505, ESPAC-5) | T2 `h-pa-neo` (b-pa-neochemo, b-pa-espac5; NORPACT-1 added) |
| Therapy for locally advanced carcinoma, prospective trials (Mayo, GITSG, ECOG 8282, GITSG doxorubicin, Taipei, GITSG SMF, ECOG, FFCD/SFRO, ECOG E4201, SCALOP, LAP07, Table 65.5) | T3 `h-pl-history`, `h-pl-induction`. Taipei 34-patient trial left out (small, superseded by SCALOP) |
| Borderline resectable disease (retrospective MDACC, Fox Chase, UVA series, ECOG phase 2, Tang meta-analysis) | T2 `h-pa-neo` via ESPAC-5 and A021501; the retrospective series left out: superseded by randomised data |
| Dose escalation (Jefferson, IORT, IMRT, Ben-Josef, SBRT, Stanford, Herman, Petrelli, A021501, SMART, MSK ablative) | T3 `h-pl-escalation`, `h-pl-sbrt`; A021501 in T2 `h-pa-neo` |
| Chemoradiation effects on quality of life | T3 `h-pl-palliation` (b-pl-rt-palli, b-pl-support) |
| Targeted therapies and future directions (erlotinib, cetuximab, bevacizumab, RTOG 0411, PARP, immunotherapy, screening) | T3 `h-pl-palliation` (b-pl-systemic). Screening of high-risk individuals left out: not radiation practice. Hedgehog and other early agents left out: no results |
| Summary | Summaries in each topic |

Added beyond the chapter (task focus or newer evidence): NCCN resectability categories, germline testing for all, CA19-9 over 500 (biological BR), Iacobuzio-Donahue autopsy series, JASPAC-01, NORPACT-1, Krishnan BED over 70, Herman SBRT constraints, MR-guided adaptive workflow, coeliac plexus neurolysis and radiosurgery, POLO, NALIRIFOX.

## Drafting notes (builder, 21 Dec 2026)

- Own words, own tables (stage table re-laid; NCCN table built from the guideline, not the book's Isaji table).
- Where the book and a newer source differ: the 8e says pancreatic cancer is the fourth leading cause of US cancer death (2023); the note says about third (Cancer Statistics 2024-2025).

## Verify

1. AJCC 8th edition still current for exocrine pancreas (no AJCC version 9 pancreas chapter as of Dec 2026?).
2. "Third leading cause of cancer death in the US" and 5-year survival 12 to 13% (ACS Cancer Statistics 2025).
3. NCCN table wording (current version): body/tail coeliac over 180 degrees with intact GDA listed as borderline with panel disagreement; IVC contact borderline; variant arterial anatomy.
4. Isaji 2018: CA19-9 over 500 U/mL and ECOG 2 or worse for B and C; vein involvement below the inferior duodenal border = unresectable.
5. Tropical chronic pancreatitis cancer risk (Chari, Pancreas 1994) citation details.
6. Iacobuzio-Donahue JCO 2009;27:1806: about 30% died with locally destructive disease; SMAD4 association.
7. Node count 12 to 15 (NCCN wording "at least 15"? check) and R1 at ink vs 1 mm.
8. PRODIGE 24 5-year OS about 43% quoted in b-pc-prog.
9. NCCN: metal biliary stent preferred; PET-CT in high-risk patients; staging laparoscopy indications.

## Reviewer check (independent reviewer, 21 Dec 2026)

Chapter 65 read once from Drive (PDF pages 4247-4304), not saved. Coverage map checked against every sub-heading; additions:
- Anatomy and spread: lung and pleural spread through caval venous drainage after posterior extension (b-pc-spread).
- Resectability: NCCN unresectable criteria now include contact with the first jejunal SMA branch and the most proximal jejunal vein (b-pc-nccn-table), as in NCCN and the 8e list.
- RT techniques: the 2D four-field borders for body and tail tumours (splenic hilum, left-kidney share) and the lateral-field posterior border added to T2 b-pa-postop-tech.
Originality: b-pc-failure "cause of death" sentence reworded (was close to the book). No book table or caption reproduced; stage and NCCN tables are our own layout.

Verify list, reviewer results:
1. AJCC 8th: could not confirm whether an AJCC version 9 exocrine pancreas chapter exists (facs.org blocked here). Wording changed from "still the current edition" to "the edition registries and trials use". Open.
2. ACS 2025 third leading cause, 5-year about 13%: consistent with ACS Cancer Statistics 2025; the 8e (2023 data) says fourth. Kept, recorded as a book-vs-newer difference.
4. Isaji 2018 criteria (BR-PV, BR-A, vein below the inferior duodenal border = unresectable; aortic involvement unresectable): match the 8e Table 65.2. Confirmed.
5. Chari ST et al. Pancreas 1994;9:62-66: confirmed (Europe PMC, PMID 8108373; 185 TCP patients, Madras; RR about 100; mean age at cancer 45.6).
7. Node count 12 to 15 and extended lymphadenectomy without benefit: match the chapter.
Other numbers in the chapter's range (local failure 50 to 86%, distant 71 to 75% in RTOG 9704, liver up to 92%) checked against the chapter's Table 65.3.
