# Media plan: ihd-ccs-diagnosis (topic 1 of 2: chronic coronary syndromes, angina and choosing the test)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture placed
(open licence, CC BY), no video. This topic holds the chapter's one active lesson (`b-ihdd-lesson`, closing
`h-ihdd-testing`: from the chest pain story to the first test and the next step).

- `h-ihdd-what`: none. Supply, demand and the ischaemic cascade are sequences that the pearl states; a stock diagram
  would be decorative. Candidate for an own schematic of the ischaemic cascade (content head).
- `h-ihdd-angina`: none. The CCS grading is a table; angina has no sign to photograph.
- `h-ihdd-testing`: one picture. `b-ihdd-spect-image`, after `b-ihdd-functional`: myocardial perfusion SPECT with a
  reversible anterior defect (stress vs rest rows, polar maps, SDS 11, about 16% of the LV). Why: "reversible defect"
  and "ischaemic burden" are visual ideas, and the image ties the 10% high-risk line to a real scan. Caveat in the
  caption: the cause was an anomalous left coronary artery, not atheroma. A CTCA picture of a stenosis was wanted
  beside `b-ihdd-ctca` but none was found within the time cap (Europe PMC was returning 503s); candidate for the
  content head. An exercise ECG with ST depression would also teach `b-ihdd-tmt`; not found.
- `h-ihdd-risk`: none. The high-risk list is a table and the next step an algorithm; no picture adds to them.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| ihd-spect-reversible-anterior | https://pmc-oa-opendata.s3.amazonaws.com/PMC12690465.1/ytaf511f4.jpg | Myocardial perfusion SPECT: reversible anterior wall ischaemia on stress versus rest (Figure 4) | SPECT: Eur Heart J Case Rep 2025;9(11):ytaf511, CC BY 4.0, via PMC | 86cb4f5180e21accea6ea64ca18477f4989ed1bbf411bbdfb2c833e3368673f3 |

Licence checked on the PMC open-data JSON: `license_code` "CC BY". Size 800 x 417. No names, faces or brand names
visible (labels are German software legends). Not used by any other note (sha256 grep, 15 Dec 2026).

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 273, Ischemic Heart Disease; `source.pages` is the whole chapter, 2030 to 2045. No
  block-level pages, figure numbers or quotations. Own words from knowledge of the chapter and the named guidelines
  (ESC 2024 CCS, 2023 AHA/ACC chronic coronary disease, 2021 AHA/ACC chest pain).
- Split: topic 1 (this) covers definition, pathophysiology, clinical assessment, testing and risk after testing;
  topic 2 (`ihd-ccs-treatment`) covers prevention drugs and lipids, anti-anginals, revascularisation and INOCA/ANOCA.
  Acute syndromes are left to the NSTE-ACS and STEMI notes and referred to by name in `b-ihdd-define` and
  `b-ihdd-unstable-trap`.
- Tuning: 4 sections, 41 blocks, 10 questions (2, 2, 3, 3 per section), 17 cards (5, 4, 5, 3), 1 picture, 1 lesson
  of 4 steps and 5 minutes. Warm-up: `q-ihdd-test-choice`, `q-ihdd-ffr`, each asked again after its teaching block.
  Aliases avoid the printed chapter title.

## Verify

1. ESC 2024 likelihood bands and first test: 5% or less defer; above 5 to 15% CACS to reclassify; above 15 to 50%
   CCTA (class I); above 50 to 85% functional imaging (class I); above 85% ICA. Overlap of CCTA and functional bands
   is simplified in the table.
2. ESC 2024 "lipoprotein(a) once in a lifetime" in CCS work-up (the 2022 EAS statement and ESC 2019 lipids say it;
   check its place in the 2024 CCS text).
3. ESC 2024 high-risk thresholds: stress echo 3 of 16 segments; CMR 2 of 16 perfusion or 3 dobutamine segments;
   SPECT/PET 10% LV; LVEF below 35%.
4. Duke treadmill score bands (5 or more low, minus 11 or less high) and angina index weights (0, 1, 2).
5. ACC/AHA 2023: routine periodic stress or anatomical testing without change in status not recommended (class 3,
   no benefit).
6. INTERHEART South Asia: first MI about five years earlier (median 53 vs 58 years); the claim that "a large share
   of patients are under 50" is left qualitative.
7. Heart-rate target "about 60 to 65" for CTCA; caffeine abstinence of 12 to 24 hours before vasodilator stress.
8. Exercise ECG ST criterion measured at 60 to 80 ms after the J point.
9. CCS angina class definitions paraphrased from Campeau 1976.

### Reviewer (15 Dec 2026, separate agent)

- Item 1 confirmed: ESC 2024 names the bands very low (5% or less), low (above 5 to 15%), moderate (above 15 to
  50%), high (above 50 to 85%), very high (above 85%); CCTA class I for low or moderate (above 5 to 50%), functional
  imaging for moderate or high (above 15 to 85%), ICA for very high (ESC Essential Messages 2024 CCS; PCRonline ESC
  2024 CCS summary). Fixed: table labels said "low to moderate" and "moderate to high" for the 15–50% and 50–85% bands.
- Item 2: not found in the ESC 2024 CCS summaries; attribution changed to the ESC/EAS consensus and the CSI 2023
  dyslipidaemia guideline (Indian Heart J 2023;76 Suppl 1:S6-19), which says "at least once in a lifetime".
- Items 3, 4, 7, 8, 9: consistent with the ESC 2019/2024 risk table, Duke score literature, ASNC practice and
  Campeau; left as written. Item 5 confirmed (ACC/AHA 2023, class 3: no benefit). Item 6 confirmed (INTERHEART South
  Asia, median 53 vs 58 years).
- Consistency with `nste-acs` (unstable patterns, ACS pathway) and `stemi` (PDE5 gaps) checked: no conflict.
