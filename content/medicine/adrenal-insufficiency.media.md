# Media plan: adrenal insufficiency and adrenal crisis (ch. 386, topic 3 of 4)

One line per level-1 section: what media it has, or none and why. No picture placed, no video, one active lesson
(the chapter's only lesson).

- `h-ai-causes`: none. Causes are a table.
- `h-ai-dx`: two pictures (picture pass, 18 Dec 2026). `b-ai-palm-image` after `b-ai-clin`: palms with dark
  palmar and finger creases on dark skin (Cureus 2026, CC BY 4.0), no face. `b-ai-tb-ct-image` after `b-ai-cause`:
  axial and coronal contrast CT of bilaterally enlarged adrenals with rim enhancement in probable adrenal TB (IDCases
  2026, CC BY-NC 4.0, so licence agreement, LEGAL-PENDING); 748 px wide, arrows readable. Earlier rejects stand
  (PMC13561135 shows the lower face; PMC13311310 600 px; PMC12676967 panels too small).
- `h-ai-crisis`: active lesson `b-ai-lesson` (4 steps, 5 min): a farmer with old TB in shock; treat first, the
  first-hour order, hyperkalaemia, and discharge needs. Crisis care is a sequence of decisions made before results
  are back, which doing teaches better than reading.
- `h-ai-tx`: none. Doses and the taper are lists and a table.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| addison-palmar-crease-pigmentation | https://pmc-oa-opendata.s3.amazonaws.com/PMC13722618.1/cureus-0018-00000117262-i01.webp | Hyperpigmentation of palmar and digital creases in Addison disease (Figure 1) | Photo: Cureus 2026;18(9):e117262, CC BY 4.0, via PMC | 603e4298b6f89085f1bc13a1c4fc0ee7788779f9c4b8aea38586ac2a4fe9fe23 |
| adrenal-tb-bilateral-enlarged-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13448186.1/gr2.jpg | Bilateral enlarged adrenal glands with rim enhancement in adrenal tuberculosis, CT (Figure 2) | CT: IDCases 2026;45:e02708, CC BY-NC 4.0, via PMC (licence agreement, LEGAL-PENDING) | 47bf954177e2ac19fdd3db411a9b0952c085c1bd0c161c059f724f9a79c4662f |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 386; `source.pages` 2955 to 2975. No block-level pages, figures or quotations.
- Tuning: 4 sections, 32 blocks, 7 questions (1, 2, 1, 3), 16 cards (4, 4, 3, 5), 1 lesson with 4 steps.

## Verify

1. Crisis: hydrocortisone 100 mg IV/IM, then 200 mg per 24 hours; saline 1 L in the first hour (ES 2016).
2. Synacthen peak cut-off: 18 µg/dL (500 nmol/L) older assays, about 14 to 15 µg/dL newer (Roche Gen II, LC-MS/MS).
   8 am cortisol below 5 µg/dL (140 nmol/L) suggestive; above about 15 µg/dL makes it unlikely (assay dependent).
3. Replacement: hydrocortisone 15 to 25 mg/day; prednisolone 3 to 5 mg; fludrocortisone 50 to 100 µg.
4. Sick-day: double for fever, triple at 39°C or more (some sources say 38°C double, 39°C triple).
5. ESE/ES 2024 glucocorticoid-induced AI: no taper needed under 3 to 4 weeks; morning cortisol thresholds 300 and
   150 nmol/L; no routine testing while on supraphysiological doses.
6. India block sources: INDEX-TB guidelines (ICMR 2016) and Kumar N et al, Abdom Imaging 2003 (adrenal
   histoplasmosis, nine cases): confirm both citations and that INDEX-TB covers adrenal TB; if not, replace with an
   Indian adrenal TB series. Histoplasmosis "endemic in the Gangetic plains" stated generally.
7. Rifampicin: hydrocortisone "commonly doubled".

### Reviewer (15 Dec 2026)

- INDEX-TB (Sharma et al, IJMR 2017) does not cover adrenal TB: source replaced with the Madurai series (Indian J
  Endocrinol Metab 2022;26(1):50-54, 36 patients, TB about 13%). Text softened: TB "an important cause", autoimmune
  now leads in some recent Indian series.
- Confirmed: Kumar et al, Abdom Imaging 2003, adrenal histoplasmosis, nine cases.
- Crisis doses, Synacthen cut-offs, replacement doses, ESE/ES 2024 thresholds (300 and 150 nmol/L) match the guidelines.
