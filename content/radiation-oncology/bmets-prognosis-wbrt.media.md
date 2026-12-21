# Media plan: bmets-prognosis-wbrt (topic 1 of 2, chapter 101 Palliation of Brain Metastases, Perez & Brady 8e)

## Coverage map (chapter 101, every sub-heading; builder, 21 Dec 2026, from the licensed 8e text)

Topics: PW = bmets-prognosis-wbrt, SS = bmets-srs-surgery.

| Chapter sub-heading | Where it is taught |
|---|---|
| Brain metastasis (incidence, timing, primary sites, Table 101.1) | PW `b-bm-epi`. US incidence counts left out. |
| Clinical presentation, diagnosis and prognosis (Table 101.2, CT vs MRI, location, systemic workup, RPA, DS-GPA) | PW `b-bm-present`, `b-bm-rpa`, `b-bm-gpa`, `b-bm-gpa-pearl`. Molecular GPA added (newer than the chapter's emphasis). |
| Corticosteroids (Vecht dose trial, regimen) | PW `b-bm-steroid`, `b-bm-steroid-trap`. Dose bands from ASCO-SNO-ASTRO 2021 beside the chapter's regimen. |
| Anticonvulsants (Klein, AAN 2000, fifth trial) | PW `b-bm-seizure`. |
| Whole brain radiotherapy (response, Table 101.3 fractionation, QUARTZ, DeAngelis dementia, Li regression study, RTOG 0933/0614) | PW `b-bm-wbrt-role`, `b-bm-fx`, `b-bm-quartz`, `b-bm-quartz-pearl`, `b-bm-wbrt-tech` (technique from guidelines; chapter has none), `b-bm-dementia-trap`, `b-bm-cog-trials`. Haie-Meder split course left out (obsolete schedule). |
| Hippocampal avoidance WBRT (CC001, Yang, Westover) | PW `h-bm-ha` (all blocks). |
| Targeted agents as an alternative to WBRT in NSCLC (EGFR, ALK, Magnuson, Gerber, FLAURA, ADAURA, ALEX, CROWN, NCT05236946) | PW `b-bm-drugs`, `b-bm-tki-sequence`, `b-bm-drug-pearl`, `b-bm-india`. HER2 breast and melanoma rows added from newer trials. |
| Immunotherapy (Goldberg pembrolizumab, KEYNOTE pooled) | PW `b-bm-drugs` row 3, `b-bm-tki-sequence` (SRS with ICI). KEYNOTE pooled numbers left out (extracranial endpoint). |
| Surgical resection (Table 101.4, Figure 101.1) | SS `h-bs-surgery`. |
| Radiosurgery boost trials (Table 101.5: RTOG 95-08, Kondziolka, Chougule; GPA reanalysis) | SS `b-bs-boost`. Chougule left out (abstract only, no p values). |
| Postoperative or postradiosurgery radiotherapy (Sneed, Regine, E6397, Table 101.6: Patchell 1998, JROSG 99-1, Muacevic, EORTC 22952, N0574, Chang; N107C, Mahajan; JROSG DS-GPA reanalysis) | SS `b-bs-omit`, `b-bs-synthesis`, `b-bs-patchell98`, `b-bs-cavity-trials`. Muacevic and E6397 left out (small; no change to practice); the chapter authors' pro-WBRT reading is reported in `b-bs-synthesis` beside the current guideline position. |
| Radiosurgery for multiple brain lesions (JLGK0901, Li 4-15 trial, CCTG CE.7) | SS `b-bs-jlgk`. |
| Treatment of distant brain recurrences after SRS (BMV, NRG BN009) | SS `b-bs-bmv`, `q-bs-bmv`. |
| Preoperative SRS (PROPS-BM, NRG BN012) | SS `b-bs-preop`. |
| Small cell lung cancer (FIRE-SCLC, NRG CC009, HA-PCI: PREMER, NCT01780675, NRG CC003) | SS `b-bs-sclc`; PW `b-bm-hapci` (cross-reference to the lungrt-sclc-pci note for PCI detail). |
| Repeat whole brain radiotherapy (Wong, Son) | PW `b-bm-reirr`. |
| Concurrent radiosensitizers (Table 101.7) | PW `b-bm-sensitiser-trap`. Trial-by-trial numbers left out (all negative for survival). |
| Leptomeningeal carcinomatosis (diagnosis, CSF, flow studies, proton CSI trial, Table 101.8 IT chemotherapy, RT with IT) | PW `b-bm-lmd`, `q-bm-lmd`. CSF flow studies and IT trial details left out (low yield for RT residents; proton CSI and focal RT kept). |
| Conclusion | Summaries of both topics. |

One line per level-1 section: media or none, why. 1 picture, no video, no lesson (no step-by-step case teaches better than the algorithm in SS).

- `h-bm-prog`: none. Indices are tables. Wanted later: a CC BY MRI of multiple grey-white junction metastases.
- `h-bm-support`: none. Drug decisions; nothing to see.
- `h-bm-wbrt`: none placed. Wanted later: a DRR of opposed-lateral WBRT showing cribriform plate and C1/C2 border (we could draw this).
- `h-bm-ha`: one picture. `b-bm-ha-image`, after `b-bm-ha-tech`: hippocampal-avoidance cranial dose wash (tomotherapy and VMAT) with hippocampi in a low-dose hole. Note: the source plans are HA-PCI (prophylactic), same geometry as HA-WBRT; caption says "cranial irradiation". An Elekta Unity HA-WBRT plan (PMC13815663) was rejected (MR-linac, less typical, busier figure with a DVH).
- `h-bm-systemic`: none. Trials table carries it.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| ha-cranial-dose-tomo-vmat | https://pmc-oa-opendata.s3.amazonaws.com/PMC13050688.1/fonc-16-1790929-g001.jpg | Hippocampal-avoidance cranial irradiation dose distributions, tomotherapy and non-coplanar VMAT (Figure 1) | Plan: Front Oncol 2026;16:1790929, CC BY 4.0, via PMC | 108dfea98e6d5cf20dac17a94cc7c50d8e0476c5695e16f86ce5375dc58c4d26 |

757 × 447 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". No face, no brand visible in the image.

## Drafting notes (builder, 21 Dec 2026)

- Source: Perez & Brady 8e chapter 101 (licensed text, read in context only; nothing saved). Own words, own tables (no book table reproduced; the fractionation and trial tables are re-built with our own columns and selection).
- Consistent with cns-classification-principles: RTOG 90-05 bands, V12 about 10 mL, hippocampal D100% 9 Gy / Dmax 16 Gy, HA margin 5 mm.
- Where newer than the 8e text: steroid dose bands (ASCO-SNO-ASTRO 2021), molecular GPA, HER2/melanoma drug rows, ASTRO 2022 indications for HA-WBRT (survival 4 months or more), drug-first guidance.

## Verify

1. RPA medians 7.1 / 4.2 / 2.3 months (chapter, Gaspar 1997).
2. Original GPA scoring cut-offs (age under 50 / 50-60 / over 60; KPS 90-100 / 70-80 / under 70; 1 / 2-3 / over 3 lesions) and medians 2.6 to 11.0 months (Sperduto 2008, from memory).
3. Lung-molGPA best group median about 47 months ("about 4 years"); 2022 update adds PD-L1 (from memory).
4. Steroid bands 4-8 mg mild, 16 mg severe (ASCO-SNO-ASTRO 2021, Vogelbaum JCO 2022).
5. QUARTZ: 538 patients; QALY 46.4 vs 41.7 days; OS 9.2 vs 8.5 weeks (chapter + Mulvenna 2016).
6. Priestman 84 vs 77 days (chapter Table 101.3); Graham 2010 better brain control with 40 Gy/20 bd (from memory).
7. RTOG 0614 508 patients; CC001 518 patients; HR 0.74 (chapter gives HR, patient counts from memory).
8. Memantine titration and renal dose (RTOG 0614 protocol, from memory).
9. CC001 PTV D2% 37.5 Gy and D98% 25 Gy (protocol, from memory); hippocampal D100% 9 Gy, Dmax 16 Gy.
10. ASTRO 2022: HA-WBRT with memantine for expected survival 4 months or more and no lesion within 5 mm of hippocampus.
11. FLAURA CNS HR 0.48, ORR 91 vs 68% (chapter); ALEX 9.4 vs 41.4% (chapter); CROWN 7 vs 72% (chapter).
12. CheckMate 204 / ABC "about half" intracranial benefit; HER2CLIMB and T-DXd statements (newer than chapter; from memory).
13. Indian EGFR mutation frequency "a quarter to a third" and the Noronha 2013 citation (exact journal and year to check).
14. Leptomeningeal: MRI sensitivity 76% (chapter, Straathof), first CSF about 50% (chapter), Yang 2022 proton CSI 7.5 vs 2.3 months CNS PFS, OS 9.9 vs 6.0 (chapter).
15. Repeat WBRT about 20 Gy in 1.8-2 Gy (chapter: Wong 1996, Son 2012).
16. Location split 80/15/5% (classic Delattre 1988; chapter gives 80% hemispheric only).
