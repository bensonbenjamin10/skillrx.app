# Media plan: dengue, the virus, the three phases, warning signs and tests (topic 1 of 4, ch. 209)

One line per level-1 section: what media it wants, or none and why (`docs/agents/content-media.md` §1).
No video, no active lesson (the chapter's one lesson is in `arbo-dengue-management`).

- `h-ad-virus`: none. Vector, serotypes and enhancement are facts; a photo of an Aedes mosquito would be decorative.
- `h-ad-phases`: one picture wanted, not found in the time cap. After `b-ad-febrile`: the convalescent rash of dengue
  ("white islands in a sea of red") on a leg or forearm, with no face (kind: photo). Teaches a sign learners must
  recognise on sight. A schematic of fever, haematocrit and platelets over days 1 to 10 (Decode-style redraw) would
  also teach the phases; left for the media pass.
- `h-ad-class`: none. Classification is lists and a table.
- `h-ad-tests`: one picture wanted, not found. After `b-ad-blood`: bedside ultrasound of gallbladder wall thickening
  or a right pleural effusion in dengue (kind: scan), to show what plasma leak looks like. Optional.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 209; `source.pages` is the whole chapter, 1623 to 1643. No block-level pages,
  figure numbers or quotations. Guidelines cited by name only.
- Scope: dengue biology, phases, classification, warning signs, tests, Indian differentials. Triage, fluids,
  platelets, recovery phase and vaccines are in `arbo-dengue-management`. Chikungunya, Zika, JE in
  `arbo-chik-zika-je`; KFD, CCHF, hantavirus, yellow fever in `arbo-kfd-cchf-hanta`.
- Pictures: none placed. Rejected: cuff-site petechiae (PMC11344615, Fig 2), too faint to teach; a dengue pleural
  effusion film (PMC12444101, Fig 1), patient name visible on the label and poor quality.

## Verify

1. Incubation 4 to 10 days (WHO 2009 range quoted as 4 to 10; some sources 3 to 14).
2. Tourniquet test wording: positive threshold left unstated on purpose (WHO 2009 uses 10 or more petechiae per
   2.5 cm square; WHO 1997 used 20 per square inch). Confirm the wording is acceptable.
3. Indian burden line "passed two lakh a year in recent years" (NCVBDC: about 2.33 lakh in 2022, 2.89 lakh in 2023).
4. India's national guideline year: the NVBDCP "National Guidelines for Clinical Management of Dengue Fever" is cited
   as 2014; check whether a newer NCVBDC edition (2023 or later) exists and whether it keeps DF/DHF/DSS with
   expanded dengue syndrome.
5. WHO 2025 arboviral guideline: that it keeps the warning-sign approach and the 2009 categories.
6. AST or ALT 1,000 U/L or more as severe organ involvement (WHO 2009).
7. DHF criteria and grade definitions (WHO 1997 / SEARO 2011).
8. NS1 window days 1 to 5 and IgM from day 5; IgM persistence 2 to 3 months.
9. "Co-infection is common in India" phrasing (dengue with malaria, scrub typhus, leptospirosis in Indian series).
10. ICMR 2019 AUF advice: empirical doxycycline or azithromycin when scrub typhus or leptospirosis suspected.

## Review (reviewer agent, 15 Dec 2026)

- Confirmed: 2009 classification and warning signs; AST/ALT 1,000 U/L severe organ involvement (WHO 2009); DHF
  grades (SEARO 2011); NS1 days 1 to 5, IgM from day 5; WHO 2025 guideline keeps warning signs for admission.
- Fixed (item 4): NCVBDC issued a 2023 "National Guidelines for Clinical Management of Dengue Fever" (seen in the
  AIIMS circulated copy, aiims.edu msoffice-27-7-24.pdf). It uses mild/moderate/severe (groups A, B, C) like WHO 2009
  and no longer lists DHF grades or expanded dengue syndrome. `b-ad-india-class` rewritten (2023 now, 2014 described as
  the earlier edition); 2023 added to guidelines; table caption no longer says Indian guidelines use DHF/DSS.
- Left as written: incubation 4 to 10 days, tourniquet wording, burden "two lakh" (NCVBDC 2.89 lakh in 2023).
