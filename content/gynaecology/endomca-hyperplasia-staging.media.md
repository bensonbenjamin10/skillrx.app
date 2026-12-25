# Media plan: endometrial hyperplasia and cancer (Williams Gynecology, chapter 33)

- `h-eca-hyper`: none. Risk factors and the two kinds of hyperplasia are tables.
- `h-eca-dx`: `b-eca-mri`, MRI showing the subendometrial line broken where tumour enters the myometrium.
- `h-eca-stage`: none. Staging is a side-by-side table.
- `h-eca-surgery`: none. No open-licence picture of a green sentinel node was found in the time given.
- `h-eca-beyond`: none. Rules and drug choices are tables.

No active lesson: the decision is taught by the algorithm `b-eca-algo`.

## Coverage map

Written from knowledge of the subject, not from the book's text.

| Teaching point | Where |
| --- | --- |
| Risk factors, protective factors, two pathways | `b-eca-estrogen`, `b-eca-risk` |
| Hyperplasia: classes, risk, treatment | `b-eca-hyper`, `b-eca-trap-hyper`, `b-eca-regress` |
| Symptoms, sampling, imaging | `h-eca-dx` |
| Histological types, LVSI, FIGO 2023 and 2009 | `b-eca-types`, `b-eca-figo`, `b-eca-ia3` |
| Molecular classes | `b-eca-mol`, `b-eca-trap-mol` |
| Surgery, sentinel nodes, structures at risk | `b-eca-op` to `b-eca-fires` |
| Adjuvant treatment | `b-eca-adj`, `b-eca-portec` |
| Fertility sparing, Lynch syndrome | `b-eca-fert`, `b-eca-lynch` |
| Advanced and recurrent disease, follow-up | `b-eca-adv`, `b-eca-follow` |
| Causes and treatment of abnormal bleeding | left out: "Abnormal uterine bleeding: causes, work-up and treatment" |
| Uterine sarcoma | left out: chapter 34 note |

## Verify

Confirmed while building (open-access papers that restate the guideline):
1. FIGO 2023 stages, IA3 limits, LVSI of 5 or more vessels (PMC13219228); pelvic peritoneum was IVB in 2009 (PMC13316865); POLEmut IAm and p53abn IICm (PMC13513586).
2. ESGO 2025 risk groups and treatment (PMC13219228, table 3; its 5-year relapse bands are under 8, 8 to 14, 15 to 24, 25 or more, PMC13564903). The note's table is simplified.
3. FIRES 97.2% and 99.6% (PMC13764597). PORTEC-3 p53abn 59% against 36% (PMC13762550); 10-year analysis (PMC12479390).
4. Hyperplasia: under 5%, oral doses, 6 months (PMC13359761). Fertility-sparing doses, 6 to 12 and 15 months, two biopsies 3 months apart (PMC10392114, PMC13565124).
5. Lynch: 43.2% MLH1, 53.3% MSH2, 49.6% MSH6, 23.3% PMS2 at 75 years, endometrial or ovarian (PMC10166779).
6. RUBY dMMR hazard ratio 0.28 for progression (PMC13392825).

Reviewed 25 Dec 2026 by a second agent.

Confirmed:
1. FIGO 2023 IIA, IIB, IIC, IA3 limits, LVSI of 5 or more vessels, POLEmut change (FIGO cancer report 2025, PMC12411821).
2. RCOG 67 (rcog.org.uk PDF, read): LNG-IUS first, oral doses, 6 months, BMI 35 or oral treatment then yearly, 12-month rule, 6 to 12 monthly after atypia. "Abnormal uterine bleeding" note agrees on hyperplasia.
3. Dostarlimab 500 mg for 6 cycles, then 1,000 mg every 6 weeks (PMC13440458, PMC12938156).
4. Megestrol 160 mg, medroxyprogesterone 200 mg (PMC8986694, PMC12411821). Letrozole 2.5 mg is the trial dose (PMC8805805, PMC13887634).
5. Trastuzumab with chemotherapy for HER2-positive serous cancer and carcinosarcoma (PMC13406641); the trial was in serous cancer.
6. Response to fertility-sparing treatment 65 to 83% (PMC13464347, PMC13887594).
7. Picture: downloaded, sha256 matches, caption matches the paper, CC BY 4.0, no names or numbers on it.

Corrected:
1. "Nine in ten present with bleeding" now refers to postmenopausal women with the cancer.
2. Lynch surgery "from 35 to 40", and no strong advice for PMS2 (Manchester consensus, PMC6774998).
3. Tamoxifen 2 to 4 times (FIGO 2025 gives fourfold). Two classifiers 3 to 6 in 100 (PMC13541202).
4. Vault relapse: local control about 9 in 10 (PMC12297922, PMC13163091).
5. FIGO 2009 stage of a IIC tumour can also be II.
6. India: steady rise since 1990 (PMC13365770); "women in their forties" removed.

UNCHECKED:
1. 1 in 10 women with postmenopausal bleeding have cancer, and 9 in 10 postmenopausal cancers bleed: the source is Clarke 2018 (JAMA Internal Medicine), cited by FIGO 2025; its figures were not opened.
2. National Cancer Grid title. Surveillance from 35 in Lynch syndrome (practice differs by country, PMC11728026).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| endomca-mri-subendometrial-line | https://pmc-oa-opendata.s3.amazonaws.com/PMC13025262.1/cancers-18-01005-g002.jpg | MRI of endometrioid carcinoma interrupting subendometrial enhancement (Figure 2) | Scan: Cancers (Basel) 2026;18(6):1005, CC BY 4.0, via PMC | 157138e19ae1abba3149f62906be9e3ac08142da7cca1cbdfcee36131d9083e8 |
