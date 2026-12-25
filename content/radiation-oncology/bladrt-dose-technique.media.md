# Media plan: bladrt-dose-technique (topic 2 of 3, Perez & Brady 8e chapter 71, Bladder Cancer)

Coverage map for the whole chapter: see bladrt-tmt-selection.media.md.

## Media per section

- `h-br-sens`: none. Trial results and sensitiser choices; tables carry them.
- `h-br-dose`: none. Schedules table and EQD2 question carry it. Wanted later: our own diagram of EQD2 and overall time for 55/20 vs 64/32.
- `h-br-volumes`: none placed. Wanted later: a CC BY axial CT contouring figure (whole-bladder CTV, anisotropic PTV, small-pelvis nodal CTV).
- `h-br-adaptive`: b-br-ptv-image (sagittal CT: bladder, adaptive PTV and fixed-margin PTV). Reviewer (21 Dec 2026) replaced the builder's moiré screen photo (Cureus 2025, PMC12413917 Fig 3) with a clean CC BY screen capture from Strahlenther Onkol 2025 (PMC12546546 Fig 7). The old library id bladder-pod-ptv-sagittal is no longer used by this note.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| bladder-oart-ptv-sagittal | https://pmc-oa-opendata.s3.amazonaws.com/PMC12546546.1/66_2025_2397_Fig7_HTML.jpg | Sagittal CT with bladder, adaptive PTV and non-adaptive PTV (Figure 7) | Scan: Strahlenther Onkol 2025;201(11):1162-9, CC BY 4.0, via PMC | 8df5d8a3cb60d55b4652986a844c5cd33d06ac9da16c75346a86c19b77e6ec0c |

Licence checked in PMC12546546.1.json: license_code "CC BY" (Strahlenther Onkol 2025;201(11):1162-9, doi 10.1007/s00066-025-02397-w). 661 x 408 px. Source caption: green bladder contour (CBCT 1), blue online-adaptive PTV, red non-adaptive PTV; matched to what is visible. No faces or brand names.

## Verify

1. BC2001 regimen: 5-FU 500 mg/m²/day fractions 1-5 and 16-20; mitomycin C 12 mg/m² day 1; 360 patients; 2-year LRDFS 67% vs 54%, HR 0.68; OS HR 0.82; grade 3-4 acute 36% vs 27.5%; median age about 72.
2. BCON: 333 patients; carbogen 98% O2 / 2% CO2; nicotinamide about 60 mg/kg; 3-year OS 59% vs 46%; LRFS 54% vs 43% (p = 0.06). Necrosis (Eustace 2013), basal subtype and 24-gene hypoxia signature (Yang, JNCI 2017) as predictors.
3. Gemcitabine schedules: Manchester phase II (Choudhury, JCO 2011) 100 mg/m² weekly with 52.5 Gy in 20; RTOG 0712 27 mg/m² twice weekly.
4. RTOG 0712 3-year BI-DMFS: chapter Table 71.4 gives 67% (5-FU/cisplatin BID) and 72% (gemcitabine daily); the published abstract may quote other figures (DMFS 78% vs 84%). Check.
5. RTOG 0233 5-year OS 71% vs 75%; RTOG 89-03 5-year OS 48% vs 49%.
6. BA06 30894: 976 patients, HR 0.84, 10-year OS 36% vs 30%. Chapter writes "MCV"; the trial regimen was CMV (same drugs).
7. Choudhury 2021 meta-analysis: 782 patients, median follow-up 120 months, ILRC adjusted HR 0.71; late toxicity non-inferior.
8. Korpics NCDB: less than 60 Gy worse OS; no benefit beyond 66 Gy.
9. EQD2 arithmetic: 55 × 12.75/12 = 58.4 Gy; 55 × 5.75/5 = 63.25 Gy.
10. RHDVRT: 219 patients; 80% of dose to uninvolved bladder; 2-year grade 3-4 late about 13%.
11. Nodal relapse BC2001 4.9% (CRT) and 6.7% (RT alone).
12. Small-pelvis field borders (S1/S2 to S2/S3 superior; bottom of obturator foramen; 1.5 cm lateral to the pelvic brim) and PTV margins (3D 1.0-1.5 cm; IMRT 0.5-1.0 cm) from the chapter; not a consensus guideline.
13. QUANTEC rectal and bowel limits as quoted (prostate-derived rectal limits applied to bladder).
14. Foroudi multicentre study: 16% needed back-up plan, 7 mm margin insufficient (TROG 10.01 BOLART; check journal and year).
15. RAIDER: 345 patients; DART 70 Gy/32 or 60 Gy/20; grade 3+ 1/58 and 0/57. HYBRID: 65 patients, 36 Gy/6 weekly, toxicity 6% vs 13%, local control 81.3% at 3 months.
16. India block: Murthy V et al., IJROBP 2016, TMC prospective adaptive bladder RT with dose-escalated boost. Check citation details.
17. Bladder brachytherapy candidates (solitary T1-T2 under about 5 cm) and GEC-ESTRO/ACROP recommendation (Pieters et al.; check year).

## Reviewer checks (independent reviewer, 21 Dec 2026; chapter 71 read once from Drive)

- RTOG 0712 (Coen, JCO 2019;37:44-51, PMC6354769): 66 eligible; 3-year DMF 78% (5-FU/cisplatin BID) and 84% (gemcitabine 27 mg/m² twice weekly, daily RT); BI-DMFS 67% and 72%. Both figure pairs are real: Table 71.4 reports BI-DMFS. Non-comparative; block, table and card now say so.
- RAIDER published (Huddart, Eur Urol 2025;87:60-70): 32-fraction DART grade 3+ was 0 of 56 (abstract said 57); salvage cystectomy 3.8%. Fixed.
- HYBRID is Huddart R et al., IJROBP 2021;110:412-424 (chapter ref 235), not Hafeez 2022. Fixed in block and q-br-pod.
- Foroudi BOLART is Radiother Oncol 2014;111:316-320 (TROG 10.01, Trans-Tasman), not IJROBP. Fixed.
- TMC adaptive study: Murthy V et al., IJROBP 2016;94(1):60-66. 44 patients, plan of the day from 3 or 6 concentric PTVs on daily megavoltage imaging (not cone-beam CT, as drafted), 64 Gy/32 whole bladder, SIB 68 Gy in 55%; 3-year LRC 78%, bladder preservation 83%, late grade 3 GU 4%. India block rewritten.
- New since the 8e text: ASTRO Clinical Practice Guideline, Radiation Therapy for Bladder Cancer (Ballas et al., Pract Radiat Oncol 2026): IMRT with daily IGRT; whole bladder at full dose or reduced dose to uninvolved bladder with a partial tumour boost; elective nodal RT conditional. Added to b-br-targets, b-br-nodes, b-br-rhdv.
- BCON/CON: NCCN does not list carbogen-nicotinamide; wording changed to UK practice (NICE NG2).
- Arithmetic: 55 x 12.75/12 = 58.4 Gy; 55 x 5.75/5 = 63.25 Gy; 64/32 takes 6.4 weeks vs 4 weeks, so 55/20 saves about 2.4 weeks (draft said 1.6; fixed).
- Originality: target-volume, field-border and meta-analysis stem wording sat close to the chapter's phrasing; rewritten.
