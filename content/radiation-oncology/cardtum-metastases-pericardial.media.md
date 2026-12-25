# Media plan: cardtum-metastases-pericardial (topic 2 of 2, chapter 60 Tumors of the Heart, Pericardium, and Great Vessels, Perez & Brady 8e)

## Coverage map

The full sub-heading map for chapter 60 is in cardtum-primary-sarcoma.media.md. This topic teaches:

| Chapter sub-heading | Where it is taught |
| --- | --- |
| Incidence: metastases to heart and pericardium, routes, Table 60.2 | h-cm-mets: b-cm-freq, b-cm-source (own table), b-cm-pearl |
| Incidence and natural history: pericardial primaries (mesothelioma, McGehee review) | h-cm-meso: b-cm-meso-epi, b-cm-meso-nh, picture b-cm-image |
| Prognostic factors: malignant effusion survival after drainage | b-cm-manage |
| Management: primary pericardial tumours (palliation, resection, chemo, RT volume) | b-cm-meso-dx, b-cm-meso-tx, b-cm-meso-rt. Intracavitary P-32 and Au-198 left out: obsolete |
| Management: metastatic tumours of heart and pericardium | h-cm-effusion: b-cm-tamp, b-cm-manage, b-cm-options, b-cm-algo |
| Radiotherapy: pericardial mesothelioma dose (40 Gy whole heart, 64 Gy focal), nodes; palliative schedules | b-cm-meso-rt, b-cm-rt |
| Radiotherapy: heart tolerance, RIHD, Emami and QUANTEC | h-cm-rihd: b-cm-rihd, b-cm-tol |
| Results: metastases (Cham series, survival 3 to 4 months, window control up to 90%) | b-cm-rt, b-cm-manage, b-cm-options (r-cmo-window) |
| Treatment sequelae (Lestuzzi, doxorubicin) | b-cm-late |

## Media per section

- `h-cm-mets`: none. Table carries it.
- `h-cm-effusion`: none placed. Wanted later: a CC BY echocardiogram of tamponade (right ventricular diastolic collapse).
- `h-cm-meso`: 1 picture, b-cm-image (pericardial mesothelioma on CT).
- `h-cm-rihd`: none. Wanted later: a heart-substructure contouring atlas figure (CC BY).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| pericardial-mesothelioma-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC6195937.1/bjrcr.20150295.g001.jpg | Primary pericardial mesothelioma on contrast CT (Figure 1) | Scan: BJR Case Rep 2016;2(1):20150295, CC BY 4.0, via PMC | 2c52d69ab121171deb3ce86c03011c558eea4b005c0377c713379a4202697d24 |

Licence checked in PMC6195937.1.json: license_code "CC BY". 779 x 221 px (long side over 640). No faces or brand names.

## Drafting notes (builder, 22 Dec 2026)

Newer than the 8e: ESC 2025 myocarditis and pericarditis guideline items (replacing ESC 2015) (extended drainage, intrapericardial cisplatin or thiotepa,
window, balloon pericardiotomy, RT for radiosensitive tumours); Darby 2013 and ESC 2022 cardio-oncology for heart dose;
CheckMate 743 named as pleural-only; BAP1/MTAP for mesothelioma; INDEX-TB for the Indian differential.

## Verify

