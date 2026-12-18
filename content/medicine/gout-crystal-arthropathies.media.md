# Media plan: gout-crystal-arthropathies (topic 1 of 1, Harrison's 21e ch. 372: gout and other crystal-associated arthropathies)

One line per level-1 section: what media it has, or none and why. 3 pictures placed. The chapter's one active lesson
is here (`b-gout-lesson`, closing `h-gout-ult`): indication, starting dose in CKD, what goes with the first
prescription, titrating to target with a tophus, and the HLA question. Why: treat-to-target is a sequence of calls.

- `h-gout-urate`: none. Urate handling is prose; a pathway diagram would add little.
- `h-gout-diagnosis`: two pictures. `b-gout-tophi-image` (photo, after `b-gout-urate-trap`): tophi of hands, a
  discharging elbow tophus and knees; teaches what a tophus looks like and that its chalk is sampleable.
  `b-gout-xray-image` (scan, after `b-gout-imaging`): erosions and an elbow tophus on X-ray. A polarised MSU crystal
  picture is wanted; the Europe PMC search failed (server error) within the cap. Candidate for later.
- `h-gout-flare`: none. Drug choice is a table.
- `h-gout-ult`: the active lesson and the indications table. No picture teaches urate targets.
- `h-gout-cppd`: one picture. `b-gout-cppd-image` (scan, after `b-gout-cppd`): meniscal chondrocalcinosis of the
  knee with magnified insets; teaches the radiographic sign of CPPD.

Cross-references: uric acid stones in `stones-nephrolithiasis`; pyrazinamide in the tuberculosis notes; RA mimicry in
`ra-diagnosis`.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| gout-tophi-hands-elbow-knees | https://pmc-oa-opendata.s3.amazonaws.com/PMC12902796.1/cureus-0018-00000101502-i02.jpg | Tophi of the hands, elbow and knees in chronic tophaceous gout (Figure 2) | Photographs: Cureus 2026;18(1):e101502, CC BY 4.0, via PMC | e4a3e9cf164dd339e2e224ada860590161ccf78fd32a1b927e2617f4bcbcc4b8 |
| gout-tophaceous-xray-hands-elbow-knees | https://pmc-oa-opendata.s3.amazonaws.com/PMC12902796.1/cureus-0018-00000101502-i03.jpg | Radiographs of hands, elbow and knees in chronic tophaceous gout (Figure 3) | Radiographs: Cureus 2026;18(1):e101502, CC BY 4.0, via PMC | 045317d47aeac78a3d5eedec09599bfda6c772ac89ee80fcf636a69bcd9af2ca |
| cppd-knee-chondrocalcinosis-menisci | https://pmc-oa-opendata.s3.amazonaws.com/PMC13786977.1/13256_2026_6535_Fig2_HTML.webp | Knee radiographs: chondrocalcinosis of the medial and lateral menisci (Figure 2) | Radiographs: J Med Case Rep 2026;20:772, CC BY 4.0, via PMC | a1817ecd769ca920df2fcc6527c5f51657c086b954e9f4c76e0127c676a98dd1 |

Sizes 750 × 1770, 750 × 1423 and 1599 × 788 px. Licences checked in the PMC open-data JSON: `license_code` "CC BY"
for both articles. No faces or brand names (the photo shows hands, an elbow and knees; small black boxes in the
source cover marks on the knees). Source captions: Fig. 2 "(A) Multiple tophi deforming the metacarpophalangeal and
interphalangeal joints of both hands. (B) Right elbow with spontaneous drainage of thick, white, paste-like tophaceous
material. (C) Swollen knees with tophaceous exudate at the left knee (arrow)." Fig. 3 "(A) Hand radiograph showing
multiple erosions and prominent osteophytes. (B) Right elbow radiograph demonstrating punched-out periarticular
erosions with overhanging edges and increased periarticular soft-tissue density compatible with tophi (arrow). (C)
Bilateral knee radiographs showing severe knee osteoarthritis with large hook-like osteophytes and erosions of the
fibular head." PMC13786977 Fig. 2 "AP and oblique radiographs of the right knee demonstrating chondrocalcinosis of
the medial and lateral menisci". None of the three files is used by another note (sha256 grep, 15 Dec).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 372; `source.pages` 2862 to 2867 (whole chapter). No block-level pages, figures or
  quotations. One topic: the chapter is 6 pages; gout and CPPD kept together.
