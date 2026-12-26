# Media plan: kidney tumours, renal cysts and renal injury (ch. 82, order 2)

- `h-urt-mass`: none. Bosniak classes are a table.
- `h-urt-rcc`: `b-urt-ivc-image`, CT of a caval tumour thrombus.
- `h-urt-rx`: none. The choice is the algorithm `b-urt-algo`.
- `h-urt-other`: none. Both cancers are tables.
- `h-urt-pkd`: none. Injury grades are a table.

No active lesson: one decision tree for the localised mass carries the reasoning.

## Coverage map
- Solid and cystic masses, biopsy, angiomyolipoma, oncocytoma: `h-urt-mass`
- Renal cell carcinoma, paraneoplastic signs, TNM, caval thrombus: `h-urt-rcc`
- Surveillance, ablation, partial and radical nephrectomy, adjuvant and metastatic treatment, India: `h-urt-rx`
- Wilms tumour, upper tract urothelial cancer: `h-urt-other`
- Surgery in polycystic kidney disease, kidney injury in brief: `h-urt-pkd`
- Left out: full trauma care, adrenal masses and medical care of polycystic kidney disease (other notes).

## Verify
Checked by the builder on 25 Dec 2026. "Confirmed" means the cited source states the figure. EAU means the 2026 online edition of the named guideline.
1. Confirmed (EAU Renal Cell Carcinoma): malignancy in Bosniak III 0.51 and IV 0.89, stable IIF under 1%, 12% of IIF reclassified. IIF follow-up (PMC10571952, NICE NG256).
2. Confirmed: Mayo thrombus levels (PMC13804877, PMC13255778). The EAU sets no size threshold for treating angiomyolipoma; 4 cm is the older rule (PMC13802997).
3. Confirmed: nephrectomy in polycystic kidney disease (PMC13764605, PMC13585814). AAST 2018 grades (EAU Urological Trauma).
4. Confirmed: upper tract risk groups, bladder cuff, single instillation and platinum chemotherapy (EAU Upper Urinary Tract). The 2 cm limit for low risk (PMC13476962).
5. Matched to the radiation oncology notes, not to a trial paper: Wilms and neuroblastoma points, bladder recurrence of 1 in 3 or more after upper tract cancer.
6. Settled on review, see below.
7. Settled on review, see below.

Reviewed by a second agent on 25 Dec 2026 (EAU 2026 pages fetched again and read).
- Confirmed: AJCC 8th edition is still current for kidney, renal pelvis and ureter; they are not on the AJCC list of Version 9 sites for 2021 to 2027 (facs.org). The EAU uses the 2017 TNM.
- Confirmed: warm ischaemia of 25 minutes or less is the usual target (PMC13857691, PMC13785138). The EAU sets no limit.
- Confirmed (EAU): upper tract is 5 to 10% of urothelial cancer; adjuvant pembrolizumab groups; genetic assessment at 46 or younger; second look within 8 weeks.
- Corrected: ablation is for patients unfit for surgery (EAU); the note offered it more widely. Two-checkpoint treatment limited to intermediate and poor risk (CheckMate 214, EAU).
- Corrected: bladder recurrence after nephroureterectomy about 30% (EAU); enhancement threshold now gives the EAU figure of 15 HU too; classic triad now "rare" (0.6% in the EAU).
- Added: think about cisplatin before nephroureterectomy, because kidney function falls after it.
- UNCHECKED: the AAST published a new kidney injury scale in 2025 (PubMed 39836096). Its grades could not be read, so the table stays on 2018, which the EAU 2026 still prints.
- UNCHECKED: Wilms cure rate, changed from "over 90%" to "about 90%" as the safer wording.
- Picture: downloaded, sha256 and CC BY match, no identifiers.

- Book check 26 Dec 2026 (Bailey & Love 28e ch 82, pp 1469-1470 and 1478-1485; Bosniak also ch 81, pp 1458-1461): confirmed Wilms survival about 90%, partial nephrectomy under 4 cm and in selected 4 to 7 cm tumours, adrenal spared, thrombus surgery, nephroureterectomy with bladder cuff, conservative care of most renal injuries; corrected the chapter title in references; added right varicocele and leg swelling with caval thrombus, renal injury in children and without haematuria, pelviureteric avulsion as a reason to explore, more causes of upper tract cancer, juxtaglomerular tumour; book differs on the 4 cm rule for angiomyolipoma, the size limit for low-risk upper tract cancer (1 cm), the enhancement threshold, biopsy of Bosniak III, adrenal invasion in staging and the older renal injury grades. AAST 2025 grades still not seen.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| rcc-ivc-thrombus-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13752718.1/scr-12-01-26-0531-g001.webp | CT of left renal cell carcinoma with inferior vena cava tumour thrombus (Figure 1) | CT: Surg Case Rep 2026;12(1):26-0531, CC BY 4.0, via PMC | 1ac7aa35688a83f4779d81370ee2f95936897dd8c3713ee3da2372f56c104381 |

`license_code` is "CC BY" in the PMC open-data JSON. Looked at by eye: 1600 x 777 webp. The scan was taken after drug treatment and before surgery. No patient name, date or maker's name.
