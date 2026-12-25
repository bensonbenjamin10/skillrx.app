# Media plan: oeso-staging-workup (topic 1 of 4, chapter 59 Esophageal Cancer, Perez & Brady 8e)

One line per level-1 section. 1 picture placed.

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

- `h-oeso-anat`: none. The SCC vs adenocarcinoma table carries it. Wanted later: a drawn diagram of oesophageal regions with incisor distances and Siewert types (we draw it; the book's figures are not CC BY).
- `h-oeso-spread`: none. Wanted later: a CC BY nodal-station map (AJCC stations) if one is found.
- `h-oeso-workup`: `b-oeso-endo-image`, endoscopy of an ulcerated oesophageal SCC with extension to the cardia (Curr Oncol 2026, CC BY).
- `h-oeso-staging`: none. The T/N/M table and algorithm carry it.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| oeso-scc-endoscopy-cardia | https://pmc-oa-opendata.s3.amazonaws.com/PMC13801566.1/curroncol-33-00660-g001a.webp | Endoscopic views of oesophageal squamous cell carcinoma extending to the gastric cardia (Figure 1) | Endoscopy: Curr Oncol 2026;33(11):660, CC BY 4.0, via PMC | e7413f45e0273b15be1e7b85f8c2064a5b54284d47a2eb157a4eb31c978ad488 |

## Drafting notes (builder, 21 Dec 2026)

- Source: Perez & Brady 8e chapter 59 (licensed text read in context, not saved); own words and own tables.
- Coverage checked: anatomy and incisor landmarks, AJCC 8 GEJ rule, Siewert, SCC vs adenocarcinoma risks, lymphatic spread and skip lesions, nodal rates by T, patterns of failure (Welsh 2012), presentation, workup (EUS, PET-CT, bronchoscopy, panendoscopy, laparoscopy, jejunostomy), CALGB 80803, AJCC 8 T/N/M and stage-group sets, prognostic factors (INT 0113 R status), NCCN/ESMO treatment pathway.

## Verify

1. Nodal rates: T1a about 7 to 9%, T1b about 28 to 38% (book's range).
2. "About 6% skip nodal metastases" (Chinese 1,077-patient series as cited in the book).
3. Welsh 2012 MD Anderson: about 50% local failure, about 90% within GTV.
4. India: SCC in roughly 80 to 90% of Indian series; north-east and Kashmir hotspots; Dar NA Br J Cancer 2012 (hookah, nass, hot salt tea).
5. PET-CT finds occult metastases in about 20%; pooled sensitivity for pCR about 0.6.
6. AJCC 8th edition is still the version NCCN uses for the oesophagus (check whether AJCC version 9 for oesophagus has been released).
7. Algorithm: NCCN thresholds for neoadjuvant therapy in cT2N0 (high-risk features) and endoscopic resection for T1a.

## Reviewer checks (21 Dec 2026, independent reviewer; chapter read once from Drive, copy deleted)

- Item 6 confirmed: the AJCC "current staging system 2026" list (facs.org) still gives the 8th edition for oesophagus and GEJ; no version 9 yet.
- Items 1 to 3 and 5 match the chapter (nodal rates, 6% skip, 239-patient MD Anderson failure series, PET 20% and pooled sensitivity 0.62).
- Item 7: algorithm now names the NCCN low-risk cT2 N0 group (under 3 cm, well differentiated) for surgery alone, matching q-oeso-ffcd.
- Added b-oeso-rare-histo (chapter's pathologic classification section had no home); AJCC 8 rule for undifferentiated tumours checked against the AJCC table footnotes.
- Pictures: the endoscopy file was downloaded again from S3; sha256 e7413f45... matches, 1600 x 787, PMC13801566 licence_code "CC BY", looked at: real endoscopy, matches the caption, no face or brand (on-screen "Study Time" labels are blank).
- **WebP import:** the SkillRx image import accepts WebP. services/core/src/adapters/sharp/sharp-images.adapter.ts maps jpeg, png and webp; media.service.ts refuses anything else ("send a JPEG, PNG or WebP"); media.service.test.ts imports a PMC .webp URL. No conversion needed for oeso-scc-endoscopy-cardia.
