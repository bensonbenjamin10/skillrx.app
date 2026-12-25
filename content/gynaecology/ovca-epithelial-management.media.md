# Media plan: ovarian cancer and the adnexal mass (Williams Gynecology, chapter 35)

- `h-ovca-risk`: none. Types and gene risks are tables.
- `h-ovca-mass`: none. An ultrasound of an irregular solid-cystic mass would help; no clean open-licence one was found in the time given.
- `h-ovca-stage`: `b-ovca-ct`, CT of ascites with early omental caking.
- `h-ovca-drugs`: none. Drug choices are tables.
- `h-ovca-border`: none. Operations are a table.

No active lesson: the choice of surgery or chemotherapy first is the algorithm `b-ovca-algo`.

## Coverage map

Written from knowledge of the subject, not from the book's text.

| Teaching point | Where |
| --- | --- |
| Tubal origin, histological types | `b-ovca-origin`, `b-ovca-types` |
| Risk factors, screening, genes, risk-reducing surgery | `b-ovca-modify` to `b-ovca-rrso-steps` |
| Symptoms, tumour markers | `b-ovca-present`, `b-ovca-markers` |
| IOTA, ADNEX, RMI, what to do with a cyst | `b-ovca-iota` to `b-ovca-trap-needle` |
| Tuberculosis against cancer | `b-ovca-india` |
| FIGO 2014, staging surgery | `b-ovca-figo`, `b-ovca-early-op` |
| Primary and interval debulking, HIPEC | `b-ovca-algo` to `b-ovca-hipec` |
| Chemotherapy, bevacizumab, PARP inhibitors, relapse | `h-ovca-drugs` |
| Borderline tumours, fertility, follow-up | `h-ovca-border` |
| Germ cell and sex cord-stromal tumours | left out: chapter 36 note |
| Benign masses in detail, torsion | left out: chapter 9 (Pelvic Mass) note |

## Verify

Confirmed while building:
1. FIGO 2014 stages, chemotherapy doses, LION, BRCA surgery ages, appendix rule (FIGO cancer report 2025, PMC12411830).
2. BRCA lifetime risks 39 to 58% and 13 to 29% (PMC13549723). RMI cut-off 250 (NICE CG122 page, read). IOTA rules (PMC13608372, PMC10150711).
3. TRUST 54.3 against 48.3 months, not significant (PMC12938755, PMC12984216). OVHIPEC-1 44.9 against 33.3 months at 10 years (PMC13359753).
4. SOLO-1 67% against 46.5% at 7 years; its survival analysis did not meet the preset significance level (PMC13778618). PRIMA (PMC12171271, PMC13678890). Niraparib dose (PMC13809314).
5. MIRASOL (PMC13367640). KEYNOTE-B96 and the February 2026 approval (FDA page, read). DESKTOP III (PMC11852647). MRC OV05 (PMC12909368).
6. Borderline cystectomy relapse up to 30% (PMC13797366).

Reviewed 25 Dec 2026 by a second agent.

Corrected:
1. CA-125 in primary care: NICE now uses age-specific levels, 35, 31, 24, 25 and 31 IU/mL (NICE QS18 statement 2, updated 2026, and NG12 table 1, read). The note taught 35 for all.
2. Upstaging "about 1 in 5", not 3 in 10 (18.7% of 5,194 women, PMC13797366).
3. Lynch ovarian risk: MSH6 is not low (10 to 17% for MLH1, MSH2, MSH6, PMC6774998); surgery from 35 to 40.
4. RAD51C, RAD51D, BRIP1: 5 to 20% (PMC13605321).
5. Postmenopausal simple cyst: 3 cm or less needs no follow-up (RCOG 34 PDF, read).
6. Risk-reducing surgery "about 80% or more": the 96% was not found.
7. Tumour through the bowel wall added to IVB.

Confirmed:
1. FIGO 2014 stages (PMC12411830). Yearly scan at 5 to 7 cm before the menopause (RCOG 62 PDF, read). RMI 250 (NICE CG122, read).
2. US niraparib label: HRD-positive first line, germline BRCA at relapse; 200 mg, 300 mg if 77 kg or more with platelets 150,000 or more (DailyMed, read).
3. Pill 20% per 5 years (PMC13449713). Surgery at 45 to 50 for RAD51C, RAD51D, BRIP1 (PMC13838372). CA-125 to CEA ratio of 25 (PMC13499611).
4. Ascitic adenosine deaminase about 39 (PMC13711238, PMC10005918). CA-125 above 500 in tuberculosis is uncommon but reported (PMC13502480, PMC12977845).
5. Myelodysplasia about 1 in 100 (0.73% to 1.6%, PMC13136232, PMC13306488). Bevacizumab gap (PMC13360071). EWOC-1: single carboplatin did worse (PMC10505350, PMC10851467).
6. Borderline 10-year survival over 95% in stage I (PMC13619954). HIPEC dose (PMC8728663).
7. Picture: downloaded, sha256 matches, caption matches the paper, CC BY 4.0. Panel D shows a density reading only; no names or numbers.

UNCHECKED:
1. Five-year survival by stage (over 9 in 10; about 3 in 10).
2. National Cancer Grid title.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| ovca-ct-ascites-omental-cake | https://pmc-oa-opendata.s3.amazonaws.com/PMC13105303.1/cureus-0018-00000105776-i01.jpg | CT of peritoneal high-grade serous carcinoma with ascites and omental caking (Figure 1) | Scan: Cureus 2026;18(3):e105776, CC BY 4.0, via PMC | e485c0ef7db3e61098c4ca250b298ea64bb58a2bf4b1889c007ad71841d7e0c2 |
