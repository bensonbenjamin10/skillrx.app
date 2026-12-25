# Media plan: uterine sarcoma (Williams Gynecology, chapter 34)

- `h-sarc-types`: none. The five tumours are one table.
- `h-sarc-suspect`: `b-sarc-mri`, T2 MRI of a very large uterine leiomyosarcoma.
- `h-sarc-morc`: none. Rules and an algorithm.
- `h-sarc-surgery`: none. Staging and surgery are tables.
- `h-sarc-drugs`: none. Drug choices are a table.

No active lesson: the decision is taught by the algorithms `b-sarc-algo` and `b-sarc-after`.

## Coverage map

Written from knowledge of the subject, not from the book's text.

| Teaching point | Where |
| --- | --- |
| Types, histology, outlook | `b-sarc-what`, `b-sarc-family` |
| Carcinosarcoma placement; STUMP | `b-sarc-trap-carcino`, `b-sarc-stump` |
| Hidden sarcoma, red flags, imaging, biopsy limits | `h-sarc-suspect` |
| Morcellation; sarcoma found after surgery | `b-sarc-morcwhy`, `b-sarc-morcrule`, `b-sarc-after` |
| FIGO 2009 stage, surgery by type, operative steps | `h-sarc-surgery` |
| Adjuvant and advanced treatment, hormones | `b-sarc-adj`, `b-sarc-drug`, `b-sarc-hrt` |
| Follow-up | `b-sarc-follow`, `b-sarc-trap-lung` |
| Treatment of ordinary fibroids | left out: the pelvic mass and fibroids note |
| Endometrial cancer staging | left out: the endometrial cancer note |

## Verify

Checked while building:
1. Types, survival, imaging accuracy, sampling 43% for LMS (PMC13296568, PMC13635392, PMC13706578).
2. Hidden sarcoma 1 in 225 to 1 in 580, LMS 1 in 495 to 1 in 1,100, and morcellation limits (FDA page). The fibroids note now gives the same range.
3. LMS-04: doses, 33 against 24 months (NEJM 2024). GOG 261, EORTC 55874, GOG 277, GeDDiS as restated in reviews.
4. FIGO 2009 is still current; no newer sarcoma system was found.
5. ESGO/EURACAN/GCIG 2024: ovaries, nodes, adjuvant treatment, follow-up.

Builder's unchecked list (settled in the review below):
1. STUMP follow-up every 6 months for 5 years, then yearly.
2. Doxorubicin lifetime limit of about 450 mg/m2.
3. Operative steps. Hereditary retinoblastoma and Li-Fraumeni as risks.
4. PM-JAY wording and National Cancer Grid title.

### Review, 25 Dec 2026 (second agent)

This list replaces the unchecked list above.

- Confirmed: FDA ranges (FDA page read); 2 to 3 in 100 after 60 (PMC13706578); STUMP every 6 months for 5 years, then yearly, from case series and not a guideline (PMC11906398, PMC13298523); doxorubicin limit 450 mg/m2 (PMC13527228, PMC11899045); hereditary retinoblastoma and Li-Fraumeni (PMC13706578).
- Added: LMS survival by stage from SEER (PMC13706578).
- UNCHECKED: operative steps; PM-JAY wording; National Cancer Grid title.
- Picture: sha256, caption, CC BY 4.0 and margins checked.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| utsarc-leiomyosarcoma-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13080261.1/CROM-2026-1838527-g001.jpg | Uterine leiomyosarcoma: sagittal T2 MRI of a large mixed-signal mass (Figure 1) | Scan: Case Rep Oncol Med 2026;2026:1838527, CC BY 4.0, via PMC | f5c8e49be2f199f53fcb9732793f7e5c01fd46fb7c09fa925a83835a0bcda536 |
