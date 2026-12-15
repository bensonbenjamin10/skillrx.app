# Media plan: adrenal incidentaloma and congenital adrenal hyperplasia (ch. 386, topic 4 of 4)

One line per level-1 section: what media it has, or none and why. 2 pictures placed, no video, no lesson.

- `h-ic-mass`: two pictures.
  1. `b-ic-hu-image`, after `b-ic-hu`: unenhanced CT with a region of interest on a small left adrenal adenoma
     reading about minus 13 HU (kind scan). Teaches the 10 HU rule. The other three panels measure liver and spleen;
     the caption says so.
  2. `b-ic-acc-image`, after `b-ic-myelo`: contrast CT of an 8 cm heterogeneous left adrenocortical carcinoma
     (kind scan). Teaches the worrying features by contrast with picture 1. Photographed film; readable.
- `h-ic-hormones`: none. Tests are a list.
- `h-ic-cah`: none. Ambiguous genitalia photographs are not used (consent and dignity); the enzyme table and the
  mnemonic carry the teaching.
- `h-ic-cahtx`: none.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| adrenal-adenoma-ct-hu | https://pmc-oa-opendata.s3.amazonaws.com/PMC13706875.1/medicina-62-02010-g002.webp | Unenhanced CT: attenuation of a left adrenal adenoma measured with a region of interest (Figure 2) | CT: Medicina (Kaunas) 2026;62(10):2010, CC BY 4.0, via PMC | f496c45d8039912688826458707a69f81f4e6bd18bc9762b5d97c5e47f4614cb |
| adrenal-carcinoma-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13693399.1/CCR3-14-e73740-g005.webp | Contrast-enhanced CT: large heterogeneous left adrenal mass, adrenocortical carcinoma (Figure 2) | CT: Clin Case Rep 2026;14(11):e73740, CC BY 4.0, via PMC | 70cd7537f44a55692f768c2d4ceffcb010eed730fcf07787406c3c000c062e58 |

1600 × 1378 px and 992 × 892 px. Licences checked in the PMC open-data JSON: `license_code` "CC BY" for both.
Picture 2's article reports adrenocortical carcinoma (Weiss score 6) on histology of the resected mass.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 386; `source.pages` 2955 to 2975. No block-level pages, figures or quotations.
- Pheochromocytoma itself belongs to ch. 387; here only "measure metanephrines, do not biopsy first".
- Tuning: 4 sections, 33 blocks, 7 questions (2, 2, 2, 1), 17 cards (5, 3, 5, 4), 2 pictures.

## Verify

1. ESE 2023: homogeneous mass of 10 HU or less needs no further imaging regardless of size; metanephrines can be
   omitted at 10 HU or less; MACS = post-DST cortisol above 50 nmol/L without overt Cushing signs; no follow-up
   imaging or hormones for benign non-functioning masses; growth threshold (5 mm and 20%) for suspicion.
2. Adrenocortical carcinoma incidence about 1 per million per year (some sources 0.7 to 2).
3. CAH: salt-wasting about three quarters of classic cases; crisis at 1 to 3 weeks; ACTH-stimulated 17-OHP above
   about 10 ng/mL diagnostic of non-classic (ES 2018); hydrocortisone 10 to 15 mg/m²/day in children.
4. Crinecerfont FDA approval December 2024 (age 4 and over), adjunct to glucocorticoid.
5. India block: ICMR multicentre newborn screening study (Indian J Pediatr 2018) CAH incidence about 1 in 5,000 to
   6,000 (reported figure near 1 in 5,762): confirm.
6. Mnemonic "1 and 7 at the start, 1 and 1 at the end" is our own wording of a common teaching aid.

### Reviewer (15 Dec 2026)

- Confirmed (ESE/ENSAT 2023 slides): 10 HU or less homogeneous, no further imaging; indeterminate small masses,
  extra imaging or repeat at 12 months; growth over 20% and at least 5 mm suggests resection; MACS cut-off 50 nmol/L;
  no repeat hormones if initially normal.
- Confirmed: ICMR Task Force, Indian J Pediatr 2018: CAH 1 in 5,762.
- Fixed: "adenomas do not turn into carcinomas" softened to "almost never".
