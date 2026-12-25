# Media plan: thyroid nodule and thyroid cancer (chapter 55, note 1 of 3)

- `h-tn-nodule`: image `b-tn-us-image` (two suspicious nodules on ultrasound: echogenicity, lobulation, foci). The TI-RADS words need a picture.
- `h-tn-cyto`: none. The categories are a table; the capsule point is an idea, and one smear would not teach it.
- `h-tn-dtc`: none. Stage and extent are rules, best as tables.
- `h-tn-after`: none. Risk and radioiodine read as tables.
- `h-tn-other`: none. Work-up lists and a RET table.

## Coverage map

- Nodule assessment, TSH, scintigraphy, TI-RADS, FNA: here, `h-tn-nodule`.
- Bethesda and indeterminate cytology, NIFTP: here, `h-tn-cyto`.
- Papillary, follicular, oncocytic, poorly differentiated cancer; AJCC 8; extent of surgery; neck dissection; active surveillance; invasion of airway: here, `h-tn-dtc`.
- Risk groups, radioiodine, TSH goals, thyroglobulin, refractory disease: here, `h-tn-after`.
- Medullary cancer, MEN 2, anaplastic cancer, lymphoma, metastases: here, `h-tn-other`.
- Goitre, thyrotoxicosis, retrosternal goitre, storm, preparation: "Goitre, Graves disease and toxic nodules".
- Surgical anatomy, operation, nerve, parathyroid, haematoma, follow-up: "Thyroidectomy: steps and complications".
- Embryology, lingual thyroid and thyroglossal cyst: left out beyond one line (a developmental neck topic); hypothyroidism and Hashimoto thyroiditis: named only (medical care).
- 48 blocks: kept over the usual 45 because one note holds four cancers and their staging.

## Verify

- Read by the builder in the guideline text: ATA 2025 extent, neck dissection, radioiodine activities, risk figure, node FNA size, response thresholds partly via the executive summary; ATA 2015 medullary RET timing, 500 and 200 pg/mL cut-offs; ATA 2021 anaplastic recommendations 12 to 21. Bethesda 2023 risks from an adapted table in PMC11756370.
- From memory, check: ACR TI-RADS points and sizes; AJCC 8 tables; ATA 2015 medullary post-operative figures (150 pg/mL, doubling time under 6 months).
- "About 8 to 9 in 10" papillary; "about a third to a half need thyroxine after lobectomy".
- Contrast iodine clears within 1 to 2 months.
- Active surveillance interval (6-monthly for 1 to 2 years, then yearly) read in a review of ATA 2025, growth over 3 mm likewise.
- Selpercatinib named as the RET-mutant choice; vandetanib or cabozantinib otherwise.
- Hot nodules "almost never cancer".
- Panato 2020 registry figures: read from the paper's summary.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| thyroid-suspicious-nodules-us | https://pmc-oa-opendata.s3.amazonaws.com/PMC13664508.1/diagnostics-16-03103-g001.webp | Ultrasound features of high-risk and malignant thyroid nodules (Figure 1) | Ultrasound: Diagnostics (Basel) 2026;16(19):3103, CC BY 4.0, via PMC | ee8e0570ff93cb4765577ebc71703bf3df1b751847083f89d978c25f36d03fd0 |
