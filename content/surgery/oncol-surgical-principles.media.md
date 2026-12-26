# Media plan: surgical oncology

- `h-onc-find`: none. Bias and inherited risk are ideas and lists.
- `h-onc-stage`: `b-onc-sarcoma-image`, MRI of a deep forearm sarcoma. Biopsy methods, TNM and markers compare best in tables.
- `h-onc-cure`: `b-onc-sentinel-image`, sentinel node scan with SPECT-CT. Margins are a table; `breast-cancer-staging-surgery` carries sentinel node detail.
- `h-onc-combine`: `b-onc-gist-image`, CT of a stromal tumour before and after imatinib. The logic of order is a table.
- `h-onc-advanced`: none. The pathway is an algorithm.

## Coverage map

- Spread, screening and its biases, inherited cancer, Indian burden and screening: `h-onc-find`
- Biopsy choice and rules, exceptions, TNM, grade, residual tumour, staging tests, markers: `h-onc-stage`
- En bloc resection, steps, margins, frozen section, node dissection, sentinel node: `h-onc-cure`
- Neoadjuvant and adjuvant logic, response, drug gaps, delay: `h-onc-combine`
- Metastasectomy, palliative surgery, emergencies, tumour lysis, follow-up, audit: `h-onc-advanced`
- Left out: molecular biology of cancer in depth, radiotherapy physics and drug classes (little changes a surgeon's action); organ-specific staging (each organ's own note)

## Verify

- Book check 26 Dec 2026 (Bailey & Love 28e ch 12, pp 198-217): confirmed screening criteria and biases, surgery for FAP, MEN2 and BRCA, staging laparoscopy, reasons for combined treatment, cord compression, neutropenic sepsis and immune emergencies; oral margin of 1 cm in life (ch 53, p 821); corrected nothing; added selection bias, role of the team, radiotherapy dose levels, rules for drug combinations, cancers cured without surgery, vena cava obstruction, hypercalcaemia, effusion; book differs on melanoma over 1 mm to 2 mm (2 cm, ch 45, p 658; note keeps 1 to 2 cm). Still unchecked: sarcoma margin, CDH1 surgery (not in ch 12). The chapter only names vena cava obstruction and hypercalcaemia, apart from bisphosphonates. Reviewer checked the first steps in sources: vena cava (apm.amegroups.org article 123283; PMC13171264), calcium (Endocrine Society 2023; PMC12859254), erythropoietin (Cochrane CD006158), 8 Gy (JASTRO, PMC13821233).

- Confirmed at building: NCRP 14,61,427 cases in 2022 and 1 in 9 lifetime (PubMed 36510887, PMC10231735); NFHS-5 screening 1.9% cervical, 0.9% breast, women 30 to 49 (PMC10041275); biopsy of soft tissue masses, core first and track removable (UK sarcoma guideline 2025, PMC11724041); bevacizumab 6 weeks before and 6 to 8 after by NCCN (PMC13857973), at least 28 days (PMC13792906); 6 to 8% more deaths per 4-week delay (PMC12984672); RECIST progression rule (PMC13414333); rasburicase 0.2 mg/kg (PMC13234569).
- Agreed with existing notes: breast and DCIS margins, Z0011, melanoma MSLT-II, FAP timing, 16 gastric nodes, cord compression dexamethasone 16 mg, obstruction in advanced cancer.
- At building, not checked (see the review lines below): India programme ages 30 to 65 and 5-year interval (the MoHFW framework was not opened); BRCA surgery ages; about half of adhesions to a neighbour contain cancer; sarcoma and oral margins; sarcoma referral size about 5 cm (UK 2025 wording not read); chemotherapy to surgery gap 3 to 6 weeks and restart within 8 weeks; radiotherapy window 4 to 12 weeks; Mirels 9; Cairo-Bishop cut-offs; sarcoma subtypes that spread to nodes.
- Review (different agent), confirmed: India screening age 30 to 65, every 5 years (PMC12227947, PMC12948155); BRCA surgery ages (PMC13838372); sarcoma referral size over 5 cm, deep or growing (PMC11724041); surgery within 4 to 8 weeks of neoadjuvant chemotherapy in breast cancer, trials use 3 to 6 (PMC13599754, PMC13724669); Mirels 9 or more (PMC13859750); Cairo-Bishop cut-offs (PMC11662854, PMC10955075); node-spreading sarcomas (PMC12355411); rectal surgery 4 to 12 weeks after radiotherapy (PMC13341913).
- Corrected: phosphate limit is 6.5 mg/dL in a child; "about half" of adhesions removed (series vary, 70% in PMC8273713); routine CT staging no longer implied for early breast cancer.
- Added: ASCO 2025 on leaving out sentinel biopsy (PubMed 40209128); HPV vaccination launched 28 February 2026 (PIB 2234009); table of radiotherapy and drug classes, with neutropenic fever.
- UNCHECKED: sarcoma and oral margins (agree with general teaching); restart of chemotherapy within about 8 weeks; gene-specific surgery other than BRCA; neutrophil low point 7 to 14 days (from memory).

