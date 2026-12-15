# Media plan: lung cancer, risk, screening, the nodule and staging (topic 1 of 2, Harrison's 21e ch. 78)

One line per level-1 section: the media it carries, or none and why. One picture placed, no video, no active lesson
(the chapter's one lesson is in `lungca-treatment-sclc`).

- `h-lcr-risk`: none. Risk factors and the India blocks are prose; a photo of a woman at a chulha would show an
  identifiable face and add nothing a learner must recognise.
- `h-lcr-screen`: none. Criteria are text; a screening CT image without a finding is decorative.
- `h-lcr-nodule`: one picture, `b-lcr-nodule-ct` after `b-lcr-nodule-def`: axial lung-window CT of spiculated right
  upper-lobe nodules proven to be adenocarcinoma. Teaches what a spiculated edge looks like. A popcorn-calcified
  hamartoma beside it would teach the benign pattern; not searched within the cap.
- `h-lcr-present`: one picture wanted, none placed. A Pancoast tumour on CT or MRI at the apex was searched; the only
  hit was a myeloma mimic. Paraneoplastic syndromes are a table.
- `h-lcr-stage`: none. TNM is text; an IASLC nodal station map would teach but must be redrawn as our own schematic
  (left for the design pass).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| lungca-spiculated-nodule-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13793732.1/10.1177_11795476261508924-fig4.webp | Axial chest CT: spiculated right upper lobe nodules (Figure 4) | CT: Clin Med Insights Case Rep 2026;19:11795476261508924, CC BY 4.0, via PMC | 20f154cc4029e99fe6df7c8b4afc6e5386f46beedf7101088aa5843f42e20de5 |

1600 × 774 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Source caption: "(A/B): Chest CT
scan showing two spiculated nodules, ill-defined ground-glass opacities, and fibrotic changes in the right upper
lobe, suggestive of an underlying malignant or inflammatory process"; the article reports adenocarcinoma on biopsy.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 78, pages 594 to 610 (whole chapter). Original writing; guidelines by name only.
- Tuning: 5 sections, 41 blocks, 10 questions (2 per section), 22 cards (5, 3, 5, 5, 4), 1 picture, no lesson.
- Treatment, drivers, immunotherapy and small cell treatment are in topic 2. Hypercalcaemia and SIADH mechanisms
  agree with `oncemerg-neutropenia-viscosity` and `calcium-hypercalcaemia`.

## Verify

1. NLST 20% relative reduction in lung cancer deaths (2011); NELSON effect size in men (about 24%, 2020).
2. USPSTF 2021 criteria and stop rules (50 to 80, 20 pack-years, quit within 15 years).
3. Fleischner 2017 table, subsolid rules (GGN 6 mm or more: 6 to 12 months then every 2 years to 5 years;
   part-solid: 3 to 6 months, annual to 5 years if solid part under 6 mm).
4. Volume doubling time range "about 20 to 400 days" for malignant solid nodules.
5. TNM 9th edition (IASLC 2024, in use from 1 January 2025): T unchanged; N2a/N2b and M1c1/M1c2 splits.
6. Brain MRI for stage II or higher NSCLC (NCCN says stage II to IV; some guidelines stage III and higher).
7. India: EGFR, adenocarcinoma predominance and never-smoker share (Singh N et al. JTO 2021;16:1250-66: confirm
   volume and pages); Mohan A et al. Lung India 2020;37:190-7 (ATT before diagnosis); Behera and Balamugesh JAPI
   2005;53:190-2; PMUY launch 2016.
8. Lambert-Eaton: about half associated with SCLC; ectopic ACTH with few Cushingoid features.

## Review (reviewer agent, 15 Dec 2026)

Fixed: Behera and Balamugesh source title corrected to "Indoor air pollution as a risk factor for lung cancer in
women. J Assoc Physicians India 2005;53:190-2".
Checked against the Verify list:
1. NLST 20% relative reduction (NEJM 2011); NELSON about 24% in men at 10 years (NEJM 2020). Confirmed.
2. USPSTF 2021: 50–80, 20 pack-years, current or quit within 15 years; stop rules. Confirmed.
3. Fleischner 2017 solid and subsolid rules as tabled: confirmed.
4. Doubling time about 20–400 days: standard teaching; kept.
5. TNM 9th edition (IASLC 2024, effective 1 Jan 2025): T unchanged; N2a/N2b (single vs multiple stations);
   M1c1/M1c2 (one vs several organ systems). Confirmed.
6. Brain MRI for stage II or higher: NCCN wording; kept.
7. Singh N et al. J Thorac Oncol 2021;16(8):1250-66 (doi 10.1016/j.jtho.2021.02.004) confirmed; Mohan A et al.
   Lung India 2020;37:190-7 (10-year analysis of 1862 patients) confirmed; PMUY launched 2016 confirmed.
8. Lambert-Eaton about half with SCLC; ectopic ACTH with few Cushingoid features: confirmed.
