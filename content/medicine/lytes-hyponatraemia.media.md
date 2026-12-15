# Media plan: hyponatraemia, cause, SIADH and safe correction (topic 2 of 3)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, and the chapter's one active lesson (`b-hn-lesson`: severe symptomatic thiazide hyponatraemia, the
3% bolus, ODS risk sorting, the daily limit, and re-lowering after auto-correction).

- `h-hn-real`: none. Pseudohyponatraemia and the glucose correction are numbers; a lipaemic tube photo would add
  little over the text.
- `h-hn-cause`: none. The urine-first approach is an algorithm block, which teaches it interactively.
- `h-hn-siadh`: none. Criteria and causes are a list and table; a chest film of a lung mass would be decorative here.
- `h-hn-treat`: one picture.
  1. `b-hn-ods-image`, after `b-hn-ods`: axial T2 MRI with the trident-shaped central pontine lesion of osmotic
     demyelination (kind scan). Teaches what ODS looks like and that the outer pons is spared.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| lytes-ods-trident-pons-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13477632.1/cureus-0018-00000112757-i02.jpg | Osmotic demyelination syndrome, trident-shaped central pontine lesion on T2-weighted MRI (Figure 2) | MRI: Cureus 2026;18(7):e112757, CC BY 4.0, via PMC | 3160e14283ae829f6fff4cc1135b4f89e03c7db2442e21c6f754225685881b2a |

750 × 834 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". No face or brand.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 53; `source.pages` 338 to 355. No block-level pages, figures or quotations.
- Scope: hyponatraemia only. Volume physiology and hypovolaemia sit in `lytes-volume-water`.
- Tuning: 4 sections, 40 blocks, 9 questions (2, 3, 2, 2), 16 cards (4, 4, 3, 5), 1 lesson (4 steps, 5 minutes).

## Verify

1. European guideline 2014 (Spasovski et al): severity bands, 48-hour cut-off, symptom grades, 150 mL 3% over
   20 minutes up to three times, limits 10 then 8 mmol/L, urea 0.25 to 0.50 g/kg/day, recommendations against
   lithium, demeclocycline and vaptans in moderate/profound, re-lowering with 10 mL/kg electrolyte-free water over
   1 hour and desmopressin 2 µg IV not more often than every 8 hours. Check whether any update (ESE/ERA) has replaced it.
2. Glucose correction factor: 1.6 to 2.4 mmol/L per 100 mg/dL (Katz vs Hillier); which Harrison's 21e prints.
3. US expert panel 2013 limits: ordinary risk 10 to 12 in 24 hours, 18 in 48 hours; high risk 8 in 24 hours, goal 4 to 6.
4. ODS risk factors (sodium 105 or below, hypokalaemia, alcohol, malnutrition, liver disease) and timing 2 to 6 days.
5. SALSA trial (Baek, JAMA Intern Med 2021) result as stated.
6. Furst rule: (urine Na + urine K)/serum Na above 1 predicts failure of fluid restriction.
7. SIADH supportive criteria: uric acid below 4 mg/dL, FE urate above 12%.
8. India block: Misra UK, Kalita J et al, J Neurol Sci 2016 (hyponatraemia in TB meningitis): confirm citation.
   ICMR INDEX-TB 2016 named generally.
9. Tolvaptan: start in hospital, avoid in liver disease (FDA). 
10. Lesson: age not an ODS risk factor; potassium replacement raises sodium (Edelman).

## Review (reviewer agent, 15 Dec 2026)

- Confirmed against Spasovski et al, Eur J Endocrinol 2014;170:G1 (ESE/ESICM/ERBP): items 1, 6 (Furst ratio), 7. No
  replacement guideline found; a 2025 ESE survey (Beck et al, Eur J Endocrinol 2025;192(6):754) still cites 2014 as current.
- Item 3 matches Verbalis et al, Am J Med 2013 (high risk 4 to 6, limit 8; ordinary 10 to 12, 18 in 48 h).
- Item 5: SALSA (Baek, JAMA Intern Med 2021): overcorrection no different; less therapeutic re-lowering with bolus. Matches.
- Item 8: Misra UK, Kalita J, et al, "A study of hyponatremia in tuberculous meningitis", J Neurol Sci 2016: confirmed.
- Item 9: FDA tolvaptan label (hospital initiation; avoid in liver disease): confirmed. Items 2, 4, 10: standard, unchanged.
- No edits needed in this topic.
