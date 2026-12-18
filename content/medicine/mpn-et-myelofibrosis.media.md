# Media plan: mpn-et-myelofibrosis (topic 2 of 2, Harrison's 21e ch. 103)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, a blood film from an open-access case report (CC BY 4.0, licence checked in the PMC open-data JSON). No
video; no active lesson (the chapter's lesson is in `mpn-polycythemia-vera`).

- `h-mef-et`: none placed. A marrow with large staghorn megakaryocytes would teach the ET marrow; none was found
  under CC BY within the time cap. Candidate for a later search.
- `h-mef-et-tx`: none. Risk groups are a table.
- `h-mef-mf`: one picture. `b-mef-teardrop-image`, after `b-mef-mf-features`: teardrop red cells. Teaches the smear
  clue that sends a learner to the marrow. The film is from a patient with pernicious anaemia, and the caption says
  so, using it to teach that teardrops are not specific. A myelofibrosis film or a reticulin stain would be better
  if one is found later.
- `h-mef-mf-tx`: none. JAK inhibitors are a table.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| teardrop-cells-smear | https://pmc-oa-opendata.s3.amazonaws.com/PMC8346596.1/CCR3-9-e04593-g005.jpg | Peripheral blood smear with numerous teardrop cells (Figure 1) | Smear: Clin Case Rep 2021;9(8):e04593, CC BY 4.0, via PMC | 278ff42391e4a42c660701466eea05c8268b2dee200c2ec31cd3023e00860ec3 |

709 × 585 px. Not used by another note (grep of content/medicine for the sha256, 15 Dec 2026).

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 103; `source.pages` 802 to 808. No block-level pages, figure numbers or quotations.
- Scope: topic 2 of 2 (ET, PMF, post-PV and post-ET MF). Drivers, CHIP and classification overview are in topic 1.
- Tuning: 4 sections, 32 blocks, 7 questions (1, 2, 2, 2), 17 cards (4, 4, 4, 5), 1 picture.
  Warm-up: `q-mef-reactive`, `q-mef-momelotinib`.

## Verify

1. WHO 2022 ET criteria (450 × 10⁹/L; four major, one minor) and PMF criteria (three major plus at least one minor;
   leucocytosis 11 × 10⁹/L or more).
2. Revised IPSET-thrombosis groups and ELN 2021 treatment per group, including observation for very low risk and
   for low-risk CALR-mutated ET.
3. PT-1 trial results as written (hydroxyurea beat anagrelide on arterial thrombosis, serious bleeding and
   fibrotic transformation; anagrelide fewer venous events).
4. Platelet target "below about 400 × 10⁹/L".
5. DIPSS factors and the 2-point haemoglobin weighting; survival range "more than 15 years to under 2 years".
6. JAK inhibitors: fedratinib Wernicke warning; pacritinib for platelets below 50 × 10⁹/L (and its QT and bleeding
   warnings); momelotinib FDA 2023 for MF with anaemia; ACVR1 mechanism.
7. Luspatercept "has trial data in MF anaemia" (INDEPENDENCE trial); no approval claimed.
8. India blocks: generic ruxolitinib in India; kala-azar endemic states; sources are generic.

## Review (reviewer agent, 15 Dec 2026)

Confirmed: WHO 2022 ET and PMF criteria; revised IPSET-thrombosis groups and ELN 2021 treatment; PT-1 (Harrison,
NEJM 2005); DIPSS weighting; fedratinib Wernicke warning; pacritinib (FDA 2022, platelets below 50); momelotinib
(FDA 2023, MOMENTUM). Fixed: luspatercept now says it missed its primary end point in phase 3 INDEPENDENCE (2025)
and is not approved for MF; removed the unverified claim that generic ruxolitinib is sold in India (only the
originator brand found); generic sources replaced with the Central TB Division TPT guidelines 2021 and NCVBDC.
Still uncertain: platelet target "below about 400" is a guide.
