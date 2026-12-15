# Media plan: hypopituitarism, causes, Sheehan syndrome, apoplexy and replacement (ch. 379, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, 1 active lesson (the chapter's only lesson).

- `h-hp-fail`: none. The order of hormone loss is a mnemonic and the causes a table; a diagram of the axes would
  repeat the text.
- `h-hp-vascular`: one picture.
  1. `b-hp-apo-image`, after `b-hp-apoplexy`: sagittal T1 MRI of pituitary apoplexy, an enlarged gland with
     T1-bright blood in the sella, arrowed (kind scan). Teaches what apoplexy looks like and why MRI, not CT, is the
     test. Midline sagittal MRI; no identifiable face, no text but the scale. An empty-sella MRI for Sheehan
     syndrome was not found in the time cap.
- `h-hp-tests`: none. Tests per axis are a table; nothing to see.
- `h-hp-replace`: active lesson `b-hp-lesson` (Sheehan syndrome presenting in adrenal crisis: sort clues, act,
  read the TSH, order the replacement). Replacement doses are a table.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| pituitary-apoplexy-sagittal-t1 | https://pmc-oa-opendata.s3.amazonaws.com/PMC13712162.1/cureus-0018-00000118537-i01.webp | Sagittal T1 MRI: enlarged, partly cystic pituitary with intrinsic T1 hyperintensity in apoplexy (Figure 1) | MRI: Cureus 2026;18(10):e118537, CC BY 4.0, via PMC | 04ee8bec1df61eb90ce05fbdf2080439b6bae6987bf3ee56dee253f31bee3233 |

1600 × 1416 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Source caption: "Sagittal
T1-weighted MRI of the head demonstrating an enlarged, partially cystic pituitary gland with intrinsic T1
hyperintensity (yellow arrow), suggestive of pituitary apoplexy."

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 379; `source.pages` 2896 to 2901 (whole chapter). No block-level pages, figures
  or quotations. One topic for a 6-page chapter.
- Cross-references: adrenal crisis doses agree with `adrenal-insufficiency` (hydrocortisone 15 to 25 mg there,
  15 to 20 mg here for pituitary replacement); AVP deficiency in `neurohyp-avp-disorders`; tumours in
  `pituitary-adenoma-prolactinoma`.
- Tuning: 4 sections, 34 blocks, 8 questions (2, 2, 2, 2), 16 cards (4, 4, 4, 4), 1 picture, 1 lesson (4 steps,
  6 min).

## Verify

1. Order of loss "GH, LH/FSH, TSH, ACTH" and the mnemonic; radiotherapy deficits over 5 to 10 years, yearly testing.
2. Checkpoint inhibitors: anti-CTLA-4 hypophysitis with headache and MRI enlargement; PD-1 isolated ACTH deficiency
   with normal MRI; ACTH loss usually permanent.
3. Morning cortisol cut-offs (below about 3 to 5 µg/dL confirms; above about 15 µg/dL makes deficiency unlikely):
   assay-dependent; Endocrine Society 2016 uses below 3 µg/dL and above 15 µg/dL.
4. Synacthen falsely normal for 4 to 6 weeks after acute ACTH loss.
5. GH deficiency assumed with three or more other deficits and low IGF-1 (ES 2016).
6. Apoplexy: hydrocortisone 100 mg IV then 50 to 100 mg 6-hourly or 200 mg/24 h; surgery indications as in the
   UK 2011 guideline (severely reduced acuity, persistent or worsening field defect, falling consciousness).
7. India block: Zargar et al 2005 Kashmir survey, about 3.1% of parous women aged 20 and over (check the exact
   figure and denominator); Russell's viper hypopituitarism named in the MoHFW 2016 snakebite STG (confirm it is
   mentioned there; otherwise cite an Indian or Sri Lankan case series).
8. Sick-day rule wording (double, triple for high fever; 100 mg IM) against the Society for Endocrinology
   emergency card.
9. Levothyroxine about 1.6 µg/kg; FT4 target upper half of normal (ES 2016).

### Reviewer (15 Dec 2026)
- Confirmed: ES 2016 (Fleseriu) morning cortisol <3 / >15 µg/dL, GH deficiency assumed with ≥3 other deficits and low IGF-1, FT4 upper half, levothyroxine ~1.6 µg/kg, hydrocortisone 15-20 mg; UK 2011 apoplexy steroid dosing and surgical indications; Synacthen falsely normal early after acute ACTH loss; consistent with adrenal-insufficiency and lytes-hyponatraemia.
- Fixed: Zargar et al Fertil Steril 2005;84:523-8 reports about 3% of women over 20 (not "who had given birth"). Snakebite source corrected to NCDC/MoHFW STG Management of Snake Bite, August 2017, which lists pituitary insufficiency after Russell's viper bite as a long-term sequela.
