# Media plan: srs-platforms-dose (topic 1 of 2, chapter 16 Stereotactic Irradiation of Tumors of the Central Nervous System, Perez & Brady 8e)

## Coverage map (chapter 16 sub-headings, both topics)

Source: licensed Perez 8e ch 16 (PDF pp 1347-1398, about 21k tokens of text before references, so 2 topics). Read in context only; nothing saved.

| Chapter sub-heading | Where it is taught |
| --- | --- |
| Introduction, Table 16.1 (key requirements) | srs-platforms-dose `h-sp-what`: b-sp-require (own five-row table with a "what happens if missing" column) |
| Terminology | srs-platforms-dose b-sp-terms |
| Radiobiologic considerations | srs-platforms-dose b-sp-radiobio, b-sp-lq-trap, b-sp-benign-pearl |
| Radiosurgical techniques: Gamma Knife (U, B, C, 4C, Perfexion, Icon; frame vs mask) | srs-platforms-dose b-sp-gk, b-sp-platforms, b-sp-frame |
| Rotating gamma system | srs-platforms-dose b-sp-platforms (row r-sp-pl-rgs) |
| Proton radiosurgery | srs-platforms-dose b-sp-platforms (row r-sp-pl-proton) |
| Linear accelerator radiosurgery, CyberKnife, IGRT | srs-platforms-dose b-sp-platforms, b-sp-frame, b-sp-isodose |
| TomoTherapy | srs-platforms-dose b-sp-platforms (row r-sp-pl-tomo) |
| Normal tissue tolerance: radiosensitivity | srs-platforms-dose b-sp-tol-factors |
| Radiosurgery dose escalation studies (RTOG 90-05, Murai, Schwer, Kim, Clarke, HyTEC TCP) | RTOG 90-05 and HyTEC: srs-platforms-dose `h-sp-dose`; Murai, Kim, Clarke: srs-necrosis-fractionated b-sn-esc and b-sn-rgbm; Schwer (gefitinib + fSRS in recurrent glioma, no toxicity) left out: small phase I with an obsolete drug combination |
| Radiation necrosis (V12, HyTEC brain, Table 16.2 AVM location, brainstem metastases) | V12 numbers cross-referred to tol-cns-cord (not repeated); location data srs-platforms-dose b-sp-location; brainstem series b-sp-location; necrosis biology, diagnosis and treatment srs-necrosis-fractionated `h-sn-rn` |
| Radiation-induced malignancy | srs-platforms-dose b-sp-second, b-sp-counsel-pearl |
| Optic nerve tolerance | srs-platforms-dose b-sp-nerves, b-sp-optic-history (limits table cross-referred to tol-cns-cord) |
| Tolerance of other cranial nerves | srs-platforms-dose b-sp-nerves |
| Clinical uses, Table 16.3 | Spread across both topics; functional and AVM rows cross-referred to benign-srs-functional |
| Functional radiosurgery (trigeminal neuralgia, tremor, OCD, epilepsy/ROSE, hypothalamic hamartoma) | Cross-referred: benign-srs-functional (already teaches TN, tremor, epilepsy, capsulotomy). Hypothalamic hamartoma one line in srs-necrosis-fractionated b-sn-others |
| Vascular malformations: AVM (ARUBA, obliteration, repeat, staged, fSRS) | Cross-referred: benign-srs-functional; staged AVM mentioned in b-sn-staged |
| Cavernous malformations | srs-necrosis-fractionated b-sn-others (not covered elsewhere) |
| Benign tumours (Pittsburgh 285) | srs-necrosis-fractionated b-sn-benign-all |
| Vestibular schwannomas (Pittsburgh 313, fractionation comparisons, HyTEC, UCLA 54 Gy, Akpinar, V-REX, Koos IV) | srs-necrosis-fractionated b-sn-vs, b-sn-vs-options, b-sn-vs-evidence, b-sn-vs-large, b-sn-vs-trap. UCLA 54 Gy/30 single series left out (folded into the conventional-RT row) |
| Nonacoustic schwannomas (incl. spinal) | srs-necrosis-fractionated b-sn-nonvs; spinal cross-referred to spinal-benign-srs-cord-tolerance |
| Meningiomas (Pittsburgh 219, atypical/malignant, dural tail) | srs-necrosis-fractionated b-sn-men; fractionated dose and volumes cross-referred to cns-meningioma-lymphoma-ependymoma |
| Pituitary adenoma (Sheehan review, Cushing, NAGKC NFPA) | Cross-referred: pitrt-indications-nonfunctioning and pitrt-functioning-toxicity (already teach these series) |
| Glomus tumours | Cross-referred: skullbase-paraganglioma (doses one line in b-sn-others) |
| Hemangioblastomas | srs-necrosis-fractionated b-sn-others (Kano 2015; belzutifan added as newer than the chapter); spinal cross-referred |
| Central neurocytomas | srs-necrosis-fractionated b-sn-others |
| Malignant CNS tumours: RTOG SRS programme | srs-platforms-dose b-sp-9005 |
| Brain metastases (95-08, JROSG, N0574, N107C, Mahajan, RPA, GPA, CE.7) | Cross-referred: bmets-srs-surgery and bmets-prognosis-wbrt (already teach all of these) |
| Large metastases: fractionated SRS (Cho, Minniti) and staged SRS (Angelov) | srs-necrosis-fractionated b-sn-why, b-sn-bed, b-sn-esc, b-sn-minniti, b-sn-staged, b-sn-alg |
| Postoperative fSRS (558-patient cohort, A071801) and preoperative SRS (Patel, 404-patient analysis, BN012) | srs-necrosis-fractionated b-sn-cavity (BN012 and PROPS-BM cross-referred to bmets-srs-surgery) |
| High-grade gliomas (boost trials, Pollom/Azoulay 5-fraction, recurrent with bevacizumab) | srs-necrosis-fractionated `h-sn-glioma` |
| Summary | Both summary blocks |

