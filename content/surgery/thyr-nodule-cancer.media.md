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
- Lingual thyroid, thyroglossal cyst and thyroiditis: "Goitre, Graves disease and toxic nodules". Hypothyroidism: named only (medical care).
- 48 blocks: kept over the usual 45 because one note holds four cancers and their staging.

## Verify

- Read by the builder in the guideline text: ATA 2025 extent, neck dissection, radioiodine activities, risk figure, node FNA size, response thresholds partly via the executive summary; ATA 2015 medullary RET timing, 500 and 200 pg/mL cut-offs; ATA 2021 anaplastic recommendations 12 to 21. Bethesda 2023 risks from an adapted table in PMC11756370.
- From memory, check: ACR TI-RADS points and sizes; AJCC 8 tables; ATA 2015 medullary post-operative figures (150 pg/mL, doubling time under 6 months).
- "About 8 to 9 in 10" papillary.
- Contrast iodine clears within 1 to 2 months.
- Active surveillance interval (6-monthly for 1 to 2 years, then yearly) read in a review of ATA 2025, growth over 3 mm likewise.
- Selpercatinib named as the RET-mutant choice; vandetanib or cabozantinib otherwise.
- Hot nodules "almost never cancer".
- Panato 2020 registry figures: read from the paper's summary.

### Reviewer, 25 Dec 2026

The page-fetch budget was used up and searches returned titles only, so no guideline text was opened in this review. "UNCHECKED" means consistent with the reviewer's own knowledge but not seen in the source.

- Confirmed: picture hash, CC BY 4.0 licence and caption against the article XML and the image itself.
- Agrees with reviewer's knowledge, source not opened: ACR TI-RADS points and sizes; AJCC 8 tables; ATA 2015 medullary cut-offs and RET timing; ATA 2021 anaplastic staging and BRAF treatment; SELECT figures; Bethesda 2023 averages.
- Corrected: thyroxine after lobectomy is now "only if the TSH rises" (the "third to a half" figure clashed with note 3 and is removed).
- Added: AJCC 8 stage groups for medullary cancer; FDG PET incidentaloma; follow-up after lobectomy mainly by ultrasound. All from knowledge, UNCHECKED.
- UNCHECKED: ATA 2025 risk-group criteria and percentages, radioiodine activities, TSH goals and thyroglobulin thresholds (read by the builder only); BTA/BAETS 2026 advice on U3 nodules under 1 cm; Panato registry figures.

### Source check, 25 Dec 2026 (Europe PMC open-access full text)

These lines replace the UNCHECKED lines above where they differ. A PMCID is the paper whose text was read; most are reviews or later papers that restate the guideline, not the guideline itself.

- Confirmed: ACR TI-RADS sizes for FNA and follow-up (PMC13740545, PMC13755605).
- Confirmed: ATA 2025 four risk groups and percentages (PMC13728339); intermediate-high and high criteria (PMC13705834); radioiodine activities for every group (PMC13705834).
- Corrected: low-intermediate risk now covers foci on both sides when 1 cm or less (PMC13577764).
- Confirmed: ATA 2025 TSH goals, normal range for excellent or indeterminate response and below normal for incomplete response; thyroglobulin 0.2 and 2.5 ng/mL (PMC13326724).
- Confirmed: BTA/BAETS 2026 on U3 nodules under 1 cm, if there are no symptoms or suspicious clinical features (PMC13124684).
- Confirmed: SELECT 18.3 and 3.6 months (PMC13568781); medullary cut-offs 500 pg/mL (PMC13226635), 200 pg/mL (PMC13574233), 150 pg/mL and doubling time under 6 months (PMC13407698); anaplastic IVA to IVC (PMC13858159); FDG focal uptake, up to 35% malignant (PMC13407842); Bethesda 13% for I and 22% for III (PMC13299025).
- UNCHECKED: Bethesda averages for II, IV, V and VI (builder read them in PMC11756370); AJCC 8 stage groups for differentiated and medullary cancer; Panato registry figures; timing of RET surgery; breastfeeding and conception intervals around radioiodine.

- Fact check 25 Dec 2026: confirmed stop breastfeeding at least 3 months before radioiodine and avoid pregnancy for 6 months after (PMC13705834); RET timing, M918T in the first year, C634 at or before 5 years (PMC13574233, PMC7531599).

- Book check 26 Dec 2026 (Bailey & Love 28e ch 55, pp 853-871): confirmed follicular adenoma and carcinoma cannot be told apart on cytology, papillary about 80%, lobectomy for a single low-risk cancer, contrast CT not to be withheld, no routine radioiodine or TSH suppression in low risk, level VI clearance in medullary cancer, RET timing for 918 and 634; corrected nothing; added cysts, cold nodules, occult nodes, post-dose scan, radiation under 5 years; book differs on AJCC groups at 55 or over, RET codon 804, lymphoma treatment, risk in multinodular glands (note kept).

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| thyroid-suspicious-nodules-us | https://pmc-oa-opendata.s3.amazonaws.com/PMC13664508.1/diagnostics-16-03103-g001.webp | Ultrasound features of high-risk and malignant thyroid nodules (Figure 1) | Ultrasound: Diagnostics (Basel) 2026;16(19):3103, CC BY 4.0, via PMC | ee8e0570ff93cb4765577ebc71703bf3df1b751847083f89d978c25f36d03fd0 |
