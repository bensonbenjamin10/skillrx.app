# Media plan: urinary stones, hydronephrosis and renal tuberculosis (ch. 82, order 1)

- `h-ust-colic`: none. Stone types are a table.
- `h-ust-infected`: none. The decision is the algorithm `b-ust-algo`.
- `h-ust-remove`: none. Choice by site and size is a table.
- `h-ust-hydro`: `b-ust-puj-image`, CT of bilateral PUJ obstruction.
- `h-ust-tb`: none. Imaging signs are in words; no open picture seen that beat them.

No active lesson: one decision tree for the ureteric stone carries the reasoning.

## Coverage map
- Kidney and ureter anatomy, stone types, colic, imaging, pregnancy, children: `h-ust-colic`
- Infected obstruction, drainage, expulsive treatment, ICMR workflow: `h-ust-infected`
- ESWL, ureteroscopy, PCNL, stents, prevention: `h-ust-remove`
- Hydronephrosis, PUJ obstruction, renogram, pyeloplasty, congenital anomalies, ureteric injury: `h-ust-hydro`
- Genitourinary tuberculosis, emphysematous and xanthogranulomatous pyelonephritis: `h-ust-tb`
- Left out: vesicoureteric reflux, transplant, ureteric injury at obstetric surgery (other groups). Bladder stones are in the bladder note.

## Verify
Checked by the builder on 25 Dec 2026. "Confirmed" means the cited source states the figure. EAU means the 2026 online edition of the named guideline.
1. Confirmed (EAU Urolithiasis): alpha-blocker for distal stones over 5 mm, PCNL first for kidney stones over 2 cm, no routine antibiotic before ESWL, ESWL contraindications, sepsis after ureteroscopy up to 5%, uric acid chemolysis pH.
2. Confirmed: ICMR Standard Treatment Workflow, renal and ureteric stones (November 2025). NICE NG118: treatment within 48 hours when pain persists or passage is unlikely.
3. Confirmed: ICMR and EAU Urological Infections on tuberculosis imaging, urine samples and 2HRZE/4HR-based treatment.
4. Confirmed: stent encrustation 76% beyond 12 weeks (PMC11242795). Emphysematous pyelonephritis, diabetes in about 90 to 95% (PMC13881964, PMC13286040). Split function under 40% as a pyeloplasty indication (PMC13587513, PMC13885547).
5. Settled on review, see below.
6. Settled on review, see below.

Reviewed by a second agent on 25 Dec 2026 (EAU 2026 pages fetched again and read).
- Confirmed: ureteric stones under 10 mm, NICE NG118 offers ESWL first and ureteroscopy second; 10 to 20 mm, ureteroscopy first. The EAU figure for the ureter is an image and was not read.
- Confirmed: poor ESWL result over 1,000 HU (PMC10690377, PMC12511851, PMC12608752); the EAU gives no number.
- Confirmed: half-time over 20 minutes means obstruction, under 10 normal (PMC13406795, PMC13272238, PMC12238813).
- Confirmed: pyeloplasty success about 95% in children (EAU Paediatric Urology), 90% or more in adults (PMC13723258, PMC13433638; one source gives 80 to 98%, PMC13727715); stent out at 4 to 6 weeks (PMC13406795, PMC13723258).
- Confirmed: colon injury after PCNL (PMC11231697, PMC7096695); psoas hitch, Boari flap, ileum and autotransplant (EAU Urological Trauma); little benefit of alpha-blockers in large trials except distal stones over 5 mm; stricture after ureteroscopy 3 to 4.9%; retreat fragments over 4 mm (EAU Urolithiasis).
- Corrected: struvite is poorly opaque (EAU), not opaque. NSAID caution now names heart disease and pregnancy from about 20 weeks. NICE preference for ESWL under 10 mm added.
- Corrected: nephrectomy under 10% function is debated, above all in children (PMC10808368).
- Confirmed: NSAIDs avoided from 20 weeks, FDA 2020 (PMC13869979, PMC13706563).
- Picture: downloaded, sha256 and CC BY match, no identifiers.

- Book check 26 Dec 2026 (Bailey & Love 28e ch 82, pp 1466-1479): confirmed non-contrast CT, alpha-blocker for distal stones over 5 mm, PCNL over 2 cm and for staghorn, stent or nephrostomy for infected obstruction, renogram over 20 minutes and function under 40%, Anderson-Hynes repair, Weigert-Meyer rule, tuberculosis sequelae, repair by ureteric level; corrected the chapter title in references; added passage rates by size, PCNL contraindications, timing of scans after an antenatal finding, abscess size for drainage, timing of late ureteric repair, megaureter, multicystic dysplastic kidney; book differs on the normal renogram half-time and on fluid (2.5 litres drunk, not passed).

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| puj-obstruction-bilateral-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC10511292.1/CRIN2023-9355564.001.jpg | CT of bilateral ureteropelvic junction obstruction with a right renal stone (Figure 1) | CT: Case Rep Nephrol 2023;2023:9355564, CC BY 4.0, via PMC | 71f3472f9910bae31ba36a2cbeb26cc2070e49381362829664bb54c3ce21c94b |

`license_code` is "CC BY" in the PMC open-data JSON. Looked at by eye: 710 x 482 jpg. No patient name, date or maker's name.
