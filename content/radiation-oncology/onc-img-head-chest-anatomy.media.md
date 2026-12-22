# Media plan: onc-img-head-chest-anatomy (topic 2 of 3, chapter 30 Oncologic Imaging and Oncologic Anatomy, Perez & Brady 8e)

One line per level-1 section. 1 picture placed. The chapter's coverage map is in onc-img-modalities-pet.media.md.

- `h-oi2-cns`: none. Foramina table carries it. Wanted later: CC BY MRI of meningioma with dural tail, and a sagittal lumbosacral MRI showing the end of the thecal sac.
- `h-oi2-hn`: none. Levels table carries it; the neck-levels note ('The neck in head and neck cancer...') holds the contouring pictures.
- `h-oi2-plexus`: b-oi2-bp-img, brachial plexus contours on planning CT with tumour contact patterns, CC BY, Cancers (Basel) 2026.
- `h-oi2-thorax`: none placed. Wanted later: a CC BY IASLC station map on axial CT (the one found, PMC11766424 Fig 1, is adapted from another source; licence unclear, not used).
- `h-oi2-breast`: none. BI-RADS and IMN tables carry it. Wanted later: CC BY mammogram with clustered pleomorphic calcifications.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| onc-img-brachial-plexus-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13664325.1/cancers-18-03189-g001.webp | Brachial plexus contours on planning CT with tangential, semicircular and circular tumour contact (Figure 1) | Scan: Cancers (Basel) 2026;18(19):3189, CC BY 4.0, via PMC | 2495b98482a873e35a4aafd1c996559cce463a6373db9781dd10f84046ab5891 |

Licence checked from PMC13664325.1.json: license_code "CC BY". 1600 x 545 px (WebP original). Looked at: six CT panels with yellow plexus and purple tumour contours; no faces, no vendor name (planning display overlays only).

## Drafting notes (builder, 22 Dec 2026)

- Source: Perez & Brady 8e chapter 30, read once in context (not saved); own words. Foramina, levels, IASLC, oesophageal landmarks, IMN and BI-RADS tables are our own layouts.
- Newer than the 8e text: neck levels updated from the six-level description to Grégoire 2014 (levels VII-X); IASLC map added (task focus: nodal stations); BI-RADS actions added; PET-NECK cross-referenced.
- Cross-references by exact title: neck levels, NPC staging, brain metastases (HA-WBRT), radionecrosis, MSCC, oesophagus staging, breast nodal RT, tolerance (head, neck and chest).

## Verify

1. NPC: about 20% present with cranial nerve palsy; V and VI most common (chapter).
2. Cavernous sinus: III, IV, V1, V2 in the lateral wall; VI free beside the ICA (standard anatomy; chapter says III highest, V2 lowest).
3. Conus L1-L2 adults, L2-L3 infants; thecal sac S2, range about S1-S3 on MRI.
4. Brain metastases 80/15/5 and grey-white junction (chapter); meningioma calcification or hyperostosis 20-25% (chapter: "about a fifth").
5. Grégoire 2014 levels and subdivisions (IVa/IVb, Va-c, VIa/VIb, VIIa/VIIb, VIII-X).
6. IASLC 2009 map: 2R/2L border at left lateral tracheal wall; 4R lower border azygos; 4L lower border upper rim of left main pulmonary artery; station 1 always N3.
7. Oesophageal distances: cricopharyngeus 15 cm, thoracic inlet 18-20 cm, carina 25 cm, lower thoracic from 30 cm, GOJ 40 cm.
8. Marom 2011 thymic CT predictors: 7 cm or more, lobulated, mediastinal fat infiltration.
9. LAD V15 10% or more (Atkins JAMA Oncol 2021; McKenzie IJROBP 2023 RTOG 0617).
10. Brachial plexus RTOG atlas foramina "C4-C5 to T1-T2" (Hall 2008) and head and neck maximum about 66 Gy (RTOG 0619/1016-era limit; check current NRG wording). SBRT limit left without a number.
11. IMN ranges restated from chapter table 30.5 (Livingston, Urban, Huang).
12. BI-RADS 3 2% or less; 4 over 2% to under 95%; 5 95% or more (ACR 5th edition).
13. Breast MRI screening criteria (ACS 2007): BRCA, lifetime risk 20-25% or more, chest RT age 10-30.
14. Mammography screening mortality reduction 20-35% and sensitivity about 75-85% (chapter gives about 75%).
15. ICMR consensus document on buccal mucosa cancer: confirm title and year.

## Reviewer check (independent reviewer, 22 Dec 2026)

Read Perez 8e ch 30 once from Drive (not saved). Coverage: added that about half of adult intracranial tumours are metastases, from lung, breast and melanoma in that order (b-oi2-brain-img). IMN table checked against the chapter's table: ranges correct, own layout. No copied sentences found.

- Item 9 (LAD): Atkins JAMA Oncol 2021 (701 patients, LAD V15 10% or more and MACE/all-cause death) kept. The "RTOG 0617 secondary analysis" claim (McKenzie 2023) could not be verified in this pass and was removed from b-oi2-thymus-heart and q-oi2-lad.
- Item 10 (brachial plexus): chapter describes Hall's method from the C5 to T1 roots; RTOG atlas foramina C4-C5 to T1-T2 are the same roots. Card c-oi2-bp-land and summary now say "C5 to T1 roots (foramina C4-C5 to T1-T2)" so both match. Maximum about 66 Gy is the limit used in RTOG 0615/1016 and lung RTOG 0617 and matches lungrt-stage3-crt ("plexus under about 66 Gy"); from knowledge, not re-searched.
- Item 15 (ICMR buccal mucosa): source line names the ICMR "Consensus document for management of buccal mucosa cancer" without a year; title from knowledge, year not confirmed (web search budget exhausted). Left as is.
- Items 1, 4, 6, 7, 8, 12, 13, 14 match the chapter (NPC one-fifth, V and VI; 80/15/5; meningioma 20-25%; oesophagus 15/18/25/40 cm; Marom features; BI-RADS bands; MRI for chest RT under 30).
- Picture: re-downloaded, sha256 match, CC BY. The article's contours were deep-learning autocontours edited by physicians, in a palliative cohort, and the contact patterns were descriptors, not plexus-limit categories. Caption rewritten: no longer says the contours follow the RTOG method or that the pattern decides the limit; now "representative cases".
