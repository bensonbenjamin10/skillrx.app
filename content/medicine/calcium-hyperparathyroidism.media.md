# Media plan: primary hyperparathyroidism and other parathyroid excess (ch. 410, topic 2 of 3)

One line per level-1 section: the media it has, or none and why. 1 picture placed, no lesson (chapter 410's lesson is
in calcium-hypercalcaemia).

- `h-hpt-disease`: wanted, not placed: hand X-ray with subperiosteal resorption of the middle phalanges, or a brown
  tumour. Europe PMC searches for brown tumour returned 500 errors on 15 Dec; one composite (PMC13788756) was too busy
  to teach. Search again.
- `h-hpt-diagnosis`: one picture placed after `b-hpt-localise-trap`: dual-phase 99mTc-sestamibi scan with a left
  inferior adenoma retaining tracer on the delayed image (`b-hpt-mibi-image`). Teaches what "localisation" looks like
  and why delayed images matter.
- `h-hpt-treat`: none. Criteria are a list; surgery images would be decorative.
- `h-hpt-special`: none. Syndromes and types are tables.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| parathyroid-sestamibi-dual-phase | https://pmc-oa-opendata.s3.amazonaws.com/PMC13860060.1/jcm-15-09541-g001.webp | Dual-phase 99mTc-sestamibi scan showing a left inferior parathyroid adenoma (Figure 1) | Scan: J Clin Med 2026;15(23):9541, CC BY 4.0, via PMC | e60e620eb1b40e5dc45d8d2aaf199d4d6721725770c28f1bc7219110f4b624f2 |

Licence checked from PMC13860060.1.json: `license_code` "CC BY". 1600 x 675 px. No faces or brand names.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 410; `source.pages` is the whole chapter, 3169 to 3190. No block-level pages.
- Tuning: 4 sections, 34 blocks, 8 questions (1, 2, 3, 2 per section), 17 cards (4, 4, 5, 4), 1 picture, 0 lessons.
- Cross-references in text: calcium-hypercalcaemia (FHH), calcium-hypocalcaemia, ckd-complications (CKD-MBD).

## Verify

1. Shares: single adenoma 80 to 85%, hyperplasia 10 to 15%, carcinoma under 1%.
2. Fifth International Workshop 2022 (Bilezikian JP et al, J Bone Miner Res 2022;37:2293-2314) surgical criteria as
   listed in `b-hpt-criteria`, including urine calcium 250 (women) / 300 (men) mg/day and age under 50.
3. Workshop 25(OH)D target "at least 30 ng/mL" (some statements say 20 to 30); genetic testing age threshold (under
   30 or 35).
4. Normocalcaemic PHPT exclusions as listed.
5. Intra-operative PTH: more than 50% fall within 10 minutes (Miami criterion).
6. Surveillance intervals (calcium and eGFR yearly; DXA every 1 to 2 years).
7. MEN1 parathyroid penetrance about 90% or more; MEN2A about 20 to 30%; MEN4 and HPT-JT details.
8. Indian PHPT Registry: findings stated qualitatively (younger, symptomatic, stones and bone disease, larger adenomas,
   vitamin D deficiency, pancreatitis and brown tumours seen). Confirm the registry's lead publication (Bhadada SK et
   al, PGIMER) and whether any number should be added.
9. AAES 2016 guideline name on the trust line.

## Review (reviewer agent, 15 Dec 2026)

- Confirmed: items 1, 2, 4 to 7, 9. Fifth Workshop 2022 (Bilezikian JP et al, JBMR 2022;37:2293) criteria as listed.
- Item 3 fixed: workshop 25(OH)D target 30 ng/mL confirmed; genetic testing age changed to "under 30" (ESE concise
  summary of the workshop).
- Item 8 fixed: lead publication is Bhadada SK, Arya AK, Mukhopadhyay S et al. Primary hyperparathyroidism: insights
  from the Indian PHPT registry. J Bone Miner Metab 2018;36:238-245. Added numbers: 464 patients, mean age 41, about 95%
  symptomatic, bone disease over half, stones 31%, pancreatitis 12%.
- Consistent with ckd-complications (tertiary HPT, FGF-23 sequence).
