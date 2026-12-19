# Media plan: hodgkin-lymphoma (topic 1 of 1, Harrison's 21e ch. 109)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). No picture
placed, no video. No active lesson: the chapter is three pages, and staging practice is already a lesson in ch. 108.

- `h-hod-biology`: reviewer placed `b-hod-rs-image` (PMC8430611 Fig 1, CC BY, 757 × 384, six panels: H&E, PAX5, EBER, CD30, CD15) after the IHC table. Builder note: A classic Reed-Sternberg cell (owl's eyes) on H&E is the picture this note most needs;
  one CC BY candidate (PMC13789626 Fig 1, Hodgkin and RS cells in a gastric biopsy) was rejected because its long side is 600 px, under the 640 px floor; Europe PMC returned errors for much of the session. First candidate
  for a later search.
- `h-hod-stage`: none. A chest X-ray with a bulky mediastinal mass would teach bulk; not found in time.
- `h-hod-tx`: none. Regimens are a table.
- `h-hod-late`: none. Late effects are a table.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| hodgkin-mixed-cellularity-ihc | https://pmc-oa-opendata.s3.amazonaws.com/PMC8430611.1/cancers-13-04366-g001.jpg | Classical Hodgkin lymphoma, mixed cellularity: H&E, PAX5, EBER, CD30 and CD15 (Figure 1) | Histology: Cancers (Basel) 2021;13(17):4366, CC BY 4.0, via PMC | 189da33e93c0186c0ddd59afd89c8d4d48dd3ffa0dffa942c6c0b6c88ad66c73 |

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 109; `source.pages` 852 to 854.
- Tuning: 4 sections, 30 blocks, 6 questions (1, 1, 2, 2), 16 cards. Warm-up: `q-hod-ihc`, `q-hod-stage`.

## Verify

1. HRS cells "about 1% of the mass"; cure "over 80%"; age peaks.
2. NLPHL "about 5%"; ICC 2022 name "nodular lymphocyte-predominant B-cell lymphoma".
3. GHSG risk factors (large mediastinal mass, extranodal disease, ESR 50/30, 3 or more areas); IPS factors.
4. Bulk definition (one-third of thoracic diameter or 10 cm) as used in Lugano for HL.
5. Early favourable "2 ABVD + 20 Gy cures over 90%" (HD10); early unfavourable 4 ABVD + 30 Gy.
6. RATHL; ECHELON-1 OS benefit at 6 years; SWOG S1826 PFS vs BV-AVD, ages 12 and up; HD21 BrECADD.
7. Relapse rates (10 to 15% early, 20 to 30% advanced); AETHERA; KEYNOTE-204.
8. Breast screening start "8 years after RT or age 25, whichever is later"; hypothyroidism "about half" after neck RT.
9. India blocks: mixed cellularity and EBV more common; low-dose nivolumab studies (Indian data are mainly in head and
   neck cancer; reviewer to confirm or remove the HL mention); PM-JAY coverage of ABVD.

## Review (15 Dec 2026, reviewer agent)

Confirmed: GHSG risk factors (large mediastinal mass, extranodal, ESR ≥50 / ≥30 with B, ≥3 areas); IPS (Hasenclever); Lugano bulk for HL; HD10 (2 ABVD + 20 Gy) and HD11 (4 ABVD + 30 Gy); RATHL; ECHELON-1 6-year OS benefit (NEJM 2022); SWOG S1826 (Herrera, NEJM 2024; ages ≥12, stage III–IV, PFS better than BV-AVD; longer follow-up JCO 2025 confirms PFS, OS not yet different); HD21 BrECADD; AETHERA; KEYNOTE-204; COG breast screening (age 25 or 8 years after RT, whichever later); ICC name for NLPHL.
Fixed: India blocks now name Bhurani et al., Front Oncol 2022 (OncoCollect registry, 939 patients: mixed cellularity 61%, stage III–IV 53%, 5-year OS 84%) and Pathak et al., J Immunother 2022 (AIIMS, modified-dose nivolumab in relapsed HL, ORR 90%). Low-dose nivolumab sentence now says relapsed disease, not first line. Doubtful NTEP guideline title replaced with INDEX-TB (ICMR 2016).
Picture: placed one (above); Europe PMC still down, found by web search, licence read from the S3 .json (CC BY). Not imported.
Still uncertain: none material.
