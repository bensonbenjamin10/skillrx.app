# Media plan: srs-necrosis-fractionated (topic 2 of 2, chapter 16 Stereotactic Irradiation of Tumors of the Central Nervous System, Perez & Brady 8e)

## Coverage map

The chapter-wide coverage map (every sub-heading of chapter 16 and where it is taught) is in srs-platforms-dose.media.md. This topic carries: radiation necrosis (biology, diagnosis, treatment), fractionated and staged SRS for large metastases and cavities, preoperative SRS, benign tumours (vestibular and other schwannomas, meningioma, neurocytoma, haemangioblastoma, cavernous malformation), and high-grade glioma.

## Media, one line per level-1 section

- `h-sn-rn`: 1 picture placed (b-sn-pseudo-image): serial MRI of a metastasis enlarging at 4 months and shrinking by 8 months after SRS with a checkpoint inhibitor. Wanted later: a perfusion MRI pair (low rCBV necrosis vs high rCBV tumour).
- `h-sn-frac`: none. BED table and algorithm carry it.
- `h-sn-benign`: none placed. Wanted later: CC BY T1 and CISS MRI of a Koos III/IV vestibular schwannoma.
- `h-sn-glioma`: none. Trial results only.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| srs-mets-pseudoprogression-ici | https://pmc-oa-opendata.s3.amazonaws.com/PMC13589733.1/13244_2026_2398_Fig11_HTML.webp | Transient enlargement of a brain metastasis after SRS with checkpoint inhibitor therapy (Figure 11) | Scan: Insights Imaging 2026;17:231, CC BY 4.0, via PMC | 65b5ffa6a96b60783415aec470c3659d2056d8fef034a63de6b4990fef8a4af3 |

1600 x 606 px; licence checked in the S3 JSON (license_code "CC BY"). No faces or brand names.

## Drafting notes (builder, 22 Dec 2026)

- Own words; no chapter table reproduced. The BED table is our own calculation.
- Not repeated (cross-referred by exact title): N107C, Mahajan, cavity contouring, PROPS-BM and NRG BN012 (bmets-srs-surgery); necrosis basics (rtse-fatigue-fibrosis); AVM, trigeminal neuralgia, tremor, epilepsy (benign-srs-functional); pituitary series (pitrt-*); paraganglioma (skullbase-paraganglioma); spinal schwannoma and haemangioblastoma (spinal-benign-srs-cord-tolerance); fractionated meningioma dose (cns-meningioma-lymphoma-ependymoma); RTOG 1205 (cns-glioblastoma).
- For the consistency pass: cns-meningioma-lymphoma-ependymoma b-mx-g1-volume puts the dural tail in the grade 1 GTV for fractionated RT; this note (following the 8e chapter and EANO/ISRS consensus for SRS) says it is not added routinely for grade 1 SRS. Not contradictory in setting, but worth aligning wording.

## Verify

