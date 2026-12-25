# Media plan: metastases, impending fracture, myeloma, soft tissue sarcoma

- `h-mms-work`: none. Film patterns are a table.
- `h-mms-fix`: algorithm `b-mms-plan` and picture `b-mms-nail`, prophylactic nailing.
- `h-mms-spine`: none. SINS and Harrington are tables.
- `h-mms-myel`: none. No new skull film was looked for.
- `h-mms-sts`: none. Types are a table.

## Coverage map

- Work-up, solitary lesion, hypercalcaemia, bone drugs, single fraction: `h-mms-work`
- Mirels, choice of operation, rules of fixation: `h-mms-fix`
- Cord compression, SINS, NOMS, acetabulum, tuberculosis or tumour: `h-mms-spine`
- Myeloma criteria, surgery, plasmacytoma, India: `h-mms-myel`
- Soft tissue sarcoma work-up, types, excision, radiotherapy, follow-up: `h-mms-sts`
- Left out: myeloma drug regimens and staging, radiotherapy technique, retroperitoneal sarcoma.

## Verify

Checked while building:

- Mirels bands, 30 mm rule, radiotherapy 2 to 4 weeks after surgery, 8 Gy: repo bonetum-musculoskeletal-tumours. Low specificity: PMC13543789. Misses humeral lesions: PMC13859750. More retreatment after 8 Gy: PMC13821233.
- Zoledronic acid 4 mg over 15 minutes, 4 to 12 weekly, not below 30 mL/min; denosumab 120 mg: repo sarcoma-bone-mets.
- MRI within 24 hours, dexamethasone 16 mg then 16 mg daily, taper: NICE NG234 recommendations page, 1.5.2 and 1.8.1, read direct. MRI within a week for pain alone: PMC13761652, repo.
- SINS bands: PMC13838085. Patchell: repo oncemerg-svc-cord-tamponade.
- Myeloma criteria, light-chain type one in five, plasmacytoma half in 10 years, Bengaluru median 57: repo myeloma-diagnosis and myeloma-treatment.
- 50 Gy before, 60 to 66 Gy after, wound complications: PMC13426042. T groups, twice the wound trouble: repo.
- Residual tumour in half or more of re-excisions: PMC13273937, PMC13680889. Follow-up intervals: PMC10527323.
- NDPS amendment 2014: repo bonemets-evaluation-fracture.
- Embolisation is stated without a time limit: sources differ (PMC11674545).
- Standard teaching, not opened: Harrington classes, SINS items, soft tissue tumour table, nodal spread list.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| femur-metastasis-prophylactic-nail-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC9711921.1/cureus-0014-00000030946-i06.jpg | Femur radiographs: metastatic lesion of the shaft and prophylactic intramedullary nail (Figure 6) | Radiographs: Cureus 2022;14(10):e30946, CC BY 4.0, via PMC | bd6ca5e44531aa583b3133f2953ced3864dc66f8f7050176e774b544e2aad586 |
