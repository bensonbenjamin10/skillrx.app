# Media plan: systemic sclerosis, classification, subsets, antibodies and Raynaud's (ch. 360, topic 1 of 2)

Harrison's 21e, chapter 360; `source.pages` 2771 to 2786 (whole chapter). No block-level pages, figure numbers or
quotations. 1 picture placed, no video, no lesson (the chapter's lesson is scleroderma renal crisis in
`ssc-organs-treatment`).

- `h-sscd-what`: none. Pathogenesis and the organ list are words; a cartoon of fibrosis would be decorative.
- `h-sscd-classify`: one picture. `b-sscd-hands-image`, after `b-sscd-criteria-use`: both hands with tight, shiny
  finger skin and fixed finger flexion (kind photo). Teaches what sclerodactyly and its contractures look like. No
  face, no brand. The source image is soft (upscaled); replace with a sharper sclerodactyly photo if one is found.
- `h-sscd-antibodies`: none. The antibody map is a table.
- `h-sscd-raynaud`: none placed. Wanted: a nailfold capillaroscopy image of the scleroderma pattern (giant loops,
  haemorrhages, dropout) beside a normal one, after `b-sscd-capillaroscopy`. The one CC BY candidate found
  (PMC13490826, Fig 1, active scleroderma pattern) is 600 px on its long side, under the 640 px floor. A Raynaud's
  attack photo (white demarcated fingers) was not found with an open licence in the time cap.
- `h-sscd-related`: none. Morphoea and eosinophilic fasciitis photos would help; none found in the time cap.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| ssc-sclerodactyly-finger-curling | https://pmc-oa-opendata.s3.amazonaws.com/PMC13744362.1/cureus-0018-00000117638-i01.webp | Skin thickening and finger curling of the hand in systemic sclerosis (Figure 1) | Photo: Cureus 2026;18(10):e117638, CC BY 4.0, via PMC | ffb1a980433fad74eca34fc92e708170d4f7d80668c1a844e129c338048d2944 |

1600 × 1241 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Source caption: "Presentation of
skin thickening and finger curling noticeable on the patient's hand." Not used by another note (sha256 grep, 15 Dec 2026).

## Drafting notes (builder, 15 Dec 2026)

- Scope: what SSc is, ACR/EULAR 2013 criteria, subsets, antibodies, Raynaud's and digital ulcers, MCTD and the
  look-alikes. ILD, PAH, renal crisis, gut, heart, skin treatment and the EULAR 2023 table are in
  `ssc-organs-treatment`. PAH work-up defers to `ph-diagnosis` / `ph-treatment`; CTD-ILD patterns to `ild-approach`.
- Kept consistent with `ph-diagnosis` ("about one in ten" SSc patients get PAH; yearly echo, DLCO, NT-proBNP or DETECT)
  and with `ild-approach` (SSc gives NSIP; anti-centromere marks PAH more than ILD; high-dose steroids provoke SRC).
- Tuning: 5 sections, 41 blocks, 9 questions (1, 2, 2, 2, 2), 18 cards (3, 5, 3, 4, 3), 1 picture.

## Verify

1. ACR/EULAR 2013 item weights (9, 2/4, 2/3, 2, 2, 2, 3, 3; threshold 9) and the two exclusions.
2. Female to male ratio "about 4:1", onset 30 to 50.
3. "Raynaud's in more than 95%"; ANA "more than 95%"; gut "about 90%".
4. Antibody table: anti-U3-RNP associations (PAH, heart, muscle; men, African ancestry); anti-Th/To (limited, ILD,
   PAH); anti-RNA polymerase III with GAVE.
5. Anti-RNA polymerase III and cancer "within a few years of onset, often breast".
6. EULAR 2023 Raynaud's wording: CCB and PDE5 inhibitors both first line; IV iloprost for severe; bosentan to reduce
   new digital ulcers; fluoxetine and losartan as alternatives (from 2017 version; check they remain).
7. Critical digital ischaemia: "consider short-term anticoagulation" (expert practice, not a EULAR recommendation).
8. India block: the IPSSR name and its findings (more diffuse disease and anti-Scl-70, less anti-centromere, ILD
   leading); "Indian Rheumatology Association: ANA testing guidance" source line: confirm such guidance exists or
   replace with a confirmed Indian source.
9. MCTD: trigeminal neuropathy as a clue; PAH as leading cause of death.
10. Scleromyxoedema: monoclonal IgG lambda, IVIG first line.

## Review (reviewer agent, 15 Dec 2026)

- 1 confirmed: ACR/EULAR 2013 weights, threshold 9 and both exclusions (van den Hoogen, Arthritis Rheum/Ann Rheum Dis 2013).
- 2, 3, 4, 5, 9, 10 consistent with standard references; kept.
- 6 corrected: EULAR 2023 update (Del Galdo, Ann Rheum Dis 2025;84:29-40) names dihydropyridine CCB (usually nifedipine) as first line; PDE5i "should also be considered"; IV iloprost after oral therapy fails; bosentan to reduce new DU. Fluoxetine deprioritised with no recommendation; losartan not mentioned. List, summary and card reworded.
- 7 kept as expert practice ("consider").
- 8 corrected: "IPSSR" and "IRA ANA guidance" could not be confirmed; replaced with Janardana R et al., Clin Rheumatol 2019 (CMC Vellore, 327 patients: mostly diffuse, anti-Scl-70 75%, anti-centromere about 4%, ILD 88%).
