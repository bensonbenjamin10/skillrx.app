# Media plan: breast problems in the gynaecology clinic (Williams Gynecology, chapter 12)

- `h-gynbreast-clinic`: none. No clinical photographs of breasts; the examination is an ordered list.
- `h-gynbreast-image`: none. A spiculated mass and a fibroadenoma are pictured in the surgery note; here the action table and `b-gynbreast-algo` teach.
- `h-gynbreast-treat`: none. Tables of first treatment.
- `h-gynbreast-risk`: none. Ages and risks are a table.

No active lesson: the algorithm does the work.

## Coverage map

Written from knowledge of the subject, not from the book's text. The note is the gynaecologist's part; operations and staging are in `content/surgery`.

| Teaching point | Where |
| --- | --- |
| Complaints, examination, referral speed | `h-gynbreast-clinic` |
| Imaging by age, BI-RADS, lump algorithm | `h-gynbreast-image` |
| Pain, discharge, mastitis, hormones and the breast | `h-gynbreast-treat` |
| Risk, BRCA, risk-reducing surgery, chemoprevention, screening | `h-gynbreast-risk` |
| Breast lump in pregnancy | `b-gynbreast-trap-preg` |
| Fibroadenoma, phyllodes, atypia, DCIS, LCIS on biopsy | `b-gynbreast-core`; treatment in `content/surgery` breast notes |
| Breast cancer treatment | left out: `content/surgery` breast notes |
| Breast anatomy and development | left out: surgery note; puberty in `paedgyn-puberty-disorders` |

## Verify

Builder's check, 25 Dec 2026.

1. Matches `content/surgery` breast notes: under 40 ultrasound first, BI-RADS bands, tamoxifen 10 mg for mastalgia, mastitis and abscess care, MRI from 25 and mammogram from 30, surgery ages, BRCA risks, Mumbai trial. `ovca-epithelial-management` gives ovarian risks of 39 to 58% (BRCA1) and 13 to 29% (BRCA2); the rounded figures here agree.
2. Matches `contra-methods-eligibility`: breast cancer now is category 4 for all hormones.
3. Recalled: WHO categories 1 (benign disease, family history), 2 (undiagnosed mass) and 3 (past cancer, 5 years clear); pill halving ovarian cancer risk in carriers; testing criteria (simplified from NCCN); 20% lifetime risk for MRI; 2-week lump rule in pregnancy; prolactin 100 ng/mL for MRI; ovarian vessels tied 2 cm above the ovary; mammogram missing about 1 in 10 cancers that can be felt; American age bands for the first image.

### Review, 25 Dec 2026 (different agent)

- Confirmed: NCCN testing criteria (table in PMC11519381). Biopsy table agrees with `breast-assessment-benign`.
- Corrected: testing list now has triple-negative at any age, PARP inhibitor decisions, pancreatic cancer in a first-degree relative, and three or more breast or prostate cancers on one side.
- Added: `b-gynbreast-core`, what a core biopsy report means (fibroadenoma, phyllodes, atypia, LCIS, DCIS).
- UNCHECKED (read and judged right, no source opened): first-degree limit for pancreatic cancer; WHO categories; prolactin 100 ng/mL; 1 in 10 cancers missed on a mammogram; vessels tied 2 cm above the ovary.

Fact check 25 Dec 2026: confirmed MRI considered above 100 ng/mL (PMC10942128); WHO categories 1, 2, 4 and 3 (WHO MEC 5th edition, 2015; the breast rows of the 2025 edition were not opened).