- Tuning: 5 sections, 42 blocks, 9 questions (1, 2, 1, 3, 2), 18 cards (4, 4, 2, 5, 3), 3 pictures, 1 lesson.

## Verify

1. Urate saturation 6.8 mg/dL; under-excretion about 90%; two-thirds renal excretion.
2. ACR/EULAR 2015 gout classification: MSU crystals sufficient; threshold 8 points.
3. ACR 2020 (FitzGerald, Arthritis Care Res 2020): ULT strong for tophi, radiographic damage, 2 or more flares a
   year; conditional for more than 1 but fewer than 2; conditional against after a first flare unless CKD 3 or
   worse, urate above 9 mg/dL or urolithiasis; conditional against for asymptomatic hyperuricaemia; allopurinol
   first line including CKD 3+ (strong); start 100 mg or less (lower in CKD), febuxostat 40 mg or less; target below
   6 (strong); prophylaxis 3 to 6 months (strong); HLA-B*58:01 for Southeast Asian and African American (conditional);
   switch from febuxostat with CVD history (conditional); losartan preferred, switch HCTZ, keep low-dose aspirin;
   against vitamin C and against switching to fenofibrate; low-dose colchicine over high-dose; IL-1 blockers
   conditional; continue ULT during flares; pegloticase after failure, G6PD testing.
4. EULAR 2016 (Richette, ARD 2017): target below 6, below 5 for severe disease; ULT from first diagnosis if under 40,
   urate above 8 mg/dL (480 micromol/L) or comorbidities; colchicine 1 mg then 0.5 mg an hour later; prednisolone
   30 to 35 mg for 3 to 5 days; prophylaxis colchicine 0.5 to 1 mg for the first 6 months.
5. Allopurinol maximum doses (800 mg US label; 900 mg EULAR); hypersensitivity mortality about 25%; risk factors.
6. CARES (White, NEJM 2018): CV death HR about 1.34, all-cause about 1.22; FDA boxed warning 2019. FAST (Mackenzie,
   Lancet 2020): non-inferior, no excess deaths.
7. Diet lowers urate by about 1 mg/dL; SGLT2 inhibitors lower urate and flares.
8. Colchicine interactions (clarithromycin, azole, ritonavir, ciclosporin, verapamil, diltiazem).
9. ACR/EULAR 2023 CPPD classification (Abhishek, ARD/Arthritis Rheumatol 2023): entry, exclusion, sufficient criteria
   (crowned dens syndrome or synovial fluid CPP crystals), threshold above 56 points.
10. EULAR 2011 CPPD recommendations (Zhang, ARD 2011): acute and prophylactic colchicine; screen for metabolic
    disease in early onset (under 60).
11. India: NTEP advice on pyrazinamide arthralgia (continue, treat symptoms); availability of HLA-B*58:01 testing in
    Indian laboratories; the statement that asymptomatic hyperuricaemia is often treated with febuxostat in Indian
    practice is a general observation, not a cited study (consider softening).

### Reviewer (15 Dec 2026)
Confirmed: ACR 2020 items in 3, EULAR 2016 items in 4, ACR/EULAR 2015, CARES/FAST, HLA-B*58:01 (ACR 2020; CPIC:
avoid allopurinol in carriers), ACR/EULAR 2023 CPPD (sufficient criteria, threshold above 56), EULAR 2011 CPPD.
No EULAR 2025 gout management update found; EULAR 2016 kept. Fixed: EULAR 2016 does not address asymptomatic
hyperuricaemia (table cell and India block now attribute "against" to ACR 2020 only); colchicine timing now "within
12 hours (EULAR)"; CPPD entry/exclusion wording made general. Indian febuxostat-overuse claim softened. Uncertain:
exact NTEP module title/year for pyrazinamide arthralgia.
