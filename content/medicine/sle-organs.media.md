# Media plan: lupus in the organs, kidney, brain, blood, heart and lungs (topic 2 of 3)

Harrison's 21e, chapter 356; `source.pages` 2736 to 2748. No block-level pages or figure numbers. 2 pictures placed,
no video, 1 active lesson (the chapter's only one). Lupus nephritis is cross-referred with `gn-rpgn` (chapter 314,
section `h-gnr-lupus`): same KDIGO 2024 biopsy threshold (0.5 g a day), same induction options, same obinutuzumab
line (US approval October 2025), same India screening advice. This note is the fuller account; keep the two in step.

- `h-slo-kidney`: one picture. After `b-slo-ln-class`: "full house" immunofluorescence (IgG, IgA, IgM, C3, C4, C1q)
  in lupus nephritis (kind: micrograph). Teaches what "full house" looks like, which words describe poorly.
- `h-slo-brain`: none. NPSLE is taught by mechanism; an MRI would show a non-specific infarct or white-matter change.
- `h-slo-blood`: one picture. After `b-slo-heart`: 3D transoesophageal echo of Libman-Sacks vegetations on the
  posterior mitral leaflet, leaflets labelled (kind: scan). Teaches the small warty vegetations.
- `h-slo-sick`: the active lesson `b-slo-lesson` (sort findings, pick the first step, reveal Pneumocystis). Doing the
  weighing teaches more than the table.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| lupus-nephritis-full-house-if | https://pmc-oa-opendata.s3.amazonaws.com/PMC12126384.1/13730_2025_973_Fig3_HTML.jpg | Full-house immunofluorescence in lupus nephritis (Figure 3) | Immunofluorescence: CEN Case Rep 2025;14(3):328-334, CC BY 4.0, via PMC | f1e20f5daa15ca72d1d2ed30da68bd5196f4421a4fd59f14b889690a42178637 |
| libman-sacks-mitral-3d-tee | https://pmc-oa-opendata.s3.amazonaws.com/PMC13722922.1/cureus-0018-00000117272-i09.webp | Libman-Sacks vegetations on the mitral valve, 3D transoesophageal echo (Figure 9) | Echo: Cureus 2026;18(9):e117272, CC BY 4.0, via PMC | 7d0b5c1bdf256306389093df30eda689150aa8a5ab43a52e995d0534856e5ac3 |

677 × 283 px and 1600 × 1116 px. Licences checked in the PMC open-data JSON: `license_code` "CC BY" for both. Neither
shows a face or a brand name. Neither file is used by another note (sha256 grep, 15 Dec 2026).

## Verify

1. KDIGO 2024 steroid taper wording ("to 5 mg a day or less over about 6 months"): KDIGO's reduced-dose schedule
   reaches 2.5 to 5 mg by about week 25; check.
2. Complete response definition (UPCR below 0.5 g/g, stable eGFR within 10 to 15% of baseline, 6 to 12 months) and
   partial response (50% fall and below 3 g/g).
3. "About 40% of patients" with nephritis; "within the first five years".
4. "About 50 times" MI rate in women 35 to 44 (Manzi 1997, Framingham comparison).
5. Obinutuzumab US approval date (October 2025, REGENCY), kept equal to `gn-rpgn`.
6. Lesson: co-trimoxazole prophylaxis wording on high-dose steroids (EULAR 2023 says consider).
7. Transverse myelitis: aquaporin-4 testing advice.

### Reviewer check (15 Dec 2026)

- 1, 2 consistent with KDIGO 2024 (IV MP 0.25 to 0.5 g for 1 to 3 days; reduced-dose taper; maintenance under 5 mg;
  MPAA at least 36 months; response within 6 to 12 months). Kept.
- 3, 4 kept (Manzi 1997: over 50 times in women aged 35 to 44).
- 5 confirmed: FDA approved obinutuzumab for lupus nephritis on 19/20 October 2025 (Roche release). Same as `gn-rpgn`.
- 6 kept as "considered". 7 kept (EULAR NPSLE advice).
- Changed: "infection causes as many deaths as the disease" became "with active disease, one of the two leading
  causes", and the India block puts active disease before infection, to match INSPIRE mortality data (PMID 37018148).
- `gn-rpgn` checked: classes, biopsy threshold, induction options, Euro-Lupus dose, obinutuzumab date and
  hydroxychloroquine-for-all agree. (`gn-rpgn` lists an active sediment as a biopsy trigger on its own; here it is
  "especially with". The two do not conflict.)
