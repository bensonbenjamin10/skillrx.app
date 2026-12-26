# Media plan: Red or cola urine: haematuria, acute nephritis and IgA disease

- `h-gnh-red`: none. Tables and an algorithm carry the sorting; no picture in this set.
- `h-gnh-psgn`: none. C3 pattern and treatment are tables.
- `h-gnh-iga`: none. Protein thresholds are a table.
- `h-gnh-hsp`: none. A photograph of the rash would help later (licensed, no face).

## Coverage map

- Evaluation of haematuria (558) and introduction to glomerular disease (557): `b-gnh-first` to `b-gnh-steps`, `b-gnh-c3`
- Recurrent gross haematuria: IgA nephropathy, Alport, thin membrane (559): `b-gnh-igan` to `b-gnh-ace`, `q-gnh-alpq`
- Multisystem disease: lupus, IgA vasculitis, ANCA, anti-GBM (560): `b-gnh-c3`, `b-gnh-rpgn`, `b-gnh-hspdx` to `b-gnh-case`
- Tubulointerstitial, vascular, anatomic and lower tract causes (561 to 564): `b-gnh-below`
- Post-streptococcal nephritis: `b-gnh-lat` to `b-gnh-biopsy`
- Left out: haemolytic uraemic syndrome and AKI (aki-ckd-hus), nephrotic syndrome (nephrotic), stones and cysts in detail (uti-vur-puv), lupus treatment (jia-sle-jdm)

## Verify

Confirmed while building:
- IAP STG 2022 acute glomerulonephritis: latent period, C3 low in 90% and normal by 6 to 8 weeks, biopsy list, furosemide 1 to 2 mg/kg, no ACE inhibitor.
- IAP STG 2022 Henoch-Schönlein purpura: criteria, prednisolone 1 mg/kg/day, weekly checks in month 1, recurrence in a third.
- IPNA 2025 (PMC11666671) and KDIGO 2025 full texts: biopsy thresholds in IgA nephropathy and IgA vasculitis nephritis, no steroid for prevention, prednisolone 1 to 2 mg/kg/day (max 60 mg), methylprednisolone 500 mg/m2 (max 1 g), monthly checks to 6 months, ACE inhibitor if protein lasts over 3 months.
- ICMR STW nephrology, July 2026: BP below the 95th centile, NSAIDs avoided, same-day referral.
- Haematuria sorting, calcium and urethral bleeding: PMC13587202, PMC9580432. BP, fluid and potassium doses: DOSES.md, htn-child, fluid-maintenance-electrolytes.

Reviewer (26 Dec 2026):
- Corrected: IgA vasculitis biopsy for lasting mild protein, 0.2 to 0.5 beyond 4 weeks -> 0.2 to 1 beyond 4 weeks (IPNA 2025, Table 5, PMC11666671; the text and the table of that paper differ, and the old wording left 0.5 to 1 with no plan). Follow-up with kidney involvement now stated: monthly for 6 months, 3-monthly to a year, 6-monthly to at least 5 years (same paper).
- Added: `b-gnh-tissue`, what the biopsy shows (humps, double contours, lupus, linear IgG, membranous, basket weave). Standard teaching.
- Confirmed: IAP 2022 acute glomerulonephritis and HSP texts for every biopsy, C3, latent period and steroid line; IgA nephropathy protein thresholds, prednisolone max 60 mg, methylprednisolone 500 mg/m2 max 1 g (PMC11666671). Nephritis in 40 to 50% of children with IgA vasculitis (Europe PMC review). Calcium:creatinine 0.2 (PMC13570696). Skin latent period 3 to 6 weeks in a Europe PMC review, so "2 to 4 (up to 6)" covers both. Furosemide, amlodipine, labetalol, enalapril and calcium gluconate agree with htn-child and fluid-maintenance-electrolytes.
- UNCHECKED: methylprednisolone 500 mg/m2 for rapidly progressive nephritis other than IgA disease (IAP gives no dose; 10 to 30 mg/kg, max 1 g, is the usual alternative). Alport: gene test before biopsy, X-linked commonest severe form. Ibuprofen 10 mg/kg, max 400 mg. G6PD retest after some weeks. All are standard teaching.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-urine-red-cell-shape | https://pmc-oa-opendata.s3.amazonaws.com/PMC9580432.1/467_2022_5746_Fig2_HTML.jpg | Urine microscopy: acanthocytes, and isomorphic red cells with leucocytes (Fig. 2) | Micrograph: Pediatr Nephrol 2022;38(8):2549-62, CC BY 4.0, via PMC | 45247a5b672380eca30cb52db1b80555195df638322bfffe22716b27b4348634 | after `b-gnh-site`: Glomerular or not, down the microscope |
| paed-haematuria-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC9580432.1/467_2022_5746_Fig3_HTML.jpg | Ultrasound findings in childhood haematuria (Fig. 3) | Ultrasound: Pediatr Nephrol 2022;38(8):2549-62, CC BY 4.0, via PMC | 6c8388677995d568a42b4deb804234720dc77243870d2edbde4befd5b522abc7 | after `b-gnh-below`: Structural causes on one page |
| paed-iga-nephropathy-biopsy | https://pmc-oa-opendata.s3.amazonaws.com/PMC12450911.1/fmed-12-1567332-g002.jpg | Kidney biopsy of a child with IgA nephropathy (Figure 2) | Biopsy: Front Med 2025;12:1567332, CC BY 4.0, via PMC | 9f71668bad308e166be1fbd318b67a1bb97a9b8bb9c0ddd6f02e47e195deaf09 | after `b-gnh-igan`: The finding that proves IgA nephropathy |
| paed-iga-vasculitis-legs | in library | Palpable purpura on the legs of a child with IgA vasculitis (Figure 1) | Photograph: Cureus 2026;18(10):e118640, CC BY 4.0, via PMC | 188043638004af80b7ce50aeaf0a51597d7a7f56dec50399033ce0ae95dbe6df | after `b-gnh-hspdx`: The rash that makes the diagnosis |
