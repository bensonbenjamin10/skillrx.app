# Media plan: bladrt-dose-technique (topic 2 of 3, Perez & Brady 8e chapter 71, Bladder Cancer)

Coverage map for the whole chapter: see bladrt-tmt-selection.media.md.

## Media per section

- `h-br-sens`: none. Trial results and sensitiser choices; tables carry them.
- `h-br-dose`: none. Schedules table and EQD2 question carry it. Wanted later: our own diagram of EQD2 and overall time for 55/20 vs 64/32.
- `h-br-volumes`: none placed. Wanted later: a CC BY axial CT contouring figure (whole-bladder CTV, anisotropic PTV, small-pelvis nodal CTV).
- `h-br-adaptive`: b-br-ptv-image (sagittal planning CT with small and large PTVs for a plan library). The picture is a photograph of a planning screen (some moiré) at 750 px; replace with a cleaner CC BY plan-of-the-day figure if one is found.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| bladder-pod-ptv-sagittal | https://pmc-oa-opendata.s3.amazonaws.com/PMC12413917.1/cureus-0017-00000089460-i03.jpg | Sagittal planning CT with bladder CTV, small and large PTVs and bowel bag (Figure 3) | Scan: Cureus 2025;17(8):e89460, CC BY 4.0, via PMC | 2a4baaae625737f1bafbf472d791b9d42dd871f12b0c5c428294baa664985d7a |

Licence checked in PMC12413917.1.json: license_code "CC BY". 750 x 447 px. The source caption's colour key (red bladder, cyan CTV, dark blue PTV, pink bowel bag, yellow colon, green rectum) was matched to what is visible.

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