- Fact check 25 Dec 2026: confirmed Neutrophil low point at 7 to 14 days (PMC9715510, PMC13381977); Chemotherapy restarted within about 8 weeks of surgery (ESMO localised colon cancer guideline 2020, https://discovery.ucl.ac.uk/10106865/1/1-s2.0-S0923753420399324-main.pdf).

- Deepened 26 Dec 2026: introduction, abbreviations spelt out, reasons added, worked lead-time example, four more inherited syndromes (pg), imaging as a list, blood clot prevention, circulating tumour DNA (pg), three pictures. No dose, margin, cut-off, question or card changed. The frozen section weak points were cut here because "Biopsy, pathology and molecular tests for the surgeon" teaches them.
  - New facts checked: Li-Fraumeni, avoid ionising radiation where possible (PMC13574328, PMC13800390); Peutz-Jeghers STK11 (PMC13831750, PMC13399434); Cowden PTEN (PMC13833315); heparin for about 28 days after major abdominal or pelvic cancer surgery (PMC12554483, PMC9796069); DYNAMIC, chemotherapy 15% against 28%, 2-year result not inferior, no gain from escalation in DYNAMIC-III (PMC13859175, PMC13589515); ECOG 3 means in bed or chair more than half of waking hours (PMC12745942).
  - From general teaching, for the reviewer: organs affected in Cowden and von Hippel-Lindau disease, how allopurinol and rasburicase differ.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| oncol-forearm-sarcoma-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC8069769.1/diagnostics-11-00695-g004.jpg | MRI: deep forearm sarcoma first read as a benign neurofibroma (Figure 4) | MRI: Diagnostics (Basel) 2021;11(4):695, CC BY 4.0, via PMC | c1b040c262518726b751e186d9ee4b71f7049e0c308f8aa1f5b4b32794db4ad1 |
| oncol-sentinel-spect-ct-pelvis | https://pmc-oa-opendata.s3.amazonaws.com/PMC13300734.1/jcm-15-04705-g002.jpg | Sentinel node scan and SPECT-CT after cervical tracer injection (Figure 2) | Scan: J Clin Med 2026;15(12):4705, CC BY 4.0, via PMC | 27c88d696839b2a03c21a81b94e3a6a40841e26d0397a151c01a21a1f9a34c0c |
| oncol-gist-imatinib-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12511881.1/scr-11-01-25-0486-g002.jpg | CT: duodenal stromal tumour before and after imatinib (Figure 2) | CT: Surg Case Rep 2025;11(1):25-0486, CC BY 4.0, via PMC | 6491295bce76da3d1808c741284ded82992d0f270247585f0eaf314b215e02f6 |


- `oncol-forearm-sarcoma-mri`: licence JSON "CC BY". Looked at it: Panel letters only. The paper does not name the limb part; two bones and the joint seen show a forearm. 671 x 824.
- `oncol-sentinel-spect-ct-pelvis`: licence JSON "CC BY". Looked at it: R and L only in the margins. 706 x 439. Patients had stage IA endometrial cancer.
- `oncol-gist-imatinib-ct`: licence JSON "CC BY". Looked at it: Panel letters only. 699 x 346. 55 mm to 27 mm; local excision instead of pancreaticoduodenectomy (same paper).

## Drawings wanted

- Biopsy track in a limb: right (needle along the line of the planned incision) against wrong (crosswise cut through a second compartment); after `b-onc-rules`.
- Total mesorectal excision specimen, smooth against torn surface; after `b-onc-steps`. The open picture found (PMC13869954) shows a brand name on the ruler.
