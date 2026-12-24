# Media plan: oeso-palliation-toxicity (topic 4 of 4, chapter 59 Esophageal Cancer, Perez & Brady 8e)

One line per level-1 section. 2 pictures placed.

## Coverage map (reviewer, 21 Dec 2026; Perez 8e ch 59 sub-headings -> topic and section)

S = oeso-staging-workup, N = oeso-neoadjuvant-trimodality, D = oeso-definitive-crt, P = oeso-palliation-toxicity.

| Chapter sub-heading | Where it is taught |
|---|---|
| Anatomy (regions, incisor landmarks, GEJ rule, Siewert) | S `h-oeso-anat` (b-oeso-anat, b-oeso-gej) |
| Lymphatic drainage | S `h-oeso-spread` (b-oeso-lymph, b-oeso-nodal-pattern) |
| Epidemiology and risk factors | S `h-oeso-anat` (b-oeso-risk, histology table, india block). Left out: US incidence figures and the gene-by-gene list (not used in radiation decisions) |
| Natural history and patterns of spread (nodal rates by T, skip nodes, GEJ nodal maps) | S `h-oeso-spread`; GEJ nodal map (Erlangen/EORTC-ROG) in D `h-oeso-volumes` (b-oeso-gej-nodes, added by reviewer) |
| Local failure | S b-oeso-gtv-pearl, b-oeso-fail-surgery |
| Clinical presentation | S b-oeso-present |
| Diagnostic workup (EUS, PET, CALGB 80803, feeding access) | S `h-oeso-workup` |
| Staging systems (AJCC 8th; still current in 2026) | S `h-oeso-staging` |
| Pathologic classification (rare histologies) | S b-oeso-rare-histo (added by reviewer) |
| Prognostic factors | S b-oeso-prog |
| General management: surgery with curative intent, cervical oesophagus | N `h-oeso-surg`; S algorithm |
| General management: palliative treatment | P `h-oeso-pall` |
| Simulation | D b-oeso-sim |
| Target design, field design (CTV, ENI vs IFI, cervical technique, GEJ nodes, motion margins, IMRT, protons) | D `h-oeso-volumes`; population ITV margins in D india block |
| Dose constraints (book Table 59.5 is a misprint: a pancreas table) | D `h-oeso-oar` (built from NCCN) |
| Doses of radiation (INT 0123, ARTDECO, CONCORDE, Chinese 60 vs 50 Gy, SCOPE-2 ongoing) | D `h-oeso-dose`. Left out: SCOPE-2 and the Chinese 66 Gy SIB trial (no results) |
| Brachytherapy (technique) | P `h-oeso-brachy` |
| Results: surgery alone (HIVEX, Japanese transhiatal vs thoracoabdominal) | N b-oeso-surg-types, b-oeso-r0-pearl. Left out: Japanese left thoracoabdominal trial (surgical detail) |
| Results: radiation therapy alone | D b-oeso-rt-alone |
| Preoperative RT; postoperative RT; postoperative CRT (INT 0116) | N b-oeso-single |
| Preoperative chemotherapy (INT 0113, OEO2, OE05, MAGIC, ACCORD 07) | N b-oeso-periop. Left out: OE05 and ST03 bevacizumab (negative, no RT relevance) |
| Preoperative CRT vs surgery alone (Walsh, Urba, Bosset, Burmeister, CALGB 9781, CROSS, FFCD 9901, NEOCRTEC5010, meta-analyses) | N `h-oeso-cross`. Urba, Burmeister and CALGB 9781 named only through the meta-analysis conclusion (superseded by CROSS) |
| Preoperative CRT vs chemotherapy (POET, Scandinavian, Neo-AEGIS, NExT, TOPGEAR, ESOPEC, FLOT4) | N `h-oeso-adeno`. Scandinavian phase II left out (superseded) |
| RT alone vs CRT (RTOG 85-01); CRT vs surgery equivalence | D `h-oeso-dcrt-why` |
| Novel chemoradiation and immunotherapy (SCOPE1, RTOG 0436, PRODIGE5, RTOG 1010, CheckMate 577, KEYNOTE-975) | D b-oeso-chemo; N `h-oeso-adjuvant`. Left out: erlotinib and SAKK 75/08 (not practice) |
| CRT vs CRT plus surgery (FFCD 9102, Stahl, salvage oesophagectomy, RTOG 0246, preSANO, SANO) | D b-oeso-crt-vs-surg, b-oeso-salvage; N b-oeso-organ (SANO 2025 result added by reviewer) |
| Brachytherapy results and ABS tables (RTOG 92-07, I-125 stent, SIEGE, Dutch EBRT comparison, IAEA) | P `h-oeso-brachy`. Left out: the 65-patient stent vs 7 Gy x 3 trial (small) |
| Palliative treatment (TROG 03.01, fistula) | P `h-oeso-pall`, `h-oeso-rert` |
| Reirradiation | P b-oeso-rert |
| Treatment sequelae (acute, late, lung and heart dose-volume data) | P `h-oeso-tox`; D b-oeso-lung, b-oeso-heart |
| Future considerations, summary | Left out: open questions only; the answered ones are in the topics |

