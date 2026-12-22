# Media plan: cardtum-primary-sarcoma (topic 1 of 2, chapter 60 Tumors of the Heart, Pericardium, and Great Vessels, Perez & Brady 8e)

## Coverage map (chapter 60 sub-headings, PDF pages 3850-3883)

The chapter is about 19k tokens, so two topics: this one (primary heart and great-vessel tumours, radiation technique) and
cardtum-metastases-pericardial (metastases, effusion, pericardial mesothelioma, heart tolerance).

| Chapter sub-heading | Where it is taught |
| --- | --- |
| Anatomy | Left out as a section: general cardiac anatomy is MBBS knowledge; the parts that matter (chambers, valves, conduction tissue, coronaries, pericardium) appear in b-ct-sides, b-ct-sbrt-oar and b-ct-volumes |
| Incidence and epidemiology: primary tumours, benign types, Carney complex, rhabdomyoma | h-ct-what: b-ct-scale, b-ct-benign, b-ct-carney |
| Incidence: malignant primaries, sarcoma subtypes (Table 60.1), lymphoma | b-ct-malignant, b-ct-sarc-table (our own site-and-clue table, not the book's case-count table) |
| Incidence: pericardial primaries | cardtum-metastases-pericardial h-cm-meso |
| Incidence: metastases (Table 60.2) | cardtum-metastases-pericardial h-cm-mets |
| Incidence: great-vessel tumours | b-ct-gv |
| Natural history: myocardium (myxoma, sarcoma) | b-ct-benign (myxoma), b-ct-malignant, b-ct-prog, b-ct-local |
| Natural history: pericardium | cardtum-metastases-pericardial b-cm-meso-nh |
| Natural history: great vessels | b-ct-gv, b-ct-pe-trap |
| Clinical presentation (Table 60.3) | h-ct-workup: b-ct-present, b-ct-sides (own table by location) |
| Diagnostic workup (Table 60.4), imaging modalities, catheterisation | b-ct-imaging, picture b-ct-image. Gallium/thallium and blood-pool scintigraphy left out: obsolete |
| Staging system and pathologic classification (Table 60.5) | b-ct-prog (no staging), b-ct-benign, b-ct-sarc-table; WHO 2021 added |
| Prognostic factors | b-ct-prog, b-ct-local, b-ct-series |
| Management: primary pericardial tumours | cardtum-metastases-pericardial b-cm-meso-tx, b-cm-meso-rt |
| Management: benign cardiac tumours | b-ct-surgery (last sentences), b-ct-benign |
| Management: malignant primaries (surgery, chemo, transplant, autotransplant, lymphoma) | h-ct-surgery: b-ct-surgery, b-ct-systemic, b-ct-algo |
| Management: metastatic tumours | cardtum-metastases-pericardial h-cm-effusion |
| Management: great vessels | b-ct-gv, b-ct-rt-ind |
| Radiotherapy: indications, dose, volumes, nodes, altered fractionation, palliation | h-ct-rt: b-ct-rt-ind, b-ct-dose, b-ct-volumes. Hyperfractionation with iododeoxyuridine (single case) left out: anecdotal |
| Radiotherapy: technique (3D, IMRT, 4DCT, SBRT, particles, IGRT, gating, MR-guided) | b-ct-tech, b-ct-dose rows, picture b-ct-mrplan |
| Radiotherapy: normal tissue tolerance (Emami, QUANTEC heart, lung, oesophagus) | b-ct-oar, b-ct-sbrt-oar; RIHD in cardtum-metastases-pericardial h-cm-rihd |
| Results (Sagerman case, surgical series, carbon ion, recurrence salvage, metastases, great vessels) | b-ct-series, b-ct-dose (carbon row), b-ct-gv; Sagerman 1964 case left out (historical); salvage of recurrence folded into b-ct-tech (SBRT for recurrence) |
| Treatment sequelae (Lestuzzi, doxorubicin) | b-ct-dox-trap; Lestuzzi in cardtum-metastases-pericardial b-cm-late |
| Task focus: cardiac radioablation for ventricular tachycardia | Left out: chapter 60 does not cover it (STAR/ENCORE-VT belong to a future non-oncology note) |

## Media per section

- `h-ct-what`: none. Tables carry it.
- `h-ct-workup`: 1 picture, b-ct-image (right atrial angiosarcoma on CT and MRI).
- `h-ct-surgery`: none. Series table and algorithm.
- `h-ct-rt`: 1 picture, b-ct-mrplan (MR-guided SBRT plans). Wanted later: a CC BY 3D conformal plan for a great-vessel sarcoma with DVH.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| cardiac-angiosarcoma-ct-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC7600236.1/diagnostics-10-00776-g002.jpg | Right atrial angiosarcoma on CT and cardiac MRI (Figure 2) | Scan: Diagnostics (Basel) 2020;10(10):776, CC BY 4.0, via PMC | 9d407d655df6400d3608c33c1b48788095250012794f2e9fc168440f8d056989 |
| cardiac-sarcoma-mrgrt-plans | https://pmc-oa-opendata.s3.amazonaws.com/PMC7995725.1/13014_2021_1791_Fig1_HTML.jpg | MR-guided stereotactic plans for primary cardiac sarcoma (Figure 1) | Plan: Radiat Oncol 2021;16:60, CC BY 4.0, via PMC | b79b4b7ece29f0ff272758481f740d0502295ef70af0c0445e538ecc69a75bd0 |

Licences checked in PMC7600236.1.json and PMC7995725.1.json: license_code "CC BY". Sizes 766 x 870 and 783 x 761 px. No faces, no brand names visible in the images (the MR-linac vendor is named only in the article text).

## Drafting notes (builder, 22 Dec 2026)

Source: licensed Perez & Brady 8e chapter 60 (read once, not stored). Own words, own tables. Newer than the 8e: WHO 2021
naming (undifferentiated pleomorphic sarcoma instead of MFH; intimal sarcoma with MDM2), QUANTEC replaces Emami for heart
limits (the 8e quotes both), neoadjuvant chemotherapy for right-heart sarcoma (Houston Methodist), MR-guided SBRT series.

## Verify

1. Autopsy incidence of primary cardiac tumours about 0.02% (Reynen 1996) and secondary over 20 times commoner (Lam 1993).
2. Myxoma about 80% left atrial (8e: left 6 to 7 times right).
3. Angiosarcoma share of cardiac sarcomas "a quarter to a third" (8e pooled table 28%; other series up to 37%).
4. MDM2 amplification in left atrial intimal sarcomas, WHO 2021 thoracic volume.
5. Burke & Virmani great-vessel series: 45 AFIP cases; IVC female:male 3:1; median survival aorta 5, PA 23, IVC 37 months (not quoted in the note). Reference title "Sarcomas of the great vessels: a clinicopathologic study", Cancer 1993.
6. Operative mortality 8 to 9% for malignant tumours (8e).
7. Putnam 1991: median 11 months, 24 vs 10 months by completeness, 2-year 14%. Burke 1992: 12 vs 3 months with adjuvant therapy. Llombart-Cussac 1998: 22 vs 7 months.
8. Houston Methodist neoadjuvant chemotherapy for right-heart sarcoma (Abu Saleh WK, Ramlawi B et al., Ann Thorac Surg 2017): more R0 and longer survival; numbers left out deliberately.
9. Dose table: 45 to 50 Gy R0, +10 to 20 Gy boost, about 70 Gy definitive, great vessels 60 to 70 Gy gross (all 8e). Not from a guideline: no guideline covers cardiac sarcoma.
10. SBRT doses 24 to 36 Gy in 3 to 5 (Bonomo), 33 Gy in 3 (Soltys); Corradini 2021: 4 patients, mean GTV dose 38.9 Gy (30.1 to 41.1) in 5 fractions, recurrent after surgery. The note says "about 35 to 40 Gy in 5" and the caption "35 to 41 Gy": check rounding.
11. Carbon ion 64 Gy (RBE) in 16 fractions (Japanese report; the 8e calls it both "cardiac sarcoma" and "angiosarcoma").
12. QUANTEC heart: pericardial mean under 26 Gy, V30 under 46%; V25 under 10% for under 1% 15-year cardiac mortality. Lung V20 30 to 35%, MLD 20 to 23 Gy. Oesophagus mean under 34 Gy. Cord 50 Gy, 0.2%.
13. AAPM TG-101 and UK SABR Consortium named for SBRT limits without numbers.
14. India block: NCG referral and PM-JAY package coverage of sarcoma chemotherapy and RT (general statement; check package names if a reviewer wants specifics).

## Review (independent reviewer, 22 Dec 2026)

Chapter 60 read once from Drive (not stored). Coverage map checked against the chapter's sub-headings: complete; no
gaps a resident needs. Originality: no sentence, table or caption copied or closely paraphrased; tables are our own.
Pictures downloaded and viewed: both real, match captions, no faces or brands; sha256 and CC BY licences re-checked.

Confirmed or fixed against sources:
- Verify 8 (Houston Methodist): Abu Saleh WK, Ramlawi B et al. Ann Thorac Surg 2017;104(1):90-96. 44 right-heart
  sarcomas (68% angiosarcoma), 73% neoadjuvant chemotherapy; median survival about 20 vs 9.5 months; R0 53.5 vs R1 9.5
  months; authors conclude it enhances R0 resectability. Numbers now added to b-ct-systemic and c-ct-neo.
- Verify 10 (SBRT): Corradini 2021 (Radiat Oncol 16:60, PMC7995725): 4 patients, all recurrent after surgery; prescribed
  5 x 7 Gy (3 patients) and 5 x 6 Gy (1); mean GTV dose 38.9 Gy (30.1-41.1). Fixed r-cd-sbrt ("30 to 35 Gy in 5,
  mean GTV about 39 Gy"), the b-ct-mrplan caption and q-ct-sbrt (now "roughly 24 to 36 Gy in 3 to 5").
- Verify 11 (carbon ions): Aoka 2004 (Lancet Oncol 5:636) was a right atrial angiosarcoma, 64 Gy (RBE) in 4 Gy
  fractions (16), locally controlled at 18 months, lung metastases at 4 months (per Corradini 2021 table 5 and the 8e).
  A separate 2020 Japanese case (spindle cell sarcoma, PMC7528050) used the same 64 Gy in 16. Row r-cd-c now names Aoka.
- Verify 12: QUANTEC heart, lung, oesophagus and cord numbers match Gagliardi, Marks, Werner-Wasik and Kirkpatrick 2010.
- Verify 7, 5, 6: match the 8e text and its cited sources (Putnam 1991, Burke 1992, Llombart-Cussac 1998, Burke and
  Virmani Cancer 1993;71:1761).
Still uncertain: Verify 14 (PM-JAY package names) left general.
