# Media plan: myel-solitary-plasmacytoma (topic 2 of 3, chapter 88 Plasma Cell Neoplasms, Perez & Brady 8e)

Coverage map: see myel-spectrum-staging-systemic.media.md (one map for the chapter). This topic teaches Clinical Presentation (solitary plasmacytoma part), Prognostic Factors (solitary plasmacytoma), Management of Solitary Plasmacytoma (radiotherapy, surgery, adjuvant systemic therapy for SBP and SEP) and Radiation Therapy Techniques (delineation, techniques, dose for SP, response and follow-up). The book's two long series tables (SBP and SEP outcomes) are not reproduced; their message is taught as ranges and the two landmark series (Rare Cancer Network 2006, Elsayad 2020). The four named ongoing trials are summarised in one sentence.

## Media per section
- `h-sp-define`: 1 picture, b-sp-histo (micrograph of extramedullary plasmacytoma, plasma cells with perinuclear clearing).
- `h-sp-prognosis`: none; tables. Wanted later: a CC BY Kaplan-Meier of progression for bone vs extramedullary.
- `h-sp-treat`: none; dose table and algorithm.
- `h-sp-volumes`: 1 picture, b-sp-plan (isodose plan for nasopharyngeal EMP). Wanted later: a CC BY contour figure of a vertebral SBP with GTV/CTV/PTV.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| emp-nasopharynx-plasma-cells-he | https://pmc-oa-opendata.s3.amazonaws.com/PMC10241747.1/cureus-0015-00000038512-i06.jpg | Extramedullary plasmacytoma: atypical plasma cells at high power (Figure 6) | Micrograph: Cureus 2023;15(5):e38512, CC BY 4.0, via PMC | 8aa1023d7be7bc763f83dfe0c6555947bd16ae6cf816a7fd6df1d30392bc5545 |
| emp-nasopharynx-isodose-plan | https://pmc-oa-opendata.s3.amazonaws.com/PMC10241747.1/cureus-0015-00000038512-i07.jpg | Extramedullary plasmacytoma of the nasopharynx: radiation dose distribution (Figure 7) | Scan: Cureus 2023;15(5):e38512, CC BY 4.0, via PMC | 4392af5e96ac799eeda926884d3bf3e5f4cf2560ebab3f5843ffc2a99d357827 |

Both 750 px on the long side; licence_code "CC BY" in the PMC S3 JSON; looked at before choosing (no faces, no brand names).

## Verify
1. IMWG 2014 SP categories and 3-year progression: SP about 10% (bone), SP with minimal marrow involvement about 60% (bone) and 20% (soft tissue).
2. Rare Cancer Network (Ozsahin IJROBP 2006, 258 patients): 10-year progression 72% SBP vs 36% EMP (chapter text and figure; 8e).
3. Elsayad K et al., Cancers 2020 (PMC7139814): 5-year MFS 69% SBP, OS 95%; EMP MFS about 76% (8e cites 76 to 88% across two series). Check the author list and numbers.
4. Dingli D et al., Blood 2006: 5-year progression 13%, 26%, 62% by 0, 1, 2 risk factors (FLC ratio, M-protein >= 5 g/L at 1 to 2 years).
5. Tsang RW et al., IJROBP 2001: local control worse for tumours >= 5 cm at about 35 to 40 Gy.
6. ILROG 2018 (Tsang, Campbell, Goda et al., IJROBP 2018;101:794-808): SBP < 5 cm 35 to 40 Gy; SBP >= 5 cm and SEP 40 to 50 Gy; CTV 0.5 to 3 cm; no elective nodes except bulky; response imaging 3 to 6 months. Vertebral CTV wording ("commonly the whole involved vertebra") is our reading, check against ILROG text.
7. NCCN solitary plasmacytoma dose (40 to 50 Gy) and Caers 2018 European panel dose: check current wording.
8. Aviles 1996 (Eur J Haematol): 53 patients; 12% vs 54% progression; median follow-up about 8.9 years (8e).
9. Head and neck share of EMP (about 80%) and the 2:1 male ratio.
10. Goda JS (TMC) as an ILROG 2018 author: confirm.

## Reviewer check (22 Dec 2026, independent reviewer)
- Verify 2: 72% (SBP) vs 36% (EMP) at 10 years matches the 8e series table and figure (Ozsahin 2006; 206 SBP, 52 EMP). The 8e prognosis paragraph prints 76% for bone; 72% kept. Ozsahin's own abstract gives 5-year MM probability 45% and no dose-response above 30 Gy.
- Verify 3: Elsayad, Cancers 2020;12(3):676 confirmed as the 8e's ref (54 SBP from 2000-2019: 5-year MFS 69%, OS 95%).
- Verify 4 fixed: Dingli, Blood 2006 (PMC1895544; 116 SBP): risk factors are abnormal FLC ratio at diagnosis and M-protein >= 5 g/L persisting 1-2 years after DIAGNOSIS (not after RT); 13/26/62% at 5 years for 0/1/2 factors. b-sp-dingli, c-sp-dingli and q-sp-progression option C corrected.
- Verify 6 fixed: ILROG 2018 text: whole bone (e.g. the entire vertebral body) is acceptable in the CTV when bone involvement is uncertain and added morbidity is minimal; landmark fields with 1-2 normal vertebrae above and below are obsolete. b-sp-isrt reworded to match.
- Verify 7 fixed: NCCN 40-50 Gy in 1.8-2 Gy fractions for osseous and extraosseous SP (ILROG notes older NCCN set a 40 Gy minimum regardless of size; a 2025 review reports NCCN v2.2025 allowing 35-40 Gy for < 5 cm: not checked against NCCN directly). b-sp-nccn reworded; "upper end for large or EMP" attribution to NCCN removed.
- Verify 8 fixed: Avilés 1996 is Hematol Oncol 1996;14(3):111-7 (not Eur J Haematol); q-sp-aviles reference corrected.
- Verify 10 confirmed: Goda JS is third author of ILROG 2018.
- Coverage checked against the chapter: complete.
