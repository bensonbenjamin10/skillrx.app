# Media plan: mscc-emergency-management (topic 1 of 2, chapter 102 Palliation of Vertebral and Spinal Cord Metastases, Perez & Brady 8e)

## Coverage map (chapter 102 sub-headings -> topic and section)

| Chapter sub-heading | Where it is taught |
|---|---|
| Metastases to the Spine (introduction) | T1 `h-ms-present` b-ms-what |
| Spinal Cord Compression (incidence, survival) | T1 b-ms-what |
| Pathophysiology | T1 b-ms-patho |
| Clinical Presentation and Evaluation (histologies, symptoms, levels, CT/MRI, ESCC, SINS) | T1 b-ms-clinical, b-ms-level, b-ms-imaging, b-ms-escc, image; SINS in T2 `h-sb-sins` |
| Treatment Algorithms (NOMS, LMNOP) | T2 `h-sb-noms` (b-sb-noms, b-sb-radiosens, b-sb-alg, b-sb-lmnop) |
| Estimating Survival (Tokuhashi, Tomita, Bauer, Katagiri, van der Linden, Rades, SORG) | T2 b-sb-prog; neurological prognosis in T1 b-ms-prognosis-neuro |
| Corticosteroids (Sørensen, Vecht, Heimdal, dosing, taper, PPI, PJP, glucose) | T1 `h-ms-steroid` |
| Surgery (NOMS indications, Patchell, Rades matched pair, laminectomy, MIS separation, cement, pedicle screws, postop RT) | T1 `h-ms-surgery` |
| Radiotherapy (Rades 2005, SCORE-2, SCORAD, RAMSES-01, PRE-MODE, Ryu SRS for compression) | T1 `h-ms-dose`; ICORG 05-03 and Maranzano added (not in the 8e text) |
| SBRT versus conventional (SC.24, Sprave, RTOG 0631, meta-analysis, SPINO, ASTRO, ESTRO) | T2 `h-sb-trials`, SPINO in `h-sb-tech` |
| Technical considerations for spine SBRT (AAPM, contouring intact/postop/sacral, ESTRO program, constraints) | T2 `h-sb-tech` |
| Pediatric Spinal Cord Compression | T1 b-ms-paeds |
| Intramedullary Spinal Cord Metastasis | T1 b-ms-iscm |
| Reirradiation (SC.20, Nieder BED, SBRT reirradiation, thecal sac table) | T2 `h-sb-reirr` |
| Conclusion | Both summaries |
| Left out | The ASTRO full one- and two-fraction organ-at-risk table (Table 102.6) is not reproduced; T2 gives the HyTEC cord limits and points to the ASTRO 2024 tables. LMNOP given in brief only. |

Added beyond the chapter: supportive care list (NICE), cauda equina (SCORAD bladder finding), conventional field technique, steroid caveat in suspected lymphoma, India block (spinal TB mimic, late presentation).

## Media per section

- `h-ms-present`: 1 picture placed (b-ms-img): axial T2 MRI vs CT of epidural tumour at T10. Wanted later: a drawn ESCC 0 to 3 diagram (our own drawing).
- `h-ms-steroid`: none; drug doses and lists.
- `h-ms-surgery`: none placed. Wanted later: a CC BY postoperative separation-surgery MRI or CT with hardware.
- `h-ms-dose`: none; the trial and schedule tables carry it. Wanted later: a simulation DRR of a posterior MSCC field (vertebra above and below).
- `h-ms-special`: none.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| mscc-epidural-t10-mri-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13801471.1/diagnostics-16-03825-g002.webp | Metastatic epidural extension at T10 on axial T2 MRI, contrast CT and unenhanced CT (Figure 2) | MRI and CT: Diagnostics (Basel) 2026;16(22):3825, CC BY 4.0, via PMC | ca91ac7bfe89e424ba7e85b55a46b94e20f5d8944ce1226844919fb95fa97096 |

Licence checked: PMC13801471 S3 json license_code "CC BY"; 1124 x 567 px; looked at before choosing; no faces or brand names.

## Drafting notes (builder, 22 Dec 2026)

Source: Perez & Brady 8e ch 102 (licensed text, read once, not saved). Own words, own tables. Trials checked against primary sources: SCORAD III (JAMA 2019, PMC6902166), ICORG 05-03 (Br J Cancer 2020), NICE NG234 recommendations page.

## Verify

