# Media plan: hf-pathophysiology (topic 1 of 2: heart failure, definitions, causes and mechanisms)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1).
0 pictures placed, no video, no active lesson (the chapter's lesson is in `hf-diagnosis`).

- `h-hfp-define`: none. Definitions and EF cut-offs are a table already; a picture of an echo EF would be decorative.
- `h-hfp-causes`: one picture, after `b-hfp-india-causes`: PA chest X-ray of severe rheumatic mitral stenosis
  with a straightened left heart border (`b-hfp-ms-xray`, picture pass 18 Dec 2026). Still wanted later: an own
  Decode-style schematic of the "cause plus precipitant" model.
- `h-hfp-mechanisms`: none placed. Wanted later: own schematic (origin `own`) of the neurohormonal loop (low output
  → sympathetic, RAAS, ADH → congestion and remodelling, with BNP/ANP opposing) after `b-hfp-neurohormonal`, and a
  Frank-Starling curve pair (normal vs failing) after `b-hfp-starling`. Both are diagrams we should draw, not find.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| ms-mitralised-heart-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13225464.1/cureus-0018-00000110054-i01.jpg | Chest X-ray in severe rheumatic mitral stenosis, straightened left heart border (Figure 1) | Radiograph: Cureus 2026;18(6):e110054, CC BY 4.0, via PMC | 1bd284919e0297bbc835434993d92f00d21ba0d29d1c12eb87a5d8333cfab1f7 |

## Drafting notes (builder, 14 Dec 2026)

- Source: Harrison's 21e ch. 257, `source.pages` the whole chapter 1930 to 1939. No block-level pages or figures.
- Scope: definitions, causes, precipitants, pathophysiology. Treatment is a one-line pointer to ch. 258's note
  (`b-hfp-pointer`; the HFimpEF trap says only "keep treatment going"). Clinical features, staging and tests are in
  `hf-diagnosis`.
- Verify:
  1. Universal definition wording (Bozkurt et al. 2021) and HFimpEF criteria (baseline ≤40%, rise ≥10 points, second
     measurement >40%).
  2. "1 to 2% of adults; more than one in ten over 70" (ESC 2021 epidemiology section).
  3. India registries: THFR (Harikrishnan, Eur J Heart Fail 2015) and ICMR NHFR: mean age near 60, ischaemic about
     seven in ten. No mortality figures given on purpose; NHFR citation year not given (check and add).
  4. CSI position statement on heart failure, Indian Heart J 2018 (Guha S et al., Suppl 1): title and year.
  5. ICMR RHD source in `b-hfp-india-causes` is worded generally; replace with a specific ICMR report or drop it.
  6. Peripartum cardiomyopathy: LVEF <45%, "end of pregnancy or months after delivery, mostly the first month"
     (ESC HFA 2019); "about half recover" (EORP PPCM registry figures vary by region).
  7. Endomyocardial fibrosis: "once common in Kerala, now seen far less" (Indian literature).
  8. TTN truncating variants as the commonest single genetic cause of DCM.
  9. Mnemonic FAILURE is a common teaching mnemonic, not from a guideline.
- Tuning: 3 sections, 35 blocks, 6 questions (2, 2, 2), 13 cards (4, 4, 5). Warm-up `q-hfp-classes`, `q-hfp-np`.
  Aliases avoid the printed chapter title.

## Review (reviewer agent, 14 Dec 2026)

- Confirmed: 1 (universal definition three parts; HFimpEF baseline ≤40%, rise ≥10 points, now >40%: Bozkurt 2021,
  ACC/AHA 2022); 2 (ESC 2021: 1 to 2% of adults, ≥10% over 70); 4 (Guha S et al., CSI position statement on
  management of heart failure in India, Indian Heart J 2018;70 Suppl 1); 6 (ESC HFA 2019 PPCM: LVEF <45%, end of
  pregnancy or months after, mostly the month after delivery; EORP about half recover); 8 (TTN truncating variants,
  commonest genetic cause of DCM); 9 (teaching mnemonic only). EF cut-offs, neprilysin and BNP vs NT-proBNP,
  16-kDa prolactin, "engine out of fuel" (Neubauer, NEJM 2007) checked.
- Fixed: 3, NHFR source now cites Harikrishnan S et al., Nat Commun 2025 (one-year mortality by aetiology);
  5, the general ICMR RHD source removed (no specific report verified). `q-hfp-define` explanation no longer
  assumes a sex the stem does not give.
- Still uncertain: 7 (EMF decline in Kerala) kept as worded, low risk.
