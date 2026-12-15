# Media plan: Cushing syndrome, causes, tests and treatment (ch. 386, topic 1 of 4)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, no lesson (the chapter's lesson is adrenal crisis in `adrenal-insufficiency`).

- `h-cs-causes`: one picture.
  1. `b-cs-striae-image`, after `b-cs-who`: wide violaceous striae on the inner thigh after six months of topical
     clobetasol (kind photo). Teaches the discriminating sign, and fits the India block on topical steroid misuse.
     No face, no brand visible. Moon-face and buffalo-hump photographs were rejected (identifiable faces).
- `h-cs-tests`: none. Screening tests and their pitfalls are a table; nothing to see.
- `h-cs-source`: none. A pituitary MRI microadenoma or a sinus-sampling diagram was not found with a clear open
  licence in the time cap; the algorithm `b-cs-algo` carries the sequence.
- `h-cs-treat`: none. Drug options are a table.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| cushing-striae-thigh-topical | https://pmc-oa-opendata.s3.amazonaws.com/PMC13718705.1/cureus-0018-00000117155-i04.webp | Violaceous striae on the inner thigh after six months of topical clobetasol (Figure 4) | Photo: Cureus 2026;18(9):e117155, CC BY 4.0, via PMC | 60cf4b48cfad468db035582bad2fc36cef1ca237db1fd3282b56cd2533046b42 |

1600 × 1235 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Source caption: "Extensive
violaceous striae affecting left inner thigh after six months of topical clobetasol treatment."

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 386; `source.pages` 2955 to 2975 (whole chapter). No block-level pages, figures or
  quotations. Scope: Cushing syndrome. Incidentaloma and MACS in `adrenal-incidentaloma-cah`; adrenal insufficiency
  after cure in `adrenal-insufficiency`.
- Tuning: 4 sections, 37 blocks, 7 questions (1, 2, 2, 2), 16 cards (5, 3, 4, 4), 1 picture.

## Verify

1. Shares of endogenous causes: Cushing disease about 70%, ectopic ACTH and adrenal adenoma each about 10 to 15%,
   carcinoma under 5%.
2. 1 mg DST cut-off 1.8 µg/dL (50 nmol/L); UFC more than 3 to 4 times ULN strongly suggestive (ES 2008).
3. ACTH cut-offs: below about 10 pg/mL suppressed, above about 20 pg/mL ACTH-dependent (ES 2008, 2021 consensus).
4. Pituitary Society 2021: adenoma 10 mm or more with concordant tests may go straight to surgery; 6 to 9 mm
   equivocal; BIPSS ratio 2 basal, 3 after stimulation.
5. Drug list: osilodrostat and levoketoconazole availability in India not stated; ketoconazole hepatotoxicity.
6. India block: CDSCO notification bringing topical corticosteroids under Schedule H (2018): confirm year and
   wording; ITATSA (IADVL task force) confirmed as a real body. Dexamethasone in unlabelled herbal/ayurvedic powders
   stated generally, no figure.
7. Pneumocystis prophylaxis in severe hypercortisolism stated as "consider".

### Reviewer (15 Dec 2026)

- Confirmed: Pituitary Society 2021 (Fleseriu, PMC8743006): 10 mm or more with concordant tests, no IPSS needed; 6 to 9 mm,
  most experts advise IPSS (text and algorithm now say so; branch changed to "under 10 mm"); under 6 mm, IPSS for all;
  gradient 2 basal, 3 stimulated. DST 1.8 µg/dL, UFC, ACTH cut-offs per ES 2008.
- Confirmed: MoHFW Drugs and Cosmetics (Second Amendment) Rules, 23 Mar 2018, moved 14 topical steroids to Schedule H
  (source line reworded; clobetasol is not among the 14, and the text does not claim it).
- Fixed: UFC false positive "incomplete collection overcounted" to "collection over more than 24 hours"; exogenous row
  now notes prednisolone cross-reacts in cortisol assays.
- Not verified, left general: Pneumocystis "consider" (not in the 2021 consensus text read).