1. Cardiac metastases in up to about 1 in 5 cancer deaths at autopsy (8e: up to 20%).
2. Table shares: lung about half (8e 47%), upper GI about a fifth (19%), breast under a tenth (7%), melanoma 5%, lymphoma and leukaemia about a sixth (17%).
3. Melanoma: "about half of those dying of melanoma have heart deposits" (autopsy series range roughly 45 to 65%; Bussani 2007 and older Glancy and Roberts). Confirm wording.
4. ESC 2015 (Adler): extended drainage class I; intrapericardial cisplatin (lung) and thiotepa (breast) IIa; RT for radiosensitive tumours (lymphoma, leukaemia) IIa; surgical window when pericardiocentesis cannot be done; balloon pericardiotomy IIb. Check whether the ESC 2025 myocarditis and pericarditis guideline changed any of these.
5. Cham 1975 (Radiology): 38 patients, 61% response, 3 to 4 months; lymphoreticular 6/7, breast 11/16, others 6/15; doses 25 to 30 Gy and 15 to 20 Gy. Reference year and journal to confirm.
6. Median survival after drainage of malignant effusion 3 to 4 months (8e).
7. McGehee review: 103 cases 2000 to 2016, median age 55, men 61%, autopsy diagnosis 16%, platinum chemotherapy 13 vs 0.5 months. Journal and year (Clin Lung Cancer 2019) to confirm.
8. Pericardial mesothelioma dose: whole heart about 40 Gy, focal up to 64 Gy (8e, single reference).
9. Darby 2013: 7.4% per Gy, no threshold, within 5 years, Scandinavian women treated 1958 to 2001.
10. QUANTEC heart numbers as in topic 1.
11. Lestuzzi: 17 patients, follow-up 5 to 137 months; AF 3, hypokinesis 2, constriction 1.
12. Electrical alternans, Beck triad, echo signs: standard cardiology teaching.
13. INDEX-TB 2016 pericardial TB workup (ADA, Xpert); NTEP algorithm name.

## Review (independent reviewer, 22 Dec 2026)

Chapter 60 read once from Drive (not stored). Coverage map checked against the chapter: complete (window or sclerosis
control "up to 9 of 10" added to r-cmo-window, which the map promised but the text lacked). Originality: no copied
sentences, tables or captions. Picture downloaded and viewed: real, matches caption, no faces or brands; CC BY re-checked.

Confirmed or fixed against sources:
- Verify 3 (melanoma): Bussani 2007 (J Clin Pathol 60:27, PMC1860601) found heart metastases in 27.8% of melanoma
  deaths (pleural mesothelioma 48.4%, by contiguity); a 2023 systematic review (PMC9939187) gives 28-64% across autopsy
  series and under 2% recognised in life. "About half" replaced by "roughly 28 to 64%" in r-cms-mel and q-cm-source;
  pearl now notes mesothelioma's direct spread.
- Verify 4 (ESC): the ESC 2025 Guidelines for the management of myocarditis and pericarditis (Schulz-Menger, Imazio et
  al., Eur Heart J 2025, doi 10.1093/eurheartj/ehaf192; Recommendation Table 21) replace ESC 2015. Pericardiocentesis
  for tamponade I C; extended drainage 3-6 days I B; cytology I C; systemic treatment I C; diagnostic pericardiocentesis
  IIa C; pericardial/epicardial biopsy IIb C; intrapericardial therapy for effusions refractory to systemic therapy IIb C
  (text: cisplatin in lung, thiotepa in breast). Recurrence over 50%; window and balloon pericardiotomy for recurrence;
  radiation "very effective" in lymphoma and leukaemia (text, no class). Nearly two-thirds of effusions in known cancer
  are non-malignant. b-cm-manage, r-cmo-instil, b-cm-rt, b-cm-trap, c-cm-instil, references and source.guidelines
  updated; new card c-cm-nonmalig.
- Verify 5 (Cham): Cham WC, Freiman AH, Carstens PH, Chu FC. Radiology 1975;114(3):701-704. Numbers match.
- Verify 7 (McGehee): Clin Lung Cancer 2019;20(2):e152-e157. Median age 55, median OS 6 months (added), chemotherapy
  13 vs 0.5 months (p=0.002); 61% men and 16% autopsy diagnosis are from the 8e's reading of the paper.
- Verify 8 (mesothelioma dose): the 64 Gy comes from one case (Reardon, Rare Tumors 2010;2:e51, PMC2994533): 64 Gy in
  32 fractions to a focal mass, no progression at 50 months. Text, q-cm-meso and c-cm-meso-dose now say so; the 40 Gy
  whole-heart figure is the 8e's reasoning, not a trial.
- Removed the unverified "single 8 Gy fraction" for pericardial palliation (b-cm-rt, b-cm-india).
- Verify 9 (Darby), 10, 11 (Lestuzzi, Future Cardiol 2015;11:485): match.
Still uncertain: none material.
