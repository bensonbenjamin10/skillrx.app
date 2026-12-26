# Media plan: Puberty too early or too late, and the gonads

- `h-pbt-norm`: none. The order and age limits are tables; pictures of Tanner stages are not used in this set.
- `h-pbt-early`: none. The work-up is an algorithm, causes are tables.
- `h-pbt-late`: none. FSH split and hormone doses are tables.
- `h-pbt-gonad`: none. Two karyotypes side by side are a table.

## Coverage map

- Disorders of pubertal development (600): `b-pbt-when`, `b-pbt-kinds` to `b-pbt-size`, `b-pbt-lateint` to `b-pbt-induce`
- Physiology of puberty (599): `b-pbt-axis`, `b-pbt-adren`, `b-pbt-order`, `b-pbt-orch`
- Hormones of the hypothalamus and pituitary (594): `b-pbt-axis` for the gonadal axis; growth hormone is in growth-assessment-short-stature, TSH in hypothyroid-thyroid, ACTH in cah-dsd-adrenal
- Hyperpituitarism (598): `b-pbt-hyper`
- Hypofunction of the testes (623): `b-pbt-fsh`, `b-pbt-cdgp`, `b-pbt-tk`, `b-pbt-kall`
- Pseudoprecocity from tumours of the testes (624): `b-pbt-testes`
- Gynaecomastia (625): `b-pbt-gyn`, `b-pbt-gynrx`
- Hypofunction of the ovaries (626): `b-pbt-fsh`, `b-pbt-induce`, `b-pbt-tk`
- Pseudoprecocity from lesions of the ovary (627): `b-pbt-girlper`
- Development and function of the gonads (622): `b-pbt-axis`; sex differentiation in cah-dsd-adrenal
- Left out: growth hormone doses in Turner syndrome (growth-assessment-short-stature); adult sex hormone care

## Verify

Confirmed while building:
- Age limits, MRI in all boys, 5-year limits, LH above 5 to 8 IU/L after GnRH, variants need no drug, judicious GnRH analogue, periods return in months to 2 years, oral testosterone harms the liver (IAP puberty STG 2022).
- Indian boys: testes of 4 mL at a median of 10.41 years, pubic hair at 13.60 (PMC5434729).
- Brain lesions: 16.8% of girls under 6 against 0.2% of older girls (PMC13447138). Basal LH 0.3 IU/L (PMC13498482, PMC13816823).
- Leuprolide and triptorelin 3.75 mg monthly, leuprolide 11.25 mg 3-monthly (PMC7233750); US label steps agree with content/gynaecology/paedgyn-puberty-disorders. Stopping ages: PMC13845347.
- Peripheral early puberty in India, letrozole 2.5 mg a day (PMC12521779).
- Testosterone 50 mg monthly for 3 to 6 months, at most 100 mg; 25 to 50 mg start in permanent lack, rise of 50 mg each 6 to 12 months, adult 150 to 200 mg every 2 weeks (PMC9073269).
- Turner: oestradiol from 11 to 12 years over 2 to 4 years, progesterone 200 mg for 10 to 12 days (PMC11759048). First oestradiol doses agree with the gynaecology note. Klinefelter 1 in 600 (PMC12538116).
- Gynaecomastia: up to 70%, gone in 75 to 90% within 1 to 2 years, tamoxifen 20 mg for 3 to 6 months if recent (PMC13627163).

Reviewer (26 Dec 2026):
- Confirmed: testis over 2.5 cm long as 4 mL (PMC12189176); constitutional delay starts by 18 (PMC12668195).
- Corrected: cabergoline start 0.25 mg twice weekly to 0.25 mg once a week, raised slowly, seldom above 2 mg a week (Pituitary Society consensus statement on prolactinomas, 2023, doi 10.1038/s41574-023-00886-5). Twice weekly was used in one 8-year-old (PMC13526606).
- Corrected: POCSO wording from "a girl under 18 with signs" to any child, on suspicion, as in urol-genital-child.
- Added: Tanner stage table `b-pbt-tanner`.
- UNCHECKED: bone age of 12 to 13 at the start of delayed puberty; breast disc over 4 cm as a reason to test; drug list for gynaecomastia; US leuprolide label steps; wording of the Tanner stages; the POCSO Act was not opened.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-bone-age-ahead-behind | https://pmc-oa-opendata.s3.amazonaws.com/PMC13661431.1/fmed-13-1962869-g002.webp | Left hand X-rays with bone age ahead of and behind true age (Figure 2) | X-ray: Front Med 2026;13:1962869, CC BY 4.0, via PMC | 078ac5ed7f121c793fa04f2d56dc85f324ffb7c1dd577d7cb6be352a74024c9c | after `b-pbt-kinds`: Advanced and delayed bone age side by side |
| paed-hypothalamic-hamartoma-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC12507540.1/fendo-16-1598734-g001.jpg | MRI of a hypothalamic hamartoma in an infant with precocious puberty (Figure 1) | MRI: Front Endocrinol 2025;16:1598734, CC BY 4.0, via PMC | 1582fceb454f38913658c3aecdb7c6bcbad62162e27a40b85ef7ddd1f131ae99 | after `b-pbt-algo`: The brain cause to look for in very early central puberty |
| paed-kallmann-olfactory-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13864400.1/fendo-17-2029435-g001.webp | MRI: absent olfactory bulbs in Kallmann syndrome (Figure 1) | MRI: Front Endocrinol 2026;17:2029435, CC BY 4.0, via PMC | bd28fbfa5ad20c46c32cb4ae9290fcf8d357ab93a8215ab7be63f767e9d07709 | after `b-pbt-kall`: Where to look on MRI for the olfactory bulbs |
