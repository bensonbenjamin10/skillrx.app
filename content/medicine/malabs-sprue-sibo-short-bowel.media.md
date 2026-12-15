# Media plan: tropical sprue, bacterial overgrowth, short bowel and Whipple's disease (topic 2 of 2, ch. 325)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, no active lesson (the chapter's one lesson is in `malabs-coeliac`).

- `h-ms-sprue`: none. Sprue histology (partial villous atrophy) looks like the coeliac biopsy already shown in topic 1;
  a second similar slide would not teach anything new.
- `h-ms-sibo`: none. A breath-test curve could teach the 20 ppm rule, but it would need our own redrawn chart; left
  as text and a question. Candidate for a Decode-style schematic later.
- `h-ms-sbs`: none placed. A schematic of the three anatomies (end jejunostomy, jejunocolic, jejunoileocolic) would
  teach; it needs our own drawing (no open picture fits). Media-slot candidate for a later pass.
- `h-ms-whipple`: one picture, `b-ms-whipple-image` after `b-ms-whipple`: duodenal villus distended by PAS-positive
  granular macrophages after diastase. Teaches the diagnostic look, which prose describes poorly.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| whipple-duodenum-pas | https://pmc-oa-opendata.s3.amazonaws.com/PMC12490848.1/cureus-0017-00000091494-i03.jpg | Duodenal biopsy in Whipple disease: PAS-positive granular macrophages after diastase (Figure 3) | Histology: Cureus 2025;17(9):e91494, CC BY 4.0, via PMC | 6ac1a7dbc1892fbc18e9163239be03333a6c08d13ecd21f169cbdb6f4c56f754 |

Licence: `license_code` "CC BY" in the PMC OA JSON. 750 x 750 px. The red circle is the authors' own mark. No faces,
no brand names.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 325; `source.pages` is the whole chapter, 2458 to 2468. Guidelines named only.
- Tuning: 4 sections, 33 blocks, 9 questions (2, 2, 3, 2), 16 cards (4, 4, 4, 4), 1 picture.

## Verify

1. Tropical sprue regimen: tetracycline 250 mg four times a day (or doxycycline) plus folic acid 5 mg a day for 3 to
   6 months (textbook regimen; no formal guideline).
2. Indian tropical sprue data: the Lucknow (Ghoshal) and Vellore (Ramakrishna) series and the SIBO-in-sprue finding;
   sources are named generally, not to a paper.
3. SIBO cut-offs: aspirate 10³ CFU/mL (ACG 2020); hydrogen rise 20 ppm within 90 minutes, methane 10 ppm
   (North American consensus 2017).
4. Rifaximin 550 mg three times a day for 14 days as the usual SIBO regimen (dose varies across trials).
5. Ileal resection thresholds "about 100 cm" (bile-acid vs fatty-acid diarrhoea) and "about 60 cm" for B12: classic
   teaching figures.
6. Jejunostomy ORS sodium of at least 90 mmol/L and hypotonic fluid limit about 1 L a day (ESPEN).
7. Whipple regimen: ceftriaxone 2 g daily for 14 days then co-trimoxazole 960 mg twice a day for 12 months
   (Feurle 2010); doxycycline plus hydroxychloroquine as alternative.
8. Lymphangiectasia question: stool alpha-1 antitrypsin clearance as the test for protein-losing enteropathy.

## Review (reviewer agent, 15 Dec 2026)

- 1: accepted as standard textbook regimen (no formal guideline).
- 2: Ghoshal et al., Indian J Med Res 2012 (PMID 23041739) added as a named source; "ISG reviews on tropical sprue"
  (not a real document) replaced.
- 3: confirmed (ACG 2020 aspirate >=10^3 CFU/mL; North American consensus 2017: H2 rise >=20 ppm by 90 min,
  CH4 >=10 ppm).
- 4: dose now "commonly 550 mg tid for 14 days" (ACG 2020 does not fix a dose).
- 5, 6: classic teaching and ESPEN 2016/2023; accepted.
- 7: confirmed, Feurle et al., Gastroenterology 2010 (PMID 19879276): ceftriaxone 2 g daily 14 days then TMP-SMX
  12 months. "ESPEN-ESGAR guidance on Whipple's" does not exist: replaced by the Feurle trial.
- 8: confirmed.
- Cross-topic: no contradictions with malabs-coeliac (mimics, D-xylose, IgA deficiency consistent).
