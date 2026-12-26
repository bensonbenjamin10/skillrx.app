# Media plan: surgdx-biopsy-pathology-molecular

- `h-sdx-sample`: `b-sdx-cyto-image`, thyroid smears against a cell block (what cytology can and cannot show). Method choice is a table and an algorithm; core and skin biopsy are lists.
- `h-sdx-specimen`: `b-sdx-orient-image`, breast specimen with short and long sutures. Fluids and frozen section are a table and lists.
- `h-sdx-stain`: `b-sdx-mmr-image`, mismatch repair stains, kept and lost.
- `h-sdx-report`: none. Wording is a table.

No active lesson.

## Coverage map (chapter 11, from general knowledge of the subject)

- FNAC, core, punch, incisional, excisional, endoscopic biopsy; FNAC technique; which test for which lump -> `h-sdx-sample`
- Fixation, fluids, labelling, orientation, frozen section -> `h-sdx-specimen`
- Immunohistochemistry, molecular tests that change surgery, tumour against germline -> `h-sdx-stain`
- Report order, wording, mismatch with the patient -> `h-sdx-report`
- Left out: laboratory methods (PCR, sequencing chemistry), autopsy, tumour markers and biopsy track rules in depth (taught in the note on chapter 12).

## Verify

Checked while building (Europe PMC, 25 Dec 2026):
- Formalin within 1 hour, 6 to 72 hours, ratio 10:1: PMC13788667, PMC13240924.
- MLH1 loss with BRAF V600E or methylation means sporadic; valid for colorectal cancer only: PMC13850258, PMC13510323.
- PDGFRA D842V resistant to imatinib: PMC13823474.
- Lymphoma: whole node preferred, core if not accessible: PMC10440969.
- Melanoma 2 mm biopsy margin, sarcoma 5 cm rule, node counts 12 and 16: agree with the note on chapter 12.

Reviewer (different agent, 25 Dec 2026):
- Confirmed: Michel medium or fresh saline, never formalin, for immunofluorescence (PMC13605635); urate lost in formalin and water, use alcohol (University of Chicago and Weill Cornell pathology pages); formalin about 0.5 to 1 mm an hour (PMC13774813); PAX8, GATA3, p40, CDX2 (PMC13675108, PMC13649164). Picture: sha256, licence, caption and margins checked.
- Corrected: Bouin is the traditional testis fixative, formalin is often adequate (PMC6940599); GATA3 also marks bladder; p63 loss supports, not proves, invasion; mitotic count added to NET grade.
- Added: special stains, PCR, FISH and sequencing in a line, Bethesda classes in the wording table.
- UNCHECKED: needle gauges; frozen section about 20 minutes; glutaraldehyde; ER from 1%; fluoropyrimidine in stage II colon cancer; Truenat and Xpert on tissue (NTEP).
- Book check 26 Dec 2026 (Bailey & Love 28e ch 11, pp 177-197): confirmed deficient mismatch repair gains nothing from fluorouracil, testing of every new colorectal cancer, MLH1 methylation and BRAF in sporadic cancer, RAS and EGFR antibodies, stains for each tumour type, Ki-67 for neuroendocrine grade, frozen section limits; corrected none; added Perls stain, TTF-1 in thyroid, SDH-deficient GIST, HER2 in stomach cancer, checkpoint drug markers, infection warning, specimen storage time, crush and burn artefact, mimics of cancer; book differs on fixation time for large specimens (24 to 48 hours) and fresh tissue for electron microscopy. Still open: needle gauges, frozen section about 20 minutes, glutaraldehyde, ER from 1%, Truenat and Xpert on tissue (not in the chapter).

- Deepened 26 Dec 2026: introduction, core biopsy steps, punch and ellipse steps, frozen section steps, microscopic words from dysplasia to grade, oncogene and suppressor genes, reasons in every table, two pictures. No dose, cut-off, question or card changed.
  - New facts checked: HER2 3+ is complete intense membrane staining in more than 10% of cells (PMC13743236, PMC13741745); Nottingham score 3 to 5, 6 to 7, 8 to 9 (PMC13555851); core needle kept parallel to the chest wall, fired from the edge of the lump (PMC13121039); 22 mm throw and 14 gauge device in use (PMC13580818, PMC12744215); melanoma excision along the limb (PMC3835107, PMC2712595); frozen section target of 20 minutes from receipt (PMC12865514).
  - From general teaching, for the reviewer: air-in-syringe smear technique, punch steps, haemostasis by pressure, two-hit explanation of suppressor genes. Plain lignocaine 3 mg/kg is Benson's settled limit.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| surgdx-mmr-ihc-msh2-loss | https://pmc-oa-opendata.s3.amazonaws.com/PMC13727505.1/IJU5-9-e70293-g002.webp | Mismatch repair immunohistochemistry showing loss of MSH2 and MSH6 in Lynch syndrome (Figure 2) | Slide: IJU Case Rep 2026;9(6):e70293, CC BY 4.0, via PMC | 81fa057934eb2400bd97442d50c3047ddc38a9bdb919d12f232cff678a268179 |
| surgdx-thyroid-fna-smears | https://pmc-oa-opendata.s3.amazonaws.com/PMC13257289.1/cancers-18-01814-g002.jpg | Thyroid needle samples: follicular neoplasm, suspicious and malignant (Figure 2) | Slides: Cancers (Basel) 2026;18(11):1814, CC BY 4.0, via PMC | f9bc681d273cf572efd95107d0fb9f2f4d063c08cb860c324d0f4599ba547a1e |
| surgdx-breast-specimen-sutures | https://pmc-oa-opendata.s3.amazonaws.com/PMC8221645.1/cureus-0013-00000015806-i04.jpg | Breast excision specimen oriented with short and long sutures (Figure 4) | Photo: Cureus 2021;13(6):e15806, CC BY 3.0, via PMC (licence agreement, LEGAL-PENDING) | c75fafce6db7df9ab3fbcbd85e8d7946d4a3389d9ec554196e636f484356db82 |

1064 x 480, licence JSON "CC BY". Looked at it: panel letters and scale bars only, no names.

- `surgdx-thyroid-fna-smears`: licence JSON "CC BY". Looked at it: Panel letters only; no names. 783 x 604.
- `surgdx-breast-specimen-sutures`: licence JSON "CC BY". Looked at it: Printed labels short superior, long lateral; a small black mark at the top left edge, no text. The article is CC BY 3.0, so it goes in as `agreement`, LEGAL-PENDING. 750 x 609.

## Drawings wanted

- HER2 scoring strip: four sketches of cell membranes, 0, 1+, 2+, 3+, with partial and complete brown outlines; after `b-sdx-genes`. The open picture found (PMC13769192) was too blurred to teach.
- Core needle path: ultrasound probe, needle parallel to the chest wall, tip at the edge of the lump, dotted 2 cm throw, lung below; after `b-sdx-core`.
