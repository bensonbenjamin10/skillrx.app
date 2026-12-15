# Media plan: marrow-mds (topic 2 of 2, Harrison's 21e ch. 102)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, a marrow iron stain from an open-access case report (CC BY 4.0, licence checked in the PMC open-data JSON).
No video, no active lesson (the chapter's one lesson is in `marrow-aplastic-anaemia`).

- `h-mds-what`: none. Causes, precursors and genes are text.
- `h-mds-diagnose`: one picture. `b-mds-rs-image`, after `b-mds-smear`: ring sideroblasts on Perls stain. Teaches
  the iron collar that defines a ring sideroblast. A pseudo-Pelger-Huet neutrophil would also teach; none found under
  CC BY in the time cap.
- `h-mds-risk`: none. Scores are tables of numbers; the IPSS-M is used through its online calculator.
- `h-mds-treat`: none. Drugs and schedules are text.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| mds-ring-sideroblasts-perls | https://pmc-oa-opendata.s3.amazonaws.com/PMC13657541.1/medi-105-e51047-g003.webp | Ring sideroblasts on Perls Prussian blue stain in SF3B1-mutated MDS (Figure 3) | Stain: Medicine (Baltimore) 2026;105(41):e51047, CC BY 4.0, via PMC | 8a915da2efad50dd5244483e140c9b3e9965adfb3e6ddae0a1f379c32deab0f5 |

Not used by another note (grep of content/medicine for the sha256, 15 Dec 2026). 1600 x 1328 px.

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 102; `source.pages` 792 to 801. No block-level pages, figure numbers or quotations.
- Scope: MDS (definition, causes, CHIP and CCUS, diagnosis, WHO 2022 and ICC 2022, IPSS-R and IPSS-M, treatment).
  CMML is named once as an overlap. Aplastic anaemia and hypocellular MDS as its mimic are in
  `marrow-aplastic-anaemia`; megaloblastic anaemia has its own chapter (99).
- Tuning: 4 sections, 31 blocks, 6 questions (1, 2, 1, 2 per section), 15 cards (4, 5, 2, 4), 1 picture.
  Warm-up: `q-mds-mimic`, `q-mds-5q`.

## Verify

1. WHO 2022 MDS types and blast thresholds as in the table; MDS-SF3B1 exclusions; ring sideroblasts 15% as
   substitute for untested SF3B1; MDS-h cellularity 25% or less.
2. ICC 2022: MDS/AML at 10 to 19%; AML-defining genetics at 10% or more in ICC versus any count in WHO.
3. IPSS-M: 31 genes; six categories; "about half" re-stratified (Bernard 2022 reported 46%); lower-risk cut at
   moderate low (some guidelines treat moderate low with IPSS-M score above a threshold as higher-risk).
4. IPSS-R 3.5 points as the lower/higher cut.
5. ESA response "40 to 60%"; EPO under 500 (best under 200).
6. COMMANDS (2023) and FDA first-line approval of luspatercept (August 2023); MEDALIST.
7. Lenalidomide in del(5q): "about two-thirds" transfusion-free (MDS-003: 67%).
8. Imetelstat approval (FDA June 2024) and indication wording.
9. AZA-001: 24.5 versus 15 months; schedule 75 mg/m2 for 7 days every 28 days; 4 to 6 cycles.
10. Venetoclax plus azacitidine in higher-risk MDS (VERONA phase 3) did not improve overall survival: confirm the
    result and wording.
11. India: younger median age and more hypocellular MDS in Indian series; CNNS 2016 to 2018 B12 deficiency in
    adolescents "about a quarter to a third"; generic azacitidine, decitabine and lenalidomide made in India. The
    India block's source naming Indian series is generic; the reviewer should name a specific paper or remove it.
12. Transplant "up to about 70 to 75 years" with reduced-intensity conditioning.

### Reviewer check (15 Dec 2026)

- Confirmed: WHO 2022 types and blast cut-offs; ICC MDS/AML 10 to 19%; IPSS-M 31 genes, six groups, 46% re-stratified; AZA-001 24.5 vs 15 months; MDS-003 67%; COMMANDS and FDA approval August 2023; imetelstat FDA June 2024 (wording now "ESAs failed or unsuitable").
- Fixed: VERONA (AbbVie, 16 June 2025) missed its OS endpoint (HR 0.908); text now names it.
- Fixed: India block names Gupta R et al., Mediterr J Hematol Infect Dis 2017;9:e2017048 (SGPGI Lucknow, 150 patients, median age 55.5). The claims "more hypocellular" and "more infection" were removed: that series found about 9% hypoplastic MDS.
- Fixed: CNNS B12 deficiency in adolescents is 31% (Shalini T et al., Nutrients 2023;15:3026).
- Still uncertain: IPSS-M moderate-low split (some use a score above 0 as higher-risk).
