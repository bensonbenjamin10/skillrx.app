# Media plan: strep-gas-gbs-viridans (Harrison's 21e ch. 148, topic 1 of 1)

One topic for the chapter (pages 1188 to 1196, 9 pages). 1 picture placed, no video, 1 active lesson
(`b-strep-lesson`, the chapter's only lesson: score, test, treat and explain a strep sore throat in a 9-year-old).

- `h-strep-groups`: none. Haemolysis and Lancefield grouping are a table; a blood-agar plate photo was not found
  under CC BY in the time cap and would add little over the table.
- `h-strep-throat`: one picture. `b-strep-tongue-image` after `b-strep-scarlet`: four panels of a strawberry tongue
  and its healing, from a patient with streptococcal toxic shock. Teaches the strawberry tongue on sight; the caption
  says honestly that the patient had strep TSS and that scarlet fever gives the same tongue. Lower face only, no
  identifiable face. Wanted but not found: a scarlet fever sandpaper rash with Pastia lines (no face).
- `h-strep-invasive`: none. Necrotising fasciitis pictures sit in the skin and soft-tissue note; the TSS comparison
  is a table.
- `h-strep-sequelae`: none. Rheumatic fever and PSGN have their own notes with their own media; a comparison table
  serves here.
- `h-strep-others`: none. A colonoscopy picture of a polyp would be decorative for the S. gallolyticus link.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| strep-strawberry-tongue-stss | https://pmc-oa-opendata.s3.amazonaws.com/PMC13246461.1/CCR3-14-e72915-g001.jpg | Strawberry tongue in streptococcal toxic shock syndrome, day by day (Figure 1) | Photo: Clin Case Rep 2026;14(6):e72915, CC BY 4.0, via PMC | a98df2361d53468353c31939d4d1eb813f095524d14d3ceb22f2a8cbd30fc975 |

Licence checked in PMC13246461.1.json: `license_code` "CC BY". 709 x 905 px.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 148; `source.pages` is the whole chapter, 1188 to 1196. No block-level pages, figure
  numbers or quotations. Guidelines cited by name only.
- Tuning: 5 sections, 46 blocks, 10 questions (1, 2, 2, 2, 3), 20 cards (3, 5, 4, 3, 5), 1 picture, 1 lesson (4 steps,
  5 minutes). Warm-up: `q-strep-centor`, `q-strep-sequelae`, each re-asked after its last teaching block.
- Cross-references, kept consistent with those notes: ARF latent period 2 to 3 weeks and penicillin within 9 days
  (`arf-diagnosis`, `arf-management`); PSGN 1 to 3 weeks after throat, 3 to 6 weeks after skin, low C3
  (`gn-nephritic`). Pneumococcus is pointed to `community-acquired-pneumonia` and `mening-bacterial` (no `cap-*`
  note exists); viridans endocarditis treatment to `ie-treatment-prevention`; necrotising fasciitis to
  `ssti-skin-soft-tissue`. Note links are written as plain words, not slugs.

## Verify

1. GAS share of sore throats: "a fifth to a third" in children 5 to 15 (IDSA 2012 says 20 to 30%); carriage "up to
   about 1 in 10" school children.
2. RADT sensitivity about 85% and specificity about 95%; backup culture in children, not adults (IDSA 2012).
3. Amoxicillin 50 mg/kg once daily max 1 g for 10 days; BPG 600,000 U under 27 kg, 1.2 MU above; azithromycin 5 days
   for anaphylaxis; "shortens symptoms by about a day"; school after 12 to 24 hours.
4. McIsaac score interpretation (0 to 1, 2 to 3, 4 or more) as written; some guidelines allow empirical treatment at 4+.
5. India: ICMR treatment guidelines' pharyngitis regimen and title (2022 edition); macrolide resistance in Indian GAS
   isolates stated qualitatively.
6. M1UK lineage and the late-2022 European iGAS rise.
7. Strep TSS: blood cultures positive "around 60%"; mortality 30 to 60%; staph menstrual TSS mortality "under 5 to 10%".
8. CDC 2010 streptococcal TSS case definition items.
9. IVIG in strep TSS: small trials and meta-analyses suggesting lower mortality (Parks et al., Clin Infect Dis 2018).
10. Household contact prophylaxis after severe iGAS (UKHSA 2023 guidance; mother-neonate pairs).
11. GBS colonisation 10 to 30%; ACOG 2020 screening window 36 0/7 to 37 6/7 weeks; penicillin G 5 MU then 2.5 to 3 MU
    every 4 hours; adequacy 4 hours; cefazolin / clindamycin / vancomycin by allergy risk; early-onset 0 to 6 days,
    late-onset 7 to 89 days.
12. ESC 2023 recommendation of colonoscopy in S. gallolyticus endocarditis; subspecies pasteurianus and liver disease
    or neonatal meningitis.
13. S. mitis shock and ARDS after high-dose cytarabine in neutropenia.
14. PCV in India's UIP: 2017 phased start, nationwide 2021, schedule 6 weeks, 14 weeks and 9 months booster.
15. India sequelae block: GBD RHD source (Watkins, NEJM 2017) and benzathine penicillin shortages stated qualitatively.

## Review (reviewer agent, 15 Dec 2026)

Confirmed (sources):
- 1 to 4: IDSA 2012 GAS pharyngitis (test before treating, RADT backup culture in children only, amoxicillin
  50 mg/kg once daily max 1 g x 10 d, BPG 600,000 U under 27 kg / 1.2 MU, azithromycin 5 d); Centor/McIsaac items and
  age adjustments correct. School return harmonised to "12 to 24 hours" (AAP Red Book 12 h; UK 24 h) in the lesson and
  fallback.
- 6, 10: UKHSA 2022 to 23 iGAS surge with emm1 M1UK lineage (more SpeA); wording "driven largely by" since emm12 and
  viral co-circulation also contributed. UKHSA 2023 contact guidance kept qualitative.
- 7, 8: CDC 2010 STSS case definition items correct. Staph TSS mortality reworded to "under 5% menstrual, higher
  non-menstrual" (was "under 5 to 10%").
- 11: ACOG Committee Opinion 797 (2020): screening 36 0/7 to 37 6/7 wk, penicillin G 5 MU then 2.5 to 3 MU 4-hourly,
  adequate at 4 h or more, cefazolin / clindamycin / vancomycin by allergy risk. Correct.
- 12: ESC 2023 endocarditis guideline (text checked) has NO specific colonoscopy recommendation for S. gallolyticus
  (it lists colonoscopy only as the test for colon neoplasm sources). Attribution changed to "expert guidance" in
  `b-strep-gallo` and q-strep-gallolyticus; Duke-ISCVID 2023 typical organism status noted, consistent with
  ie-diagnosis-complications.
- 14: PCV in UIP 2017 phased, nationwide 2021 (Budget 2021-22), 6 wk, 14 wk, 9 mo: correct.
- 15: "WHO RHD technical package 2024" not found; source replaced by the WHO guideline on the prevention and diagnosis
  of rheumatic fever and RHD (2024) in both india blocks.
- Consistency fix: arf-diagnosis says GAS impetigo may trigger ARF in some high-burden populations. "Throat only"
  softened to "classically throat" in `b-strep-sequelae`, the ARF/PSGN table, the skin pearl, the summary, a card and
  q-strep-sequelae option C. PSGN latency and low C3 match gn-nephritic; 9-day window and 2 to 3 week latency match
  arf-*.

Still uncertain: 5 (ICMR 2022 pharyngitis regimen not re-read; kept as standard), 7 (strep TSS blood-culture "around
60%"), 9 (IVIG evidence stated qualitatively), 13 (S. mitis after cytarabine, standard teaching).