Added from outside the chapter (newer guidance): ASTRO 2022 dose bands (b-sp-interp), plan-quality indices (b-sp-metrics), QA reports (b-sp-isodose), Kirkpatrick 2015 margin trial (b-sp-frame), Wolf 2019 rate (b-sp-second), CTCAE v5 grading, imaging table, Levin 2011 and Xu 2018 bevacizumab trials, Martin 2018 ICI necrosis, NF2-related schwannomatosis name (2022), WHO CNS5 grades, belzutifan.

## Media, one line per level-1 section

- `h-sp-what`: none. Concepts and a table; nothing to see.
- `h-sp-platforms`: 1 picture placed (b-sp-plan-image): vestibular schwannoma isodose plans on a robotic linac and two linac arc techniques, showing conformity and low-dose spill. Wanted later: a photo of a Gamma Knife or a stereotactic frame (none CC BY found within the cap; no brand marks allowed).
- `h-sp-dose`: none. The HyTEC table carries it; a dose-response curve could be drawn later from Shaw 2000.
- `h-sp-tol`: none. Wanted later: a drawn schematic of the nerve-sensitivity order.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| srs-vs-isodose-platforms | https://pmc-oa-opendata.s3.amazonaws.com/PMC13114464.1/cancers-18-01207-g002.jpg | Axial and sagittal isodose distributions for a vestibular schwannoma planned on three SRS platforms (Figure 2) | Scan: Cancers (Basel) 2026;18(8):1207, CC BY 4.0, via PMC | 2b23308d5b9b1d1a82aa342055e9fdf6bb49e1797e29b85525cf2085c37e578d |

753 x 467 px; licence checked in the S3 JSON (license_code "CC BY"). No brand names visible in the image.

## Drafting notes (builder, 22 Dec 2026)

- Own words and own tables throughout; Table 16.2 (AVM risk by V12 and site) not reproduced: three numbers quoted in prose. Table 16.3 not reproduced.
- Not repeated (cross-referred by exact title): the bmets dose table and cavity doses (bmets-srs-surgery), V12/V20/V24 and optic/brainstem/cochlear limits (tol-cns-cord).
- Where the book and newer sources differ: optic limit 8 Gy (early) vs 10 Gy (HyTEC; chapter agrees most centres now use 10 Gy); ASTRO 2022 bands 20 to 24 / 18 / 15 Gy kept in line with RTOG 90-05.

## Verify

