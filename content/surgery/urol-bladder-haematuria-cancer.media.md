# Media plan: haematuria, bladder cancer and bladder emergencies (ch. 83, order 1; also covers ch. 81)

- `h-ubl-sym`: none. Tests are a table.
- `h-ubl-haem`: none. The work-up is the algorithm `b-ubl-algo`.
- `h-ubl-nmibc`: none. Stage and risk are tables.
- `h-ubl-mibc`: none. Diversions are a table.
- `h-ubl-emerg`: `b-ubl-rupture-image`, CT cystogram of intraperitoneal rupture.

No active lesson: one decision tree for haematuria carries the reasoning.

## Coverage map
- Chapter 81 (symptoms and investigations): `h-ubl-sym`, `h-ubl-haem`
- Haematuria, clot retention, ICMR workflow: `h-ubl-haem`
- Pathology, T stage, TURBT, instillations, BCG: `h-ubl-nmibc`
- Muscle-invasive cancer, cystectomy, trimodality treatment, diversion: `h-ubl-mibc`
- Bladder stones, retention, suprapubic catheter, injury, neurogenic bladder, diverticulum, exstrophy, bladder pain, haemorrhagic cystitis: `h-ubl-emerg`
- Left out: prostate enlargement and urethral stricture, vesicovaginal fistula and reflux (other groups). Incontinence surgery and the steps of exstrophy repair are not taught.

## Verify
Checked by the builder on 25 Dec 2026. "Confirmed" means the cited source states the figure. EAU means the 2026 online edition of the named guideline.
1. Confirmed (EAU Non-muscle-invasive Bladder Cancer): second resection at 2 to 6 weeks and its exceptions, single instillation, BCG schedule and contraindications, BCG-unresponsive definition, follow-up intervals. A radiation oncology note says 4 to 6 weeks for the second resection.
2. Confirmed (EAU Muscle-invasive): perioperative durvalumab with gemcitabine and cisplatin (NIAGARA), enfortumab vedotin with pembrolizumab, the 3-month limit, standard node dissection (SWOG S1011), heparin for 4 weeks, selection for trimodality treatment, diversion types and late problems.
3. Confirmed (EAU Non-muscle-invasive): cytology sensitivity in carcinoma in situ 28 to 100%, in low-grade tumours 16%.
4. Confirmed: ICMR workflows, gross haematuria and acute urinary retention (November 2025): catheter sizes, trial without catheter, three urine samples for acid-fast bacilli.
5. Confirmed: high-pressure chronic retention (PMC10121074), storage pressure of 40 cm of water (PMC13136771), autonomic dysreflexia at T6 or above (PMC9653016), cystogram volume (EAU Urological Trauma).
6. Extraperitoneal rupture: 10 to 14 days of catheter matches the trauma note; PMC13607321 says 2 to 3 weeks.
7. Settled on review, see below.
8. Settled on review, see below.

Reviewed by a second agent on 25 Dec 2026 (EAU 2026 pages fetched again and read).
- Confirmed: AUA/SUFU 2025 risk groups, read in the guideline PDF (auanet.org). The intermediate group is now spelled out: women 60 or over belong there and are never high risk on age alone.
- Confirmed: second TURBT at 2 to 6 weeks (EAU, stated twice). The radiation oncology note with 4 to 6 weeks is narrower, not contradictory; it was not edited.
- Confirmed: conduit of 15 to 20 cm taken 15 to 20 cm from the ileocaecal valve (PMC13705280, PMC13421108, PMC11051023).
- Corrected: 90-day mortality after cystectomy is 2% under age 80 and 11% from 80 (EAU).
- Corrected: two-layer bladder closure is not better than a watertight single layer (EAU Urological Trauma).
- Confirmed: obturator jerk on lateral wall tumours (EAU Urological Trauma); flow limits of 10 and 15 mL/s with 150 mL passed (PMC8552944, PMC10789538).
- Confirmed: AJCC 8th edition is still current for bladder (facs.org Version 9 list). The EAU cites the UICC 9th edition (2025); its T and N definitions match the table.
- Added: adjuvant nivolumab, enfortumab vedotin with pembrolizumab for metastatic disease (EAU), and table `b-ubl-other` on diverticulum, exstrophy, bladder pain syndrome and haemorrhagic cystitis. No muscle wall in an acquired diverticulum (PMC9142640).
- UNCHECKED: the rest of `b-ubl-other` is standard teaching, not checked against a source.
- Picture: downloaded, sha256 and CC BY match, no identifiers.

- Book check 26 Dec 2026 (Bailey & Love 28e ch 83, pp 1486-1521, and ch 81, pp 1447-1465): confirmed flow limits of 10 and 15 mL/s, 3 cells per field, second resection at 2 to 6 weeks, BCG for 6 weeks then up to 3 years, 10 to 14 days of catheter for extraperitoneal rupture, diuresis over 200 mL an hour, dysreflexia, and in `b-ubl-other` diverticulum, exstrophy, Hunner lesions and hyperbaric oxygen; corrected nothing; added cancer rates for visible and microscopic blood, chyluria, no T2 stage in a diverticulum, more suprapubic contraindications, drug treatment of dysreflexia, ketamine cystitis, urachal remnant; book differs on catheter size in men (16 Fr), who is investigated for microscopic haematuria, low-risk instillation and second resection for all high-grade tumours. Still not in the book: mesna, clear film over an exstrophy; review: catheter for men now 14 Fr, range 12 to 16 (ICMR 12 or 14, book 16), as in the prostate note.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| bladder-rupture-intraperitoneal-ct-cystogram | https://pmc-oa-opendata.s3.amazonaws.com/PMC8760024.1/cureus-0013-00000020479-i06.jpg | CT cystogram of intraperitoneal bladder rupture (Figure 6) | CT: Cureus 2021;13(12):e20479, CC BY 4.0, via PMC | d48fc71d673c5328d0a89ed9b34420474547677c5cf26a92500fddd56e0b2072 |

`license_code` is "CC BY" in the PMC open-data JSON. Looked at by eye: 750 x 530 jpg. No patient name, date or maker's name.
