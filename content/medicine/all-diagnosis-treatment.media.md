# Media plan: acute lymphoblastic leukaemia, diagnosis, risk and treatment (topic 1 of 1, chapter 106)

One line per level-1 section: its media, or none and why (`docs/agents/content-media.md` §1). 2 pictures placed, no
video, no active lesson: the chapter is one topic and its decisions (risk group, MRD, TKI, immunotherapy) are single
choices that the in-note questions already test; a stepped case would repeat them without teaching more.

- `h-all-present`: one picture, `b-all-cxr-image` after `b-all-features`: frontal and lateral chest X-rays with a
  widened mediastinum in T-ALL (scan). Teaches the mediastinal mass and the airway question before sedation.
- `h-all-dx`: one picture, `b-all-smear-image` after `b-all-flow`: marrow packed with lymphoblasts (micrograph).
  Teaches the look of a lymphoblast beside the AML note's myeloblast with an Auer rod.
- `h-all-treat`: none. Phases and toxicities are text and a list.
- `h-all-ph`: none. Drug choice is text.
- `h-all-immuno`: none. A CAR-T schematic was considered (own Decode-style redraw, ADR-0010) but the table carries
  the mechanism; left for a later media pass.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| tall-mediastinal-widening-cxr | https://pmc-oa-opendata.s3.amazonaws.com/PMC13539339.1/cureus-0018-00000113920-i01.webp | Chest X-ray with mediastinal widening in T-cell ALL (Figure 1) | Radiograph: Cureus 2026;18(8):e113920, CC BY 4.0, via PMC | aa47fb28d8c46aa5c7c422703e334d721a9ea083c04bc396a5450f07ac9ee755 |
| all-marrow-lymphoblasts | https://pmc-oa-opendata.s3.amazonaws.com/PMC13437295.1/fonc-16-1910421-g004.jpg | Bone marrow aspirate packed with lymphoblasts in ALL (Figure 4) | Aspirate: Front Oncol 2026;16:1910421, CC BY 4.0, via PMC | 966c6c7989357ae9aa42ac5b6e76097a9574ce5c38359f892e83adbc42fdfaa6 |

1600 x 937 px and 716 x 475 px. Licences read from the S3 JSON: both `license_code` "CC BY". The X-ray carries only
the technician marker "L TC"; no name or face. The marrow picture's arrow is not explained in the source caption; the
alt text describes it neutrally.

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 106 (pages 828 to 833, whole chapter as `source.pages`). No block-level pages or
  quotations; no book PDF.
- One topic only: the chapter is 6 pages. Tumour lysis is taught in `aml-apl-emergencies` (chapter 104); no
  oncology-emergencies note exists (grep, 15 Dec 2026). The AML/ALL comparison table sits in
  `aml-diagnosis-treatment`; facts here agree with it (TdT, MPO, markers).
- Tuning: 35 blocks, 8 questions (at most 2 per section), 20 cards, 2 pictures.

## Verify

1. Childhood cure "about 90% in high-income settings"; adults over 40 "fewer than half".
2. Ph-positive frequency: under 5% of children, about 25% of adults, about 50% over 60.
3. Ph-like "about a fifth" of AYA; hyperdiploidy and ETV6::RUNX1 each "about a quarter" of children.
4. NCI risk (1 to 9 years, WBC below 50,000).
5. MRD cut-off 10^-4 and flow sensitivity; NGS to 10^-6.
6. PhALLCON (ponatinib vs imatinib, MRD-negative CR; FDA 2024) and D-ALBA description.
7. E1910 (blinatumomab in consolidation for MRD-negative adults; NEJM 2024; FDA June 2024).
8. CAR-T labels: tisagenlecleucel up to age 25; brexucabtagene autoleucel (adults, ZUMA-3); obecabtagene
   autoleucel (FDA Nov 2024).
9. NexCAR19: CDSCO approval October 2023, indications (r/r B-cell lymphoma and B-ALL), developers (IIT Bombay,
   Tata Memorial, ImmunoACT); "a fraction of the price".
10. ICiCLe-ALL-14: the protocol paper citation (Das N et al, BMJ Open 2022) and the description of its risk
    stratification and de-intensification; outcome claims kept general on purpose.
11. NUDT15 frequency in South Asians compared with TPMT (CPIC 2018).
12. Blinatumomab after-relapse trial names (TOWER; BLAST for MRD) and inotuzumab (INO-VATE) SOS risk.

### Reviewer checks (15 Dec 2026)

Items 1-8, 11-12 confirmed against NCCN ALL 2025, PhALLCON (Jabbour, JAMA 2024), E1910 (Litzow, NEJM 2024; FDA June
2024), FDA labels (tisagenlecleucel to age 25, brexucabtagene ZUMA-3, obecabtagene Nov 2024), CPIC 2018. 9. NexCAR19
CDSCO approval 2023 (IIT Bombay, Tata Memorial, ImmunoACT) confirmed. 10. **Fixed** citation: the ICiCLe-ALL-14
protocol paper is Das N et al, Trials 2022;23:102 (PMC8805436), not BMJ Open. Both pictures looked at: real
radiograph and real photomicrograph.
