# Media plan: malabsorption and coeliac disease (topic 1 of 2, ch. 325)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, and the chapter's one active lesson (`b-mc-lesson`: pick the first test, sort biopsy truths,
grade a Marsh 3b biopsy, choose the after-diagnosis bundle).

- `h-mc-approach`: none. The absorption sites are a table; a stool photo of steatorrhoea would add little and a
  schematic of the gut sites repeats the table.
- `h-mc-coeliac`: none placed. A dermatitis herpetiformis photo (grouped excoriated vesicles on the elbows) would
  teach; not found under CC BY in the time cap. Candidate for a later pass (no faces).
- `h-mc-diagnosis`: one picture, `b-mc-biopsy-image` after `b-mc-biopsy`: duodenal biopsy, H&E, blunted villi,
  elongated crypts, dense lymphocytes (Marsh 3a). Teaches what villous atrophy looks like beside the Marsh table.
  Plus the active lesson.
- `h-mc-treatment`: none. Diet and follow-up are lists; a food photo would be decorative.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| coeliac-duodenum-marsh3a | https://pmc-oa-opendata.s3.amazonaws.com/PMC13634197.1/omag180f1.webp | Duodenal biopsy with villous atrophy and intraepithelial lymphocytes, Marsh 3a coeliac disease (Figure 1) | Histology: Oxf Med Case Reports 2026;2026(10):omag180, CC BY 4.0, via PMC | b2951ce5d9bd60a44204bbf6c16cf91f1cc6bb5006815f023911aa80bee3621e |

Licence: `license_code` "CC BY" in the PMC OA JSON. 1600 x 1275 px. No faces, no brand names.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 325; `source.pages` is the whole chapter, 2458 to 2468. No block-level pages,
  figure numbers or quotations. Guidelines cited by name only.
- Scope: approach to malabsorption and coeliac disease. Tropical sprue, SIBO, short bowel, Whipple's and rarer causes
  are topic 2 (`malabs-sprue-sibo-short-bowel`).
- Tuning: 4 sections, 35 blocks, 8 questions (2, 2, 2, 2), 16 cards (3, 4, 5, 4), 1 picture, 1 lesson.

## Verify

1. ACG 2023 gluten challenge: "about 3 g of gluten a day for at least 2 weeks" (older advice 10 g for 6 to 8 weeks).
2. ACG 2023 stance on a no-biopsy diagnosis in adults (worded here as "may be considered" for those who cannot or
   will not have endoscopy, with tTG-IgA 10 times ULN and positive EMA).
3. ESPGHAN 2020: tTG-IgA 10 or more times ULN plus EMA on a second sample, HLA not required, applies to children
   with or without symptoms.
4. Indian prevalence figures: north about 1.2% and south about 0.1% (Ramakrishna et al., Am J Gastroenterol 2016);
   north Indian community study about 1% (Makharia et al., 2011). Check the exact numbers and the ICMR support.
5. Selective IgA deficiency "10 to 20 times commoner" in coeliac disease; first-degree relatives "about 1 in 10".
6. Faecal fat over 7 g a day on a 100 g fat diet; faecal elastase cut-offs 200 and 100 μg/g.
7. Codex 20 ppm gluten-free threshold; whether FSSAI uses the same (left out of the note on purpose).
8. "Asafoetida often mixed with wheat flour" (compounded hing): common Indian dietetic advice.
9. Lactase non-persistence commoner in south and east India than north (Babu et al., 2010): check the citation.
10. Refractory type 2 definition (loss of surface CD3 and CD8, clonal TCR) and EATL risk wording.

## Review (reviewer agent, 15 Dec 2026)

- 1, 2: confirmed. ACG 2023 (Rubio-Tapia, Am J Gastroenterol 2023; ACG grand-round summary): challenge 3 g/day for
  2 weeks, longer (up to 8 weeks) if tolerated; no-biopsy (tTG-IgA >10x ULN plus EMA on a 2nd sample) may be
  considered in adults unwilling or unable to have endoscopy; 1-2 bulb plus 4 distal biopsies. Text reworded.
- 3: confirmed (ESPGHAN 2020).
- 4: FIXED. Ramakrishna 2016 (PMID 26729543): autoantibodies 1.23% north, 0.87% NE, 0.10% south; HLA-DQ2/DQ8
  similar across regions (38%, 31%, 36%), difference tracks wheat intake. Removed "HLA-DQ2 is less common in the
  south". ICMR is a co-author. Makharia 2011 is J Gastroenterol Hepatol (PMID 21182543), 1.04%, not AJG. Card reworded
  (south 0.1% is antibodies; disease 0.01%). "ISG task force 2016" not found: replaced by Indian task force
  (World J Gastroenterol 2009, PMID 20027674).
- 5: FIXED to "IgA deficiency in 2 to 3% of coeliacs, about 10x"; relatives "1 in 10 to 1 in 15".
- 6, 7, 8, 10: standard; accepted. 10: type 1 wording fixed (normal phenotype, not normal IELs).
- 9: FIXED. Babu 2010 is Am J Clin Nutr (PMID 19889824), compared south vs north only; "and east" removed.
- AGA 2020 IDA reference renamed to the guideline.
