# Media plan: prostate cancer, the surgeon's side (ch. 84, order 2)

- `h-pcs-find`: `b-pcs-pirads`, MRI of a PI-RADS 5 lesion. Reused: already in the library from the medicine note prostate-bph-cancer (same sha256, title and credit).
- `h-pcs-stage`: none. Grade, TNM and risk are tables.
- `h-pcs-local`: none. Algorithm, structures at risk in a table. A drawing of the nerve bundles is a candidate for a later schematic.
- `h-pcs-adv`: none. Treatment tables and steps.

No active lesson: the treatment algorithm carries the decision.

## Coverage map
- Anatomy, spread, presentation, PSA, MRI, biopsy routes, sepsis, chance finding in chips: `h-pcs-find`
- Grade groups, AJCC 8 T, N, M, risk groups, staging scans, germline tests: `h-pcs-stage`
- Surveillance, watchful waiting, ProtecT, SPCG-4, prostatectomy, complications, recurrence: `h-pcs-local`
- Castration, orchidectomy, metastatic treatment, channel TURP, ureteric obstruction, cord compression: `h-pcs-adv`
- Left out: radiotherapy doses and technique, castration-resistant sequencing (radiation oncology and medicine notes); screening policy (one line in the India block); focal therapy; rare histology.

## Verify
Checked by the builder on 25 Dec 2026.
1. Agrees with the reviewed notes prostate-bph-cancer, prostlr-surveillance, prost-risk-definitive, prost-postop-salvage and mscc-emergency-management: risk groups, ProtecT, PSA 0.2 and 0.1 ng/mL, castration 4 to 6 and 18 to 36 months, NICE NG234 steroid and MRI timing.
2. Confirmed: abiraterone 1,000 mg with prednisolone 5 mg (PMC8977476). PSMA PET preferred by the EAU for high risk (PMC12522526).
3. Confirmed: AJCC 8th edition still covers prostate, penis and testis (AJCC current staging system 2026, facs.org).
4. Reviewer (25 Dec 2026). Confirmed: degarelix 240 then 80 mg (EAU treatment page); relugolix 360 then 120 mg (PMC10921349); robotic against open trial, function similar at 24 months (Coughlin, Lancet Oncol 2018, abstract). Corrected: PSA recurrence was 3% against 9% and equivalence was not shown, so "similar cancer control" was removed; clot prevention for 3 to 4 weeks, povidone-iodine cleansing, transperineal route (EAU pages).
5. Corrected: all T3 to T4 or N1 is locally advanced (EAU table 4.3); when to add abiraterone to radiotherapy; EAU salvage after two PSA rises, with no threshold; adjuvant radiotherapy offered for pT3 with grade group 4 or 5; cribriform or intraductal cancer excluded from surveillance; docetaxel only with abiraterone or darolutamide.
6. Removed: "ICMR consensus document: management of prostate cancer" (could not be found). Replaced by the Urological Society of India guideline 2022 (PMC9787438), which is also the source for abiraterone 250 mg with a fatty meal (weak).
7. UNCHECKED: NCCN's current very-high-risk definition (left out of the table); bicalutamide 50 mg for 3 to 4 weeks (EAU says only "short-term"); catheter for 1 to 2 weeks; PSA 2 months after TURP.

- Fact check 25 Dec 2026: confirmed bicalutamide 50 mg for 3 to 4 weeks: four weeks in all, across the first injection; the Casodex label says start at least 3 days before (https://www.cuh.nhs.uk/patient-information/starting-hormonal-treatment-for-prostate-cancer/; PMC9193224 (AUA, 4 weeks); https://www.medicines.org.uk/emc/product/5491/smpc).
- Book check 26 Dec 2026 (Bailey & Love 28e ch 84, pp 1531-1536): confirmed peripheral zone origin, T1a and T1b at 5% of chips, T3a and T3b, grade groups, lower infection risk with transperineal biopsy, undetectable PSA after prostatectomy, surveillance for low risk; corrected nothing; added free-to-total PSA, screening evidence, no protection from TURP, a third on surveillance needing treatment, lytic deposits and marrow failure; book differs on when to do a bone scan (PSA over 10 ng/mL or any Gleason 7), T2a as one lobe, node-positive disease as palliative only, and hormone treatment alone first for metastases. Not in the book: catheter for 1 to 2 weeks, PSA 2 months after TURP, bicalutamide cover.

## Pictures to import
None new. `b-pcs-pirads` uses the library entry already imported for prostate-bph-cancer.