- `h-oeso-pall`: none. The options table carries it.
- `h-oeso-brachy`: `b-oeso-applicator-image` (applicators of 6, 10 and 13 mm with transfer tube) and `b-oeso-bt-plan-image` (HDR dose distribution around the applicator on CT), both J Pers Med 2025, CC BY.
- `h-oeso-rert`: none. Wanted later: CC BY CT or oesophagogram of a tracheo-oesophageal fistula.
- `h-oeso-tox`: none. The CTCAE table carries it.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| oeso-bt-applicators | https://pmc-oa-opendata.s3.amazonaws.com/PMC12843427.1/jpm-16-00013-g002.jpg | Endo-oesophageal brachytherapy applicators of 6, 10 and 13 mm with transfer tube (Figure 2) | Photograph: J Pers Med 2025;16(1):13, CC BY 4.0, via PMC | 97b3f34544661dc1645a936249c75d62055553b16b702548264cc1f64ba86f4d |
| oeso-bt-hdr-plan | https://pmc-oa-opendata.s3.amazonaws.com/PMC12843427.1/jpm-16-00013-g001.jpg | HDR oesophageal brachytherapy dose distribution around the applicator (Figure 1) | Treatment plan: J Pers Med 2025;16(1):13, CC BY 4.0, via PMC | 45ba084ccf856978b621c27c44757fe870fdff49d829f82fe9fdf89c649c2fd2 |

## Drafting notes (builder, 21 Dec 2026)

- Source: Perez & Brady 8e chapter 59 (read in context, not saved); own words.
- Coverage checked: dysphagia scoring, palliative EBRT schedules, TROG 03.01/NCIC ES.2, stents, ROCS, HDR technique, SIEGE, Dutch EBRT vs brachytherapy comparison, IAEA trial, I-125 seed stent trial, ABS 1997 guidance, RTOG 92-07, fistula management, re-irradiation series and meta-analysis, acute and late toxicity, CTCAE v5, NCCN follow-up, TMC palliative paclitaxel trial.

## Verify

1. TROG 03.01: 220 patients; relief 45% vs 35%; grade 3 to 4 toxicity 36% vs 16%; median OS about 7 months both.
2. ROCS (UK): RT after stent did not reduce dysphagia deterioration or improve survival; fewer bleeding events (from memory; check Adamson, Lancet Gastroenterol Hepatol 2021).
3. SIEGE: 209 patients; 12 Gy single fraction; complications 21% vs 33%.
4. IAEA (Rosenblatt 2010): 219 patients; HDR 8 Gy x 2 with or without 30 Gy/10; 18% absolute at 200 days.
5. Zhu 2014 I-125 stent: 160 patients; 177 vs 147 days.
6. ABS 1997 schedules and contraindications; applicator 6 to 10 mm.
7. RTOG 92-07: fistula about 12% crude, 1-year actuarial 18%.
8. Dysphagia score wording (Mellow-Pinkas style, 0 to 4).
9. NCCN follow-up intervals.
10. "HDR units widely available in India" (general statement; no number given).

## Reviewer checks (21 Dec 2026)

- ROCS confirmed (Adamson, Lancet Gastroenterol Hepatol 2021, PMC7955283): 220 patients; 20 Gy/5 or 30 Gy/10 after stent; dysphagia deterioration 45% vs 49% (NS); median OS 18.9 vs 19.7 weeks; fewer bleeding events with EBRT (sHR 0.52).
- IAEA trial: the endpoint is dysphagia relief, not "dysphagia-free survival"; block and card reworded.
- TROG 03.01, SIEGE, I-125 stent, RTOG 92-07 and ABS schedules match the chapter. CTCAE v5 oesophagitis grades checked.
- Pictures re-downloaded from S3: sha256 of both files match the table; 723 x 525 and 771 x 360 (long side over 640); PMC12843427 licence_code "CC BY"; looked at both: real applicator photo and a real planning screen, matching captions, no faces or brands.
