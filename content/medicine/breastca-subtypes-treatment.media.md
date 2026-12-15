# Media plan: breast cancer subtypes and treatment (Harrison's 21e ch. 79, topic 2 of 2)

1 picture placed, no video, 1 active lesson (`b-bct-lesson`, the chapter's only lesson: a HER2-positive cancer from
the biopsy report to the plan after surgery).

- `h-bct-path`: one picture. After `b-bct-types`: mammograms and MRI of invasive lobular carcinoma, the "shrinking
  breast" with no discrete mass (kind: scan). Teaches why lobular cancer hides on mammography and how MRI shows its
  extent. A HER2 IHC 3+ slide was wanted too; none with a usable licence found within the cap.
- `h-bct-local`: none. Surgery and radiotherapy are decisions, not sights.
- `h-bct-systemic`: none; the active lesson carries the section.
- `h-bct-met`: none. Drug sequences; a picture would be decorative.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| breastca-lobular-shrinking-breast | https://pmc-oa-opendata.s3.amazonaws.com/PMC13630900.1/10434_2026_20368_Fig3_HTML.webp | Invasive lobular carcinoma on mammography and MRI: the shrinking breast (Figure 3) | Imaging: Ann Surg Oncol 2026;33(11):9933-43, CC BY 4.0, via PMC | cef2d796e3d5121395636c34f0f0d707e962bc1916c02266a00d241680523aff |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 79; `source.pages` 611 to 625. Guidelines cited by name only.
- Tuning: 4 sections, 39 blocks, 7 questions (1, 2, 2, 2), 17 cards, 1 picture, 1 lesson (5 steps).
- Risk, screening, triple assessment and staging are in `breastca-risk-screening`.

## Verify

1. Ductal NST about 75%, lobular about 10%.
2. ER-positive at 1% or more; ER-low 1 to 10% (ASCO/CAP 2020). HER2 definitions (ASCO/CAP 2023).
3. TNBC in India "a quarter to a third" (Sandhu meta-analysis; check citation and figure).
4. ICMR consensus document for management of breast cancer: year (2016 assumed).
5. FAST-Forward 26 Gy/5 fractions; 40 Gy/15 fractions; PMRT indications.
6. TAILORx: over 50, RS 25 or less, no chemo benefit. monarchE 2 years abemaciclib; NATALEE 3 years ribociclib.
7. KATHERINE T-DM1 14 cycles; KEYNOTE-522; CREATE-X; OlympiA 1 year.
8. First trastuzumab biosimilar approved in India in 2013 (India block and lesson both say 2013; check CDSCO date); trastuzumab in NLEM 2022; PM-JAY package cover.
9. FinHer 9-week trastuzumab (Joensuu NEJM 2006); its use in India where a year is unaffordable.
10. Badwe Lancet Oncol 2015;16:1380-8; "about 1 in 10 present with metastases" in India.
11. Ribociclib OS benefit (MONALEESA-2/3/7); trastuzumab in pregnancy causes oligohydramnios.
12. Male breast cancer about 1%; nearly all ER-positive; tamoxifen preferred.

## Review (reviewer agent, 15 Dec 2026)

Confirmed: 1, 2 (ASCO/CAP 2020 ER-low; 2023 HER2), 5 (FAST-Forward 26 Gy/5), 6 (TAILORx; monarchE 2 y; NATALEE
3 y), 7 (KATHERINE 14 cycles, HR about 0.50; KEYNOTE-522; CREATE-X; OlympiA 1 y), 9 (FinHer NEJM 2006),
10 (Badwe Lancet Oncol 2015;16:1380-8), 11, 12; Loibl Ann Oncol 2023 ESMO pregnancy consensus.

Fixed:
- 3: Sandhu meta-analysis is J Glob Oncol 2016;2:412-21 (pooled TNBC about 27%), not South Asian J Cancer.
  A later IHC-heterogeneity critique (J Glob Oncol 2017) suggests the true rate may be lower; wording kept as a range.
- CDK4/6: NATALEE also enrolled stage II node-negative high-risk disease; text and table said node-positive only.

Still uncertain: 4 (ICMR breast consensus year 2016, widely cited, not confirmed on the ICMR page);
8 (first biosimilar: DCGI approval late 2013, launch 2014).
