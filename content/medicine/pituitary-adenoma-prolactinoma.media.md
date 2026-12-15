# Media plan: pituitary adenomas, mass effects, incidentalomas and prolactinoma (ch. 380, topic 1 of 2)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, 1 active lesson (the chapter's only lesson; `pituitary-acromegaly-cushing` has none).

- `h-pa-mass`: one picture.
  1. `b-pa-mri`, after `b-pa-effects`: contrast T1 MRI of a 2.2 cm macroadenoma, sagittal and coronal, arrowed,
     growing up toward the chiasm (kind scan). Teaches size and upward extension, which the field-loss text
     describes. A visual-field chart showing bitemporal hemianopia would also teach; not found in the time cap.
- `h-pa-nfpa`: none. The incidentaloma path is the algorithm `b-pa-algo`.
- `h-pa-prl`: none. Causes and assay traps are words; a dilution diagram would be decorative.
- `h-pa-prl-tx`: active lesson `b-pa-lesson` (work up a high prolactin in order; sort four masses into prolactinoma
  or stalk effect, including a hook effect; first treatment).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| pituitary-macroadenoma-mri-sag-cor | https://pmc-oa-opendata.s3.amazonaws.com/PMC13237556.1/luag129f1.jpg | Postcontrast T1 MRI: homogeneously enhancing 2.2 cm sellar mass, midsagittal and coronal planes (Figure 1) | MRI: JCEM Case Rep 2026;4(7):luag129, CC BY 4.0, via PMC | 7c4ce1683e87a128c3c56dddf8b65f4e0f20d63516f8b466f09797b36bd42350 |

742 × 269 px (long side above 640). Licence checked in the PMC open-data JSON: `license_code` "CC BY". Source
caption: "Postcontrast T1 magnetic resonance imaging demonstrating a homogenously enhancing sellar mass measuring
2.2 × 2.7 × 2.0 cm in the midsagittal (A) and coronal (B) planes." The tumour in the source was plurihormonal; the
caption here uses it only to show a macroadenoma's size and upward growth.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 380; `source.pages` 2902 to 2917 (whole chapter). Two topics for 16 pages: this
  one (masses, non-functioning adenomas, prolactinoma) and `pituitary-acromegaly-cushing`.
- Tuning: 4 sections, 31 blocks, 7 questions (2, 2, 1, 2), 16 cards (4, 3, 5, 4), 1 picture, 1 lesson (4 steps,
  6 min).

## Verify

1. Shares by type (prolactinoma 40 to 50%, non-functioning 30 to 40%, somatotroph 10 to 15%, corticotroph 5 to 10%,
   thyrotroph under 1%); incidental lesions in about 10% of MRIs; clinically relevant about 1 in 1,000.
2. Incidentaloma MRI intervals (ES 2011): macro 6 months, micro 12 months.
3. Prolactin thresholds: above about 250 ng/mL usually prolactinoma; above 500 usually macroprolactinoma; stalk
   effect usually under about 100 ng/mL (Pituitary Society 2023 wording).
4. Pituitary Society 2023: surgery as a first-line option for microprolactinoma or well-circumscribed macroadenoma;
   cabergoline start dose 0.25 to 0.5 mg weekly or twice weekly; echo advice by dose; withdrawal after 2 years.
5. Pregnancy: micro growth under about 3%; macro risk; fields each trimester.
6. India block: Indian reports of levosulpiride-induced hyperprolactinaemia (find a specific citation, e.g. Indian
   J Endocrinol Metab or JAPI, or remove the source line); cabergoline generic cost.
7. Resistance definition kept general ("several months at usual doses"); temozolomide first-line for aggressive
   tumours (ESE 2018).

### Reviewer (15 Dec 2026)
- Confirmed: prolactin >250 ng/mL usually prolactinoma, >500 macroprolactinoma; Pituitary Society 2023 (Petersenn) surgery as a first-line option for micro or well-circumscribed macro in expert centres; withdrawal after ≥2 years; micro growth in pregnancy under ~3%; incidentaloma MRI at 6 / 12 months (ES 2011); temozolomide first-line for aggressive tumours (ESE 2018).
- Fixed: vague India source replaced with Kuchay MS, Mithal A. Indian J Endocrinol Metab 2017;21(2):355-8 (levosulpiride and prolactin).
- Uncertain: adenoma type shares vary widely between series; kept as approximate ranges.
