# Media plan: hypothyroidism, causes, tests, levothyroxine and myxoedema coma (ch. 383, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, and the chapter's one active lesson (`b-hy-lesson`: myxoedema coma, the first hour: sorting coma
features from precipitants, hydrocortisone with IV levothyroxine, passive rewarming, choice of fluid).

- `h-hy-causes`: one picture.
  1. `b-hy-hashi-image`, after `b-hy-hashi`: H&E of Hashimoto thyroiditis with a lymphoid germinal centre and Hurthle
     cells (kind micrograph). Teaches what "lymphocytic thyroiditis" means on a slide, a favourite pathology question.
- `h-hy-dx`: none. Symptoms and tests are best as text, a table and an algorithm; a photo of facial myxoedema would
  show a face.
- `h-hy-rx`: none. Dosing and targets are numbers.
- `h-hy-coma`: none. The active lesson teaches the sequence; there is no image that shows coma usefully.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| hypothy-hashimoto-germinal-centre-he | https://pmc-oa-opendata.s3.amazonaws.com/PMC13814638.1/gr4.webp | Hashimoto thyroiditis, lymphoid germinal centre and Hurthle cells on H&E (Figure 4) | Micrograph: Acad Pathol 2026;13(4):100306, CC BY 4.0, via PMC | ad168889024021ae45633e8adbe87a0b729bd5de7552c89f18317362d0e2cf47 |

1600 × 1094 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". No face or brand.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 383; `source.pages` 2933 to 2937. No block-level pages, figures or quotations.
- Scope: hypothyroidism only. Thyroiditis as a cause of thyrotoxicosis sits in `thyrotox-causes-diagnosis`.
- Tuning: 4 sections, 41 blocks, 10 questions (2, 3, 3, 2), 16 cards, 1 lesson (4 steps, 5 minutes).

## Verify

1. Unnikrishnan AG et al, Indian J Endocrinol Metab 2013;17:647-52: 5,376 adults, hypothyroidism 10.95% (3.47%
   undiagnosed, "a third"), subclinical 8.02%, TPO positive 21.85%, women about three times men (15.86 vs 5.02%).
2. NIDDCP: NGCP 1962, renamed 1992; iodine 30 ppm at manufacture, 15 ppm at consumer; NFHS-5 iodised salt use.
3. ICMR newborn screening study (Indian J Pediatr 2018;85:935-40): congenital hypothyroidism about 1 in 1,100. Confirm
   the figure and the citation.
4. MoHFW national guideline for hypothyroidism screening in pregnancy (2014): universal TSH at first visit.
   Dhanwal DK et al 2013 (Indian J Endocrinol Metab 17:281-4): 13.13% first-trimester hypothyroidism ("one in eight").
5. ATA 2014: myxoedema coma IV T4 200 to 400 µg load then 50 to 100 µg daily; hydrocortisone dose; T3 optional.
6. Myxoedema coma mortality 20 to 40% (series vary; Harrison may print a different figure).
7. ATA 2017: TSH upper limit 4.0 when no local range; 20 to 30% dose increase; treatment thresholds for SCH in pregnancy.
8. TRUST (Stott, NEJM 2017): age 65 and over, no benefit. ETA 2013 thresholds for over-70s.
9. Lithium hypothyroidism frequency ("a few per cent to a fifth"); TPO antibodies "about 90% or more" in Hashimoto;
   progression about 4% a year with TPO antibodies (Whickham).
10. Congenital hypothyroidism dose 10 to 15 µg/kg/day.

### Reviewer check (15 Dec 2026)

- Confirmed: Unnikrishnan 2013 figures and citation; NIDDCP dates and 30/15 ppm; ICMR CH study (Indian J Pediatr
  2018;85:935-40, about 1 in 1,130); MoHFW 2014 universal screening; Dhanwal 2013 (13.13%); ATA 2014 myxoedema coma
  doses (IV T4 200 to 400 µg then 50 to 100 µg; stress-dose hydrocortisone); TRUST (65 and over, no benefit); CH dose
  10 to 15 µg/kg; Whickham about 4% a year; TPO antibodies in about 90%.
- Fixed: ATA 2017 pregnancy guideline is superseded by the ATA 2026 guideline (Korevaar, Leung et al, Thyroid 2026).
  Subclinical hypothyroidism in pregnancy no longer treated by TPO status: confirm on repeat, offer low-dose LT4
  (25 to 75 µg) if found in the first trimester. TSH 4.0 default upper limit kept (first half of pregnancy). ATA 2026
  advises case-finding, not universal screening. Dose increase made consistent at 20 to 30% (was 25 to 30% in two places).
- Still uncertain: exact ATA 2026 TSH cut-off for treating first-trimester subclinical disease (secondary summaries
  vary; none stated in the note). Myxoedema coma mortality range is series-dependent.
