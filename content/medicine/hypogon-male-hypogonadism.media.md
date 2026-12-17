# Media plan: male hypogonadism, Klinefelter syndrome and gynaecomastia (ch. 391, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, no active lesson (the chapter has one topic; the step-by-step work-up is carried by the algorithm
`b-hg-algo`).

- `h-hg-diagnose`: none. The axis and SHBG are concepts and a table; a hormone-curve figure would repeat the text.
- `h-hg-causes`: none. A Klinefelter karyotype or a body-habitus photo was not taken: karyotype images teach little
  beyond "47,XXY", and habitus photos found showed faces.
- `h-hg-treat`: none. Preparations and monitoring are a table and a list.
- `h-hg-gyn`: one picture.
  1. `b-hg-gyn-image`, after `b-hg-gyn-what`: front view of bilateral gynaecomastia in an adult man (kind photo).
     Teaches what true glandular enlargement looks like around the areola. No face, no brand visible.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| gynaecomastia-bilateral-anterior | https://pmc-oa-opendata.s3.amazonaws.com/PMC10292151.1/cureus-0015-00000039286-i01.jpg | Bilateral gynaecomastia, anterior view (Figure 1) | Photo: Cureus 2023;15(5):e39286, CC BY 4.0, via PMC | 82515a4999c48feb54d8d0b46ec3063fb11fc0e68d114916c2210d0b887fec5d |

750 × 461 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Source caption: "Anterior view of
both breasts." The case report is gynaecomastia as the first sign of Graves disease in an elderly man.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 391; `source.pages` 3006 to 3026 (whole chapter). One topic for the chapter, as
  the run's task set. No block-level pages, figures or quotations. Testicular cancer, erectile dysfunction (ch. 397)
  and male infertility treatment detail (ch. 396 `infert-` note) are not taught here.
- Tuning: 4 sections, 38 blocks, 7 questions (2, 2, 2, 1), 15 cards (4, 5, 3, 3), 1 picture.

## Verify

1. Harmonised lower limit of total testosterone 264 ng/dL (9.2 nmol/L), CDC-standardised (ES 2018, Travison 2017).
2. ES 2018 contraindications: haematocrit above 50% at baseline; stop above 54%; MI or stroke within 6 months;
   PSA above 4 (above 3 at high risk) needing urology first; MRI threshold testosterone below 150 ng/dL.
3. PSA monitoring ages (55 to 69; 40 to 69 at high risk) and referral thresholds (rise more than 1.4 ng/mL in 12
   months; confirmed above 4 ng/mL).
4. Klinefelter prevalence "about 1 in 600 to 700 male births"; testes "usually under 4 mL".
5. Testosterone undecanoate long-acting IM schedule (1000 mg at 0 and 6 weeks then every 10 to 14 weeks; the US
   label is 750 mg) and enanthate 75 to 100 mg weekly or 150 to 200 mg every 2 weeks.
6. TRAVERSE: 5,246 men aged 45 to 80; MACE non-inferior; more AF, AKI and PE; fracture sub-study (Snyder, NEJM
   2024) more fractures.
7. India block: testosterone and anabolic steroids listed under Schedule H; NADA India as a source line.
8. Pubertal gynaecomastia settling "within about two years"; tamoxifen for prevention with antiandrogens.

## Review (reviewer agent, 17 Dec 2026)

Fixed: baseline haematocrit "above 50%" removed (ES 2018 says only "elevated haematocrit"; no number found), in the
contraindication block and card; TRAVERSE block now adds the FDA's 28 Feb 2025 class-wide change (boxed CV warning
removed, blood-pressure warning added). Picture re-downloaded: sha256 matches, licence JSON "CC BY", chest only, no
face or brand; alt and caption match what is visible.

Verify list, checked:
1. Confirmed: 264 ng/dL (9.2 nmol/L) 2.5th centile, harmonised (ES 2018 slide set).
2. Confirmed: stop above 54%, check at baseline, 3 to 6 months, yearly. MI or stroke in 6 months, PSA thresholds,
   MRI below 150 ng/dL: consistent with ES 2018 full text (not re-read line by line). Baseline 50%: removed.
3. Confirmed: PSA 55 to 69 (40 to 69 high risk), baseline and 3 to 12 months; refer if rise above 1.4 ng/mL in 12
   months, confirmed above 4, abnormal DRE (endocrine.org guideline page).
4. Kept (1 in 500 to 1,000 in most sources; 1 in 600 within range). Testes under 4 mL: EAA 2021 wording, kept.
5. Kept: ES 2018 doses; undecanoate 1000 mg EU schedule.
6. Confirmed: TRAVERSE 5,246 men, 45 to 80; more AF, AKI, PE; Snyder NEJM 2024 more fractures.
7. Kept as written (Schedule H; NADA as a source line).
8. Kept.
Still uncertain: HHS asked in June 2026 for further label changes (age-related hypogonadism, prostate cancer limited
to metastatic disease); not final, so not taught.
Sources: fda.gov "FDA issues class-wide labeling changes for testosterone products" (2025); Urology Times 19 Jun 2026;
endocrine.org testosterone guideline page and 2018 slide set.