1. CTCAE v5 "Central nervous system necrosis" grade wording (grade 2: moderate symptoms, corticosteroids indicated).
2. Martin AM et al. JAMA Oncol 2018: symptomatic RN ~20% with ICI vs ~7% without.
3. Levin 2011: 14 patients, 7.5 mg/kg q3w x4, all bevacizumab patients responded, none on placebo.
4. Xu 2018 IJROBP: bevacizumab vs corticosteroids, temporal lobe necrosis after NPC RT: response ~65.5% vs 31.5%.
5. Imaging table thresholds deliberately left without numbers (rCBV and amino-acid PET cut-offs vary).
6. Murai 2014 dose levels; Kim (Gamma Knife 3-fraction escalation, 24/27/30 Gy: RN 0/13/37%, LPFS 65/80/75%) author first name and year not checked.
7. Minniti 2016: 289 patients >2 cm; 1-year LC 77% vs 91%, RN 18% vs 9%.
8. Angelov 2018: 54 patients, 63 metastases, 15 Gy + 15 Gy, median 34 days, 6-month control 88%, ARE 11%.
9. Eitz 2020 JAMA Oncol: 558 patients, median 30 Gy/5 (median dose taken from the chapter), LC 84%/75%, RN 8.6%, LMD 13.1%.
10. Patel 2016 Neurosurgery: LMD 3.2% vs 16.6%, symptomatic RN 4.9% vs 16.4% at 2 years. The 404-patient preop single vs fractionated analysis: LR 16.3% vs 2.9% (author not named).
11. Alliance A071801 design (single vs 5-fraction cavity SRS) and current status.
12. Vestibular schwannoma: Flickinger 2004 (313 patients; 98.6% at 7 years; useful hearing 78.6%); Akpinar 2016 (88% vs 55%); Combs (SRS 169 vs FSRT 291; useful hearing ~84% vs 86%); V-REX (Dhayalan JAMA 2023; 100 patients, 42%); Pikis Koos IV (627 patients, 94.1%, 10-year PFS 87.6%, facial 3%, shunt 6%; journal and year to check); post-SRS transient swelling 6-18 months (general literature, not from the chapter).
13. Koos grade definitions; NF2-related schwannomatosis nomenclature (2022).
14. Jugular foramen (Kano, 92 patients, 87% at 5 years) and ocular motor (Langlois, 25 patients, 92%) schwannomas.
15. Meningioma: Flickinger 2003 (219 unbiopsied, 93.2%); DiBiase 2004 dural tail; atypical/anaplastic multicentre 5-year PFS 33.6% (Shepard); grade 2-3 dural margin 5-15 mm (chapter).
16. Central neurocytoma: WHO CNS5 grade 2; atypical MIB-1 threshold (chapter says ≥2%, meta-analysis >3%); SRS PFS ~89%/80%.
17. Haemangioblastoma: Kano 2015 (186 patients, 517 lesions, 89%/79%); belzutifan approval for VHL-associated CNS haemangioblastoma (FDA 2021).
18. Cavernous malformation bleed rates 0.5%, 4.5% and ~32%/year (chapter); ~1%/year after SRS; AHA/Angioma Alliance 2017 stance not quoted.
19. RTOG 93-05 (Souhami 2004): 203 patients, 13.5 vs 13.6 months. Stanford 5-fraction escalation (Azoulay/Pollom): median OS 14.8 months, 12-month ARE 38%.
20. Clarke (bevacizumab + 27/30/33 Gy in 3) recurrent HGG.

## Reviewer check (independent reviewer, 22 Dec 2026)

Confirmed or corrected against primary sources (abstracts):
- Kim KH et al. J Neurosurg 2020;133(3):675-684: 46 analysed (60 eligible); 24/27/30 Gy in 3; 6-month cumulative RN 0/13/37%; 12-month local PFS 65/80/75%. Note now names the author, journal and time points.
- Murai 2014 is Clin Oncol (R Coll Radiol) 26(3):151-158, not IJROBP (corrected).
- PROPS-BM preoperative SF vs FSRS: Prabhu RS et al. IJROBP 2024;118(3):650-661: 404 patients, 416 lesions, 78.5% single fraction; median 15 Gy vs 24 Gy/3; 2-year LR 16.3% vs 2.9% (P = .004); no difference in ARE or LMD. Now named in b-sn-cavity. Consistent with bmets-srs-surgery, which cites the earlier 2021 PROPS-BM cohort (242 patients) separately.
- Pikis S et al. J Neurosurg 2023;138(2):405-412: 627 patients, 12 Gy, 8.7 cm³, control 94.1%, facial worsening 19 (3.0%), 33 shunted (5.3%, not 6%: corrected). The 5/10-year PFS (92.3/87.6%) could not be confirmed from the abstract and was replaced by serviceable hearing 65%/44.6% at 5/10 years (abstract).
- Martin AM et al. JAMA Oncol 2018;4(8):1123-1124: 480 patients; symptomatic RN 23/115 (20.0%) with immunotherapy vs 25/365 (6.8%) without; HR 2.56. Matches.
- Xu Y et al. IJROBP 2018;101(5):1087-1095 (citation corrected from 101(3):618-627): bevacizumab 5 mg/kg q2w x4 vs methylprednisolone; response 65.5% vs 31.5% (P < .001). Matches "two-thirds against one-third".
- Levin 2011 IJROBP 79(5):1487-1495: 14 patients; 0/7 placebo vs all bevacizumab-treated (5/5 randomised, 7/7 crossover) responded. Matches.
- Eitz 2020, Minniti 2016, Angelov 2018, Patel 2016, Flickinger 2004/2003, Akpinar 2016, V-REX, Combs 2015, Kano 2015/2018, Langlois 2021, Shepard 2021, Hung 2020, Souhami 2004, Pollom/Azoulay, Clarke 2017: figures match the chapter.
- Belzutifan wording corrected (FDA 2021; the chapter does not discuss it, rather than "after the 8e evidence base").
- Originality: b-sn-rn-what opening reworded away from the chapter's sentence.
Still uncertain: AHA/Angioma Alliance cavernous malformation stance not quoted; Soltys HyTEC VS citation pages not rechecked.
