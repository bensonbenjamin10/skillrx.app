# Media plan: cholera-vibrioses (topic 1 of 1, ch. 168: Cholera and Other Vibrioses)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). One picture
placed, no video. This topic holds the chapter's one active lesson (`b-cho-lesson`: a 50 kg labourer in shock from
rice-water stool, graded, given Plan C by weight, then single-dose doxycycline and ORS matched to ongoing losses), in
`h-cho-treat`.

- `h-cho-bug`: none. The toxin mechanism is prose and a pearl; a micrograph of curved rods would add little.
- `h-cho-clinical`: none placed. Wanted: rice-water stool in a clear bucket, or a patient on a cholera cot (no face).
  Europe PMC searches timed out or returned 503 in this window; not found. Next pass.
- `h-cho-treat`: none; the Plan C table and the active lesson carry it.
- `h-cho-prevent`: one picture. After `b-cho-vulnificus`: V. vulnificus necrotising fasciitis of the arm in eight
  panels, day 1 (swollen, blackened, blistered) through five debridements and grafting to day 78 (`b-cho-vv-image`,
  photo, no face, no brands). Teaches how the skin looks on arrival and that surgery is early and repeated.
  Graphic surgical panels; the content head may prefer a crop to panel A.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| vibrio-vulnificus-fasciitis-arm | https://pmc-oa-opendata.s3.amazonaws.com/PMC13731324.1/fsurg-13-1944678-g001.webp | Vibrio vulnificus necrotising fasciitis of the upper limb, from admission through debridement to grafting (Figure 1) | Photo: Front Surg 2026;13:1944678, CC BY 4.0, via PMC | 38a43e0d4144859b6f1a22cdff107f5ff48f4e2076c49a4e907cb68a45879e6b |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 168; `source.pages` is the whole chapter, 1305 to 1309. No block-level pages,
  figure numbers or quotations. Guidelines cited by name only.
- One topic (5 pages). Antibiotic doses agree with `diarrhoea-acute-infectious` (ch. 133).
- Image register row for the picture could not be appended: the write to the network register was blocked by the
  session's permission check. Row to add (same columns as existing rows):
  `| vibrio-vulnificus-fasciitis-arm | cholera-vibrioses (draft) | V. vulnificus necrotising fasciitis of the arm, 8 panels: day 1 blackened blistered skin, debridements, grafting, healed (no face) | https://pmc.ncbi.nlm.nih.gov/articles/PMC13731324/ (Fig 1) | Authors, Front Surg 2026;13:1944678 | CC BY 4.0 | Stated open | 15 Dec 2026, sha256 38a43e0d4144859b6f1a22cdff107f5ff48f4e2076c49a4e907cb68a45879e6b |`
- Tuning: 4 sections, 44 blocks, 10 questions (2, 2, 3, 3 per section), 17 cards (4, 4, 5, 4), 1 picture, 1 lesson.

## Verify

1. GTFCC antibiotic technical note (2024 update): indications (severe dehydration; admitted patients with some
   dehydration and ongoing purging; pregnancy), and doxycycline accepted in pregnancy and children. Confirm title and year.
2. Paediatric doses: doxycycline 2 to 4 mg/kg once; azithromycin 20 mg/kg once (max 1 g); ciprofloxacin as alternative.
3. Plan C timings (WHO 2005): infants 30 mL/kg in 1 h then 70 mL/kg in 5 h; 1 year and over 30 min then 2.5 h.
4. "About 1.5 times the stool volume" as ORS for ongoing losses (WHO/GTFCC practice); confirm.
5. WHO suspected case definition (GTFCC 2023 surveillance guidance): age 2 or more.
6. OCV: about 65% protection for about 5 years (Kolkata trial, Bhattacharya 2013); single-dose policy since the 2022
   ICG decision.
7. Hillchol (Bharat Biotech) licensed in India in 2024; Odisha Puri campaign 2011 (Kar SK et al., PLoS One 2014).
8. GTFCC roadmap target: 90% fewer cholera deaths by 2030.
9. O139 first identified in Chennai (Madras) and Bangladesh in 1992; El Tor variants carrying classical ctxB.
10. Infectious dose about 10^8 organisms from water in healthy volunteers.
11. V. vulnificus septicaemia mortality about 50%; doxycycline plus ceftazidime (CDC), fluoroquinolone alternative.
12. ICMR 2019 cholera entry: doxycycline 300 mg single dose first line, azithromycin alternative; confirm.
13. States with the most reported outbreaks (West Bengal, Odisha, Maharashtra, Karnataka, Gujarat) from IDSP data; confirm.

## Review (reviewer agent, 15 Dec 2026)

Checked against WHO 2005 manual, GTFCC antibiotic note, GTFCC surveillance definitions (via CDC page), WHO 2017 OCV
position paper, WHO/UNICEF/Gavi 4 Feb 2026 statement, CDC and IDSA 2014 SSTI (V. vulnificus). Verify list:

1. Corrected: the GTFCC note is "Interim technical note: use of antibiotics for the treatment and control of cholera",
   revised October 2022 (posted 2025), not a "2024 update". Indications fixed: admitted with severe dehydration; and
   regardless of dehydration, high purging (about 1 stool/hour over first 4 h), failure after 4 h, pregnancy, SAM,
   HIV, age over 60. Doxycycline 300 mg once is first line for adults INCLUDING pregnant women; children under 12
   doxycycline 2 to 4 mg/kg; alternatives azithromycin 1 g / 20 mg/kg, ciprofloxacin 1 g / 20 mg/kg (max 1 g).
   Rewrote the abx table, b-cho-abx, q-cho-preg (key now doxycycline), c-cho-preg and summary point.
2. Confirmed (as 1).
3. Confirmed: WHO 2005 Plan C timings; ORS 5 mL/kg/h once drinking.
4. Kept: ORS about 1.5 times stool volume (Harrison/icddr,b practice). Not separately sourced; still uncertain.
5. Corrected: once an outbreak is declared the suspected case has no age limit (was "aged 2 or more"). Block and card fixed.
6. Corrected: WHO 2026: two doses protect at least 3 years, one dose at least 6 months; single dose remains the
   outbreak standard; preventive campaigns resumed Feb 2026. Kolkata 65% over 5 years kept as trial result.
   b-cho-ocv, q-cho-ocv (key now "at least 3 years"), c-cho-ocv, summary fixed.
7. Corrected: Hillchol launched Aug 2024 (Bharat Biotech). Odisha source is PLoS Negl Trop Dis 2014;8(2):e2629, not PLoS One.
8. Confirmed: GTFCC roadmap, 90% fewer deaths by 2030.
9. Confirmed from knowledge: O139 Madras/Bangladesh 1992; El Tor variants with classical ctxB.
10. Kept: about 10^8 organisms (volunteer studies vary 10^3 with buffer to 10^11 without); still uncertain.
11. Confirmed: CDC: doxycycline plus a third-generation cephalosporin (ceftazidime), or a fluoroquinolone; septicaemia
    mortality over 50%.
12. Uncertain: ICMR 2019 PDF treatment table could not be read; ICMR statement kept general.
13. Corrected: IDSP 2011 to 2020 outbreaks led by Karnataka, West Bengal, Maharashtra, Gujarat, Punjab
    (Muzembo et al. IJERPH 2022); Odisha ranks lower. Source added.
