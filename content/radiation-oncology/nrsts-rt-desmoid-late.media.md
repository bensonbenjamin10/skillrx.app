# Media plan: nrsts-rt-desmoid-late (topic 2 of 2, chapter 94 Nonrhabdomyosarcoma Soft Tissue Sarcoma in Children, Perez & Brady 8e)

Coverage map for the whole chapter: see nrsts-risk-groups-trials.media.md. This topic teaches Radiation therapy (indications, preop vs postop, dose and volumes, OAR limits, technique, site-specific considerations, margin boost, metastases), Long-term toxicity, and the desmoid and infantile fibrosarcoma management that the chapter only touches (added from current guidance, as the task asked).

## Media per level-1 section

1 picture placed by the reviewer (22 Dec 2026): whole abdominopelvic VMAT plan, after b-nr2-dsrct in `h-nr2-tech`.

- `h-nr2-indic`: none. Comparison table.
- `h-nr2-dose`: none placed. Wanted: CC BY axial CT/MRI with GTV and CTV for a paediatric limb or retroperitoneal NRSTS (the 8e Figures 94.1 and 94.2 are not reusable).
- `h-nr2-tech`: b-nr2-wap-image (WAP plan, 30 Gy in 20, with DVH; the case is peritoneal rhabdomyosarcoma, caption says so; same schedule as DSRCT). OAR table is our own grouping by region.
- `h-nr2-special`: none placed. Wanted: CC BY MRI of an extra-abdominal desmoid, or a clinical photo of congenital infantile fibrosarcoma (no face) before and after larotrectinib.
- `h-nr2-late`: none.

## Verify

1. Dose table: 45 Gy preop (45 to 50.4 without chemotherapy), postop 54 to 55.8 Gy (R0/R1), 59.4 to 64.8 Gy (R2), all 1.8 Gy (8e Table 94.5; ARST0332 protocol). EpSSG 50.4 / 54 / up to 59.4 Gy.
2. ARST0332 R1 boost 10.8 Gy, R2 19.8 Gy (Spunt 2020, confirmed), with in-field failures (Million, IJROBP 2021;110(3):821-830). **ARST1321: the 8e is wrong.** Weiss Lancet Oncol 2020 methods: R1 boost 16.2 Gy recommended but optional; R2 boost 21.6 Gy or re-resection required (protocol schema: boost "required for gross residual disease and optional for positive margins"). Corrected by the reviewer, 22 Dec.
3. CTV 1.5 cm minimum in children; skeletally mature limb 3 cm / 1.5 cm for intermediate or high grade 5 cm or more (8e uses 5 cm; RTOG 0630 used 8 cm), otherwise 2 / 1 cm; PTV 5 mm; 95% of dose to 100% PTV, no more than 10% of PTV over 110%.
4. OAR limits (8e Table 94.6, a selection): cord 50.4, chiasm and optic nerve 54, lens 6, eye 45, heart 30, oesophagus 50% 40, kidneys bilateral 100% 14.4 and 50% 24, liver 100% 23.4 and 50% 30, small bowel 75% 45, bladder and rectum 45 Gy. Lung and cochlea rows left out (ambiguous in the 8e table).
5. ARST0332 dosimetric IMRT vs 3D analysis (8e ref 68; citation not checked).
6. DSRCT whole abdominopelvic RT: Goodman KA et al. IJROBP 2002;54(1):170-176 (21 patients, 30 Gy; grade 4 thrombocytopenia 76%, small-bowel obstruction 33%, 3-year OS 48%, RFS 19%), confirmed 22 Dec. 30 Gy in 20 fractions of 1.5 Gy: MSKCC schedule, also the schedule in the pictured case (Radiat Oncol 2019;14:127). WAP-IMRT with 6 to 10 Gy simultaneous boost: IJROBP 2012;83(1) (MSKCC, 8 patients). The 8e mentions DSRCT only as the exception to no whole-abdomen RT.
7. MSKCC synovial sarcoma whole-lung series: 14 patients, 15 Gy in 10, pulmonary failure-free survival 14% at 18 months, SBRT boost 25 to 30 Gy in 5 in three (8e ref 60).
8. Desmoid: Desmoid Tumor Working Group, Eur J Cancer 2020;127:96-107 (surveillance first, MRI at 1 to 2 then 3 to 6 months); sorafenib (Gounder NEJM 2018;379:2417-2428); nirogacestat DeFi (Gounder NEJM 2023;388:898-912; FDA November 2023 adults); EORTC 62991 (Keus, Ann Oncol 2013;24:2672-2676: 56 Gy, 3-year local control 81.5%). The 8e text says surveillance then surgery; newer guidance puts systemic therapy before surgery. Recorded as a book-vs-guideline difference.
9. Desmoid RT dose 50 to 56 Gy (NCCN, consensus).
10. Infantile fibrosarcoma: ETV6::NTRK3 t(12;15)(p13;q25) (8e prints q26); survival about 90%; VA chemotherapy (Orbach JCO 2010;28:318-323); larotrectinib (Laetsch Lancet Oncol 2018;19:705-714; FDA November 2018). Not in the 8e chapter beyond the fusion and age.
11. Targeted drugs table: tazemetostat (FDA 2020, age 16 and over), atezolizumab for ASPS (FDA 2022, age 2 and over), sirolimus for KHE, crizotinib for IMT, imatinib for DFSP.
12. COG LTFU v6: breast screening after chest RT of 10 Gy or more; echocardiogram frequency by anthracycline dose and chest RT.
13. Doxorubicin 375 mg/m² cap in both trials; cardiomyopathy steeply higher above 500 mg/m² (8e).
14. Al Yami A et al. IJROBP 2010;77(4):1191-1197 citation for no benefit of postoperative boost (as in stsrt-preop-postop-dose).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| wap-vmat-plan-dvh | https://pmc-oa-opendata.s3.amazonaws.com/PMC6631617.1/13014_2019_1333_Fig3_HTML.jpg | Whole abdominopelvic IMRT plan, 30 Gy in 20 fractions, with dose-volume histogram (Figure 3) | Plan and graph: Radiat Oncol 2019;14:127, CC BY 4.0, via PMC | 99cbe54db74dabb162ddd514369eb55b2677f23c2761aada12cc46f0dc8185d9 |

Licence checked in PMC6631617.1.json: license_code "CC BY". 778 x 465 px. Looked at: CT colour washes and a DVH, no face, no brand.

## Reviewer notes (22 Dec 2026, a different agent from the builder)

- Read ch 94 once from Drive and deleted the copy. Coverage map checked against every sub-heading: complete; nothing added.
- Originality: no sentence, table or caption copied or closely paraphrased; tables are our own grouping.
- Desmoid and infantile fibrosarcoma drugs checked: sorafenib (Gounder NEJM 2018;379:2417-2428), nirogacestat (DeFi, NEJM 2023;388:898-912; FDA Nov 2023, adults), EORTC 62991 (Keus, Ann Oncol 2013), larotrectinib (Laetsch, Lancet Oncol 2018; FDA Nov 2018, tumour-agnostic, children included), entrectinib (FDA, age 12 and over 2019, extended to 1 month and over in 2023), VA chemotherapy (Orbach JCO 2010), tazemetostat (FDA Jan 2020, 16 and over), atezolizumab for ASPS (FDA Dec 2022, 2 and over), crizotinib for ALK IMT (FDA Jul 2022, 1 year and over), imatinib DFSP, sirolimus KHE. No change needed.
