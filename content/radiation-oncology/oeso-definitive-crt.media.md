# Media plan: oeso-definitive-crt (topic 3 of 4, chapter 59 Esophageal Cancer, Perez & Brady 8e)

One line per level-1 section. 0 pictures placed (one VMAT vs IMRT axial dose figure, PMC11439471, was rejected: small, half the image mirrored).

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

- `h-oeso-dcrt-why`: none. The trials table carries it.
- `h-oeso-dose`: none. The trials table carries it.
- `h-oeso-volumes`: none placed. Wanted later: a CC BY axial CT contouring figure showing oesophageal GTV, CTV and coeliac nodal CTV (the Wu 2015 atlas is not CC BY).
- `h-oeso-oar`: none. Wanted later: a CC BY DVH comparing lung and heart dose for IMRT vs 3D.

## Drafting notes (builder, 21 Dec 2026)

- Source: Perez & Brady 8e chapter 59 (read in context, not saved); own words.
- Coverage checked: RTOG 85-01, FFCD 9102, Stahl 2005, salvage oesophagectomy, RTOG 0246, INT 0123, ARTDECO, CONCORDE, Chinese 60 vs 50 Gy trial, SCOPE1, RTOG 0436, PRODIGE5, RTOG 1010, KEYNOTE-975, simulation, GTV, Wu 2015 CTV consensus, ENI vs IFI, IMRT, protons (Lin 2020, NRG-GI006), lung and heart dose data, NCCN constraint table.
- Book note: the book's Table 59.5 (normal-tissue constraints) prints a pancreas resectability table by mistake; the constraint table here is built from NCCN.

## Verify

1. ARTDECO (confirmed from ASCO Post report): 260 patients; 3-year local PFS 73% vs 71% (SCC 79 vs 75, adeno 61 vs 61); OS 39% vs 42%; grade 5 10% vs 5%. The book prints different local PFS numbers (52% vs 59%); the trial report was used.
2. CONCORDE: 160 patients; 50 vs 66 Gy; FOLFOX; no OS or local PFS difference (book cites preliminary results).
3. Chinese 60 vs 50 Gy trial (Xu, 319 SCC patients): no OS gain, more pneumonitis.
4. RTOG 85-01 median survival "about 9 vs 14 months" (initial report 8.9 vs 12.5; update 14.1); severe toxicity 3% vs 20%.
5. NCCN allows up to 60 to 66 Gy for cervical oesophagus.
6. NCCN constraint table values: lung V20 20% or less, V10 40% or less, V5 50% or less, mean 20 Gy or less; heart V30 30% or less (closer to 20% preferred), mean under 30 Gy; cord max 45 Gy; kidney V20 33% or less; liver V30 33% or less, mean under 25 Gy.
7. CROSS PTV: GTV + 4 cm craniocaudal (2 cm distal into stomach) and 1.5 cm radial.
8. Wu 2015: gastric margin about 2 cm for definitive, larger at preoperative doses (as summarised in the book).
9. Lin 2020 protons: total toxicity burden 2.3 times higher with IMRT.
10. ITV population margins 1 cm radial, 1.5 cm distal, 1 cm proximal (book's "some authors").

## Reviewer checks (21 Dec 2026)

- ARTDECO confirmed (ASCO Post summary of Hulshof JCO 2021): 260 patients; 3-year LPFS 73% (61.6 Gy) vs 71% (50.4 Gy), SCC 79 vs 75, adeno 61 vs 61; OS 39 vs 42%; grade 5 10 vs 5%. The book's 52% vs 59% is not the trial's published LPFS.
- Chinese 60 vs 50 Gy trial confirmed: 319 analysed, weekly docetaxel-cisplatin; 3-year OS 53.1 vs 52.7%; more grade 3+ pneumonitis at 60 Gy (Clin Cancer Res 2021; 10-year update ASTRO 2025, still no difference).
- CONCORDE: patient number and technique could not be confirmed (book says 160 and IMRT/VMAT; trial registry lists 196 planned and a 3D protocol). Removed the number and the technique from the block, table and card; the negative result stands.
- ENI block: out-of-field nodal failure reworded to "about 10%" to match the book's 8.5% and 11.6%.
- Added b-oeso-gej-nodes (EORTC-ROG/Matzinger 2009 and Meier 2008 junction nodal rules, a resident-level gap) and a cervical row in the CTV table (Wu 2015: CTV not above the cricoid unless disease). Dropped card c-oeso-sim (section had 6 cards; q-oeso-sim covers it).
- Items 4 to 7 and 9 checked against the chapter; NCCN constraint values unchanged.
