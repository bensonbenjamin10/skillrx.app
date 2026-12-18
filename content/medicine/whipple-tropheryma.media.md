# Media plan: Whipple's disease (topic 1 of 1, Harrison's 21e ch. 176)

Wave 3 light note. One line per level-1 section: the media it carries, or none and why. 1 picture (reused), no
video, no active lesson.

- `h-wh-recog`: none. The story (years of arthralgia, then the gut) is the teaching.
- `h-wh-dx`: one picture after `b-wh-biopsy`: duodenal villus filled with PAS-positive macrophages after diastase.
  **Reused** from `malabs-sprue-sibo-short-bowel` (library id `whipple-duodenum-pas`): same file, title and credit
  copied exactly (BRIEF, reused pictures). Already imported; no new import needed.
- `h-wh-rx`: none. Regimens are text.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| whipple-duodenum-pas (already imported for malabs-sprue-sibo-short-bowel; reuse) | https://pmc-oa-opendata.s3.amazonaws.com/PMC12490848.1/cureus-0017-00000091494-i03.jpg | Duodenal biopsy in Whipple disease: PAS-positive granular macrophages after diastase (Figure 3) | Histology: Cureus 2025;17(9):e91494, CC BY 4.0, via PMC | 6ac1a7dbc1892fbc18e9163239be03333a6c08d13ecd21f169cbdb6f4c56f754 |

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 176, pages 1344 to 1346. Original writing; trials and reviews named only.
- Tuning: 3 sections, 20 blocks (17 non-heading), 4 questions (1, 2, 1), 9 cards (4, 3, 2), 1 picture (reused),
  0 lessons. Warm-up: `q-wh-recog`, `q-wh-rx`.
- Cross-reference by title: "Tropical sprue, bacterial overgrowth, short bowel and Whipple's disease". Kept consistent
  with it: ceftriaxone 2 g daily for 2 weeks then co-trimoxazole 12 months; PAS positive, ZN negative.
- India block sources copied from that note's India block.

## Verify

1. Median arthralgia prodrome 6 to 8 years.
2. Feurle 2010 trial: ceftriaxone or meropenem 2 weeks then co-trimoxazole 12 months; source title length.
3. Doxycycline plus hydroxychloroquine 12 months then lifelong doxycycline (Lagier and Raoult); preferred for
   endocarditis.
4. CSF PCR in all patients; follow-up biopsy and PCR timing.
5. IRIS risk higher with prior immunosuppression; steroids as treatment.
6. Rarity of reported cases in India.

## Review (reviewer agent, 17 Dec 2026)

Confirmed or kept:
- 1: arthralgia prodrome of years (mean about 6 to 8): standard (Marth 2016, Lagier and Raoult 2014).
- 2: Feurle GE et al., Gastroenterology 2010: ceftriaxone 2 g daily or meropenem 1 g three times daily for 14 days,
  then co-trimoxazole for 12 months. Matches the cross-referenced malabsorption note.
- 3: doxycycline plus hydroxychloroquine 12 months then lifelong doxycycline (Lagier and Raoult), favoured for
  endocarditis by that group. Kept.
- 4, 5: CSF PCR in all patients, IRIS commoner after prior immunosuppression, steroids for IRIS: Marth 2016. Kept.
- 6: "rarely reported from India" kept as a soft statement; India sources copied from the malabsorption note and left
  as they are (no Indian Whipple series found to cite).
No factual errors found.

Picture: looked at the S3 original (sha256 matches, 750 x 750, PMC12490848 licence CC BY). Article caption: "PAS
staining after diastase digestion revealed granular cytoplasmic positivity within macrophages (red circle)" — matches.
Title and credit match the first import in malabs-sprue-sibo-short-bowel exactly.
