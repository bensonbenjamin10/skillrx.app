# Media plan: bonesarc-chordoma-chondro-gct (topic 2 of 2, chapter 95 Osteosarcoma and Other Primary Tumors of Bone, Perez & Brady 8e)

## Coverage map

The full chapter coverage map for both topics is in bonesarc-osteosarcoma-rt.media.md. This topic teaches the chondrosarcoma and chordoma sub-headings, the pelvic and spinal part of Treatment-Associated Toxicities, and (beyond the chapter, at the caller's request) giant cell tumour of bone, primary bone lymphoma and the plasmacytoma cross-reference. Cross-references by exact title: skullbase-chordoma, skullbase-chondrosarcoma-limits, myel-solitary-plasmacytoma, nhlrt-dlbcl-consolidation, mscc-spine-sbrt-noms, bonesarc-osteosarcoma-rt.

## Media per section

- `h-bsc-cs`: none placed. Wanted later: CC BY MRI of a pelvic chondrosarcoma (the knee review PMC13309404 Fig 11 shows a central grade 2 tumour but at the knee).
- `h-bsc-ch`: none placed. Wanted later: a CC BY proton or carbon plan for sacral chordoma with GTV and two CTV levels.
- `h-bsc-gct`: b-bsc-gct-image, giant cell tumour of the proximal tibia (radiograph, MRI, histology).
- `h-bsc-lone`: none; the differential table carries it.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| gct-proximal-tibia-xray-mri-path | https://pmc-oa-opendata.s3.amazonaws.com/PMC13309404.1/256_2025_5105_Fig1_HTML.jpg | Giant cell tumour of the proximal tibia on radiograph, MRI and histology (Figure 1) | Scan: Skeletal Radiol 2026;55(8):1955-82, CC BY 4.0, via PMC | 71908bc50923677bdb97375ceec918b5f9189b240e8b76fc78a5b33f0c9dd16a |

## Verify

1. Malignant transformation: Ollier and Maffucci (8e says up to 30%; reviews give 25% to 50%; note says "at least a third in most series"); solitary osteochondroma under 1% and HME higher (8e text gives 5% for both together; **note uses newer reviews and says so**).
2. Chondrosarcoma lung metastasis under 10% low grade, 30% to 70% higher grade (chapter, Evans 1977).
3. Goda 2011: 60 patients, LC 100/94/42% R0/R1/R2, 10-year OS 86%.
4. Chondrosarcoma doses: 60 to 70 Gy after R1, 70 Gy (RBE) or more for gross disease (NCCN; check current version).
5. Chordoma distribution half sacral, a third skull base; median age 60; chondroid 5-15%; dedifferentiated under 5% (chapter).
6. Sacral root rule (both S3 kept: most continent; both S2 kept but S3 lost: about half; both S2 lost: nearly all incontinent) from Todd 2002 and surgical reviews; proportions from memory.
7. SEER 345 sacral chordomas, 5-year OS 78% to 80% (Yu 2016, chapter).
8. Houdek 2019 (Mayo): low-dose RT, more wound complications, no control benefit.
9. **Table 95.2 in the 8e text mislabels histologies**: Aibe 2018 and Imai 2016 are sacral chordoma (printed as chondrosarcoma); Bhatt 2017 is extracranial chondrosarcoma (printed as osteosarcoma); DeLaney 2020 abstract is spine and sacral chordoma. The note's table b-bsc-ch-series uses the papers' histology. Numbers (LC/OS) taken from the chapter table; DeLaney 2020 median dose and OS approximate.
10. SACRO trial (ISG and partners, surgery vs definitive particle RT for sacral chordoma): status not checked.
11. MGH preoperative 50.4 Gy (RBE) then postoperative boost approach (DeLaney phase II); typical 77 to 78 Gy (RBE) to gross disease; spacer use before particle RT.
12. GCT: H3-3A G34W about 90%; lung implants 2% to 5%; curettage recurrence 15% to 25%; denosumab 120 mg q4w with days 8 and 15 loading; preoperative denosumab and higher recurrence after curettage (retrospective).
13. GCT RT: 45 to 56 Gy, LC 75% to 85% (Bhatia, Rare Cancer Network, IJROBP 2011, 58 patients); transformation about 10% orthovoltage era, a few per cent or less megavoltage.
14. GCT more frequent in India and East Asia; biosimilar denosumab available in India (source to confirm).
15. Primary bone lymphoma: IELSG-14 (Bruno Ventre, Ann Oncol 2014) and RT benefit for PFS; ILROG extranodal (Yahalom, Blood 2021) about 30 Gy after CR, 36 to 40 Gy for residual disease (check exact wording).
16. Solitary plasmacytoma doses and progression aligned with myel-solitary-plasmacytoma (ILROG 2018).

## Drafting notes (builder, 22 Dec 2026)

Licensed Perez 8e chapter 95 read once from Drive and its copy deleted. Own words, own tables and algorithm; Table 95.2 and Figure 95.3 not reproduced.

## Reviewer check (independent reviewer, 22 Dec 2026)

- Verify 6 sacral roots: the pattern (bilateral S3 kept: most continent; bilateral S2 kept, S3s lost: about half; both S2 lost: nearly all lose voluntary control) matches Todd, Clin Orthop 2002 (as cited in Li/CORR 2016, PMC5289164, whose own table shows the same S3 > S2 gradient). Exact Todd percentages not re-read (fetch budget ran out), so the note keeps proportions in words and now names the source.
- Verify 10 SACRO: **updated.** ASTRO 2025 abstract: 170 enrolled 2017-2024, 128 evaluable (67 RT, mostly carbon; 61 surgery), nobody chose randomisation; 3-year DFS 71% RT vs 69% surgery, no significant difference; arms unbalanced (S1-S3 tumours 87% vs 34%); OS, LC and QoL to follow. b-bsc-ch-role rewritten.
- Verify 13 GCT RT: the Bhatia Rare Cancer Network paper is **Rare Tumors 2011;3(4):e48**, not IJROBP (corrected in block and reference). 58 patients; 45 to 56 Gy range and about 85% 5-year control kept; transformation figures kept as general statements (orthovoltage era about one in ten, megavoltage a few per cent or less).
- Verify 15 bone lymphoma: the ILROG extranodal guideline is **Yahalom, IJROBP 2015;92:11-31**, not Blood 2021 (that Blood paper is the COVID-19 guidance). Doses aligned with nhlrt-dlbcl-consolidation: 30 to 36 Gy after complete metabolic response; about 40 Gy (36 to 50 Gy) for residual PET-positive disease.
- Consistency with skullbase-chordoma: chordoma dose floor now stated as the Chordoma Global Consensus at least 74 Gy (RBE) in conventional fractions; carbon 70.4 Gy (RBE)/16 marked as a Japanese (RBE model) schedule not comparable with the European 66 to 67.6 Gy (RBE) range; chondroid outcome advantage softened (skullbase-chordoma: no proven difference); dedifferentiated "rare, well under 5%".
- Originality: chordoma notochord-rest sentence and chondrosarcoma curettage sentence were close to the chapter; rewritten. Table 95.2 not reproduced (own table, corrected histology).
- Pictures: S3 file re-downloaded, sha256 matches, CC BY, content matches caption; "adult" removed from alt text.