1. SCORAD III: 686 eligible (694 randomised); 8-week ambulatory 69.3% vs 72.7%, difference -3.5%, one-sided lower bound -11.5%, margin -11%, P = .06; weeks 1, 4, 12 within margin; median OS 12.4 vs 13.6 weeks; bladder dysfunction at 8 weeks 31% vs 20% (mainly cauda equina). Confirmed from PMC6902166. The 8e Table 102.4 is headed SCORE-2 vs SCORAD but its right-hand columns are Patchell's arms; not used.
2. ICORG 05-03 (Thirion, Br J Cancer 2020;122:1315-1323): 10 Gy/1 vs 20 Gy/5, 112 eligible, change in modified Tomita mobility score at 5 weeks, non-inferior; median OS about 3 months. Confirmed from the paper. Not in the 8e chapter; added because the task names it.
3. Patchell 2005: 101 patients; 84% vs 57%; 122 vs 13 days; regained 10/16 vs 3/16; OS 126 vs 100 days; eligibility (paraplegia under 48 h, survival 3 months or more, radiosensitive tumours excluded). Matches the chapter and the Lancet paper as known.
4. Sørensen 1994: 57 patients, 96 mg regimen, walking 81% vs 63% at 3 months (59% vs 33% at 6 months), 11% serious adverse effects. Heimdal 1992 about 14% serious GI events. From the chapter.
5. NICE NG234 dexamethasone 16 mg for neurological symptoms: the fetched recommendations page was truncated at 1.8.1; 16 mg is the long-standing NICE dose (CG75, carried into NG234). Check 1.8.1 wording.
6. NICE NG234: MRI within 24 h with neurology, within 1 week without; 8 Gy single fraction default for MSCC not having surgery, multiple fractions if high risk of side effects; RT within 24 h of decision. Confirmed from the recommendations page.
7. Laufer 2013 hybrid therapy (J Neurosurg Spine 2013;18:207-214): 186 patients; 1-year local progression about 4% (high-dose hypofractionated 24-30 Gy/3), 9% (24 Gy/1), over 20% (low-dose hypofractionated). From memory; check exact figures.
8. CAFE trial (Berenson, Lancet Oncol 2011): kyphoplasty better pain and function at 1 month vs non-surgical care. From memory.
9. Rades 2005 (JCO): 1,304 patients, 2-year in-field recurrence 24/26/14/9/7%. From the chapter.
10. SCORE-2 (Rades, JCO 2016): 203 patients, motor response at 1 month 87.2% vs 89.6%. From the chapter.
11. Maranzano 2005 and 2009 trial designs: from knowledge (cited in the chapter reference list, results not described there).
12. PRE-MODE (6-month LPFS 95%) and RAMSES-01 dose-escalation details: from the chapter.
13. Ryu 2010 radiosurgical decompression: 62 patients, 85 lesions, neurological improvement 81%, cord max 14 Gy. From the chapter.
14. Kalayci 2004 (ISCM review): lung 54%, breast 11%, brain metastases 41%. From the chapter; check journal citation (Acta Neurochir 2004).
15. NBL-90 paediatric cohort (42 children): from the chapter; "about nine in ten" neurological improvement rounds 92%.
16. Conventional field width 7 to 8 cm and prescription depth guidance are standard teaching, not a guideline number.
17. ASTRO 2024 MSCC schedules: the 8e text lists 8/1, 20/5, 24/6, 30/10; the table here names NICE and RCR schedules and does not quote ASTRO's list. Check the guideline's key question on MSCC dose.

## Reviewer pass (independent reviewer, 22 Dec 2026)

Chapter 102 read once from Drive (not saved). Coverage map checked against every sub-heading: complete. Added: Patchell subgroup of walkers at entry (94% vs 74%), ASTRO 2024 MSCC schedule list (8/1, 20/5, 24/6, 30/10) and its conditional surgery-then-RT recommendation, thermal ablation as a stabilising/palliative option, Laufer 2013 single 24 Gy group. Picture re-downloaded: sha256 matches, CC BY confirmed, looked at; real, matches caption, no faces or brands.

- Verify 5 (NICE NG234 1.8.1) confirmed from the NG234 PDF: 16 mg oral dexamethasone (or parenteral equivalent) as soon as possible, continue 16 mg daily while awaiting surgery or RT, reduce gradually to stop after surgery or at the start of RT. 1.8.8: PPI and glucose monitoring for everyone on steroids (the note had PPI only for selected patients: fixed). 1.8.6: haematology advice first when lymphoma or myeloma is suspected. The 10 mg IV bolus and 8 mg twice daily split is now labelled as US practice (the 8e).
- NICE NG234 1.4: immobilisation is "consider", nursed supine, expert stability advice within 24 h; no log-rolling wording. Fixed b-ms-support-i1.
- NICE 1.10.4-1.10.6: RT within 24 h for MSCC not suitable for surgery; 8 Gy single fraction unless high risk of side effects. Confirmed.
- Verify 7 Laufer 2013: 186 patients; 1-year local progression about 4% (24-30 Gy/3), 9% (24 Gy/1), over 20% (18-36 Gy in 5-6). From reviewer knowledge (web fetch budget ran out); consistent with the 8e's reference.
- Verify 17 ASTRO 2024 MSCC schedules: taken from the 8e summary of Alcorn 2024 (8/1, 20/5, 24/6, 30/10); the guideline text itself was not re-read (fetch budget). Echt 2021 wording narrowed to what the series showed (less blood loss, trend to earlier RT).