1. RTOG 90-05 (Shaw 2000): 156 patients, start 18/15/12 Gy, 3 Gy steps, DLT definition (irreversible grade 3 or grade 4-5 within 3 months, >20%), MTD 24/18/15 Gy.
2. HyTEC tumour control (Redmond 2021): >85% at 18 Gy and ~95% at 24 Gy for ≤2 cm; ~75% (18 Gy, 2-3 cm); ~69% (15 Gy, 3-4 cm); ~80% for 27-35 Gy/3-5 fx; melanoma mean ~23.4 Gy for 90% TCP (chapter figure).
3. ASTRO 2022 (Gondi) dose bands 20-24 Gy <2 cm, 18 Gy 2-2.9 cm, 15 Gy 3-3.9 cm; fSRS wording "an option" for larger lesions (exact recommendation strength not checked).
4. Kirkpatrick 2015: 1 mm vs 3 mm margin; "no better control and more necrosis" (necrosis difference may have been a trend; check wording).
5. Paddick CI and GI definitions; "GI under about 3" and "Paddick above about 0.7" are common planning aims, not guideline numbers.
6. RTOG radiosurgery QA (Shaw 1993): PITV 1-2 and MDPD ≤2 as no-deviation range.
7. Gamma Knife Perfexion 192 sources, 8 sectors, 4/8/16 mm; classic models 201 sources; Co-60 half-life 5.27 years.
8. Mask-based Gamma Knife motion threshold 1-1.5 mm and >30-minute sessions (chapter).
9. Kano 2017 (Stroke): V12 10 cm³ symptomatic risk ~4% other, ~15% thalamus, ~28% brainstem (chapter table).
10. Trifiletti 2016: 547 patients, 596 brainstem metastases, grade ≥3 7.4%; pooled meta-analysis ~1,446 patients, 2.4% (author and year not named in the note).
11. Wolf 2019 Lancet Oncol: ~4,900 patients; incidence of radiation-associated malignancy about 6.9 per 100,000 patient-years. Mayo series 1,142 patients, 11,262 patient-years, 8/909 malignant transformation (chapter).
12. Optic history: Tishler 1993 8 Gy; Stafford 2003 12.8 Gy case (~3%); HyTEC optic (Milano 2021) 10/20/25 Gy at ~1%.
13. Cranial nerve figures: hearing loss 30-50%, numbness 2-3%, facial weakness ≤0.5%; cavernous sinus trigeminal ~3% (chapter).
14. AERB source-replacement statement (general regulatory practice; no specific clause quoted).

## Reviewer check (independent reviewer, 22 Dec 2026)

Chapter 16 re-read in full (Drive copy deleted after reading). Coverage map checked against every sub-heading: complete; nothing added.
Confirmed or corrected against primary sources:
- RTOG 90-05 (Shaw, IJROBP 2000, abstract): 156 patients, 36% primary/64% metastases; escalation until irreversible grade 3-5 toxicity >20% within 3 months; MTD 24/18/15 Gy; 21-40 mm lesions 7.3-16x the grade 3-5 risk. "Size, not dose alone" replaced with the measured figure (dose and KPS were also significant).
- Kirkpatrick 2015 (IJROBP 91(1), abstract via OSTI): 49 patients, 80 metastases, 1 vs 3 mm; local recurrence no different; biopsy-proven RN 5 of 6 in the 3 mm arm, P = 0.10. Corrected "linked to more radionecrosis" to a non-significant trend in b-sp-frame, q-sp-mask and p-sp4.
- HyTEC TCP: citation corrected to Redmond, IJROBP 2021;110(1):53-67 (was 111(1):68-80, which is not this paper). Numbers match the chapter.
- Wolf 2019 (Lancet Oncol 20(1):159-164, abstract): 4,905 patients from Prague, Madrid, Pittsburgh, Virginia and NYU (not UK-based; corrected); overall 6.80 per 100,000 patient-years.
- Mayo series 1,142 patients, 11,262 patient-years, 8/909 (0.9%) malignant transformation; Kano 2017 Table values; Trifiletti 7.4%; Chen JAMA Oncol 2021 meta-analysis 1,446 patients, 2.4%: match the chapter.
- Images re-downloaded: sha256 match, CC BY in S3 JSON, no faces or brands; Figure 2 caption confirms CyberKnife (left) and two HyperArc plans; alt text no longer names the side.
- Originality: b-sp-terms and b-sp-tol-factors reworded further from the chapter's sentences.
Still uncertain: ASTRO 2022 exact wording and strength for fSRS; Paddick/GI targets remain common practice, not guideline numbers.
