# Media plan: surgdx-biopsy-pathology-molecular

- `h-sdx-sample`: none. Method choice is a table and an algorithm.
- `h-sdx-specimen`: none. Fluids and labelling are a table and a list.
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

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| surgdx-mmr-ihc-msh2-loss | https://pmc-oa-opendata.s3.amazonaws.com/PMC13727505.1/IJU5-9-e70293-g002.webp | Mismatch repair immunohistochemistry showing loss of MSH2 and MSH6 in Lynch syndrome (Figure 2) | Slide: IJU Case Rep 2026;9(6):e70293, CC BY 4.0, via PMC | 81fa057934eb2400bd97442d50c3047ddc38a9bdb919d12f232cff678a268179 |

1064 x 480, licence JSON "CC BY". Looked at it: panel letters and scale bars only, no names.
