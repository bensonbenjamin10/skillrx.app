# Media plan: rickettsia-scrub-typhus-spotted-fevers (topic 1 of 1, ch. 187: Rickettsial Diseases)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). One picture placed,
no video. This topic holds the chapter's one active lesson (`b-ric-lesson`: a farmer with post-monsoon fever taken
through the eschar search, empirical doxycycline, severe disease treated as in INTREST, and azithromycin in pregnancy),
in `h-ric-treat`.

- `h-ric-family`: none. The family is a table; pathology is a sentence; a micrograph of intracellular rickettsiae
  would add little.
- `h-ric-scrub`: one picture. After `b-ric-scrub-clinical`: a 5 mm scrub typhus eschar in the popliteal fossa
  (`b-ric-eschar-image`, photo, no face). Teaches the size, the black crust and red rim, and a hidden site. A
  paediatric eschar candidate (PLoS NTD 2026) was rejected: the hospital wristband with a QR code and name was in frame.
- `h-ric-treat`: none; the active lesson carries it.
- `h-ric-spotted`: none placed. Wanted: a petechial palm and sole rash of a spotted fever. Europe PMC searches for
  Indian tick typhus and Mediterranean spotted fever returned 503 errors in this window. Next pass.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| scrub-typhus-eschar-popliteal | https://pmc-oa-opendata.s3.amazonaws.com/PMC13819393.1/26-0686-F2.webp | Scrub typhus eschar in the popliteal fossa (Figure 2) | Photo: Emerg Infect Dis 2026;32(12):2028-30, CC BY 4.0, via PMC | 743e8605b18d64d1b9721cc55778a27933c1e5694c3c79d59804c6d65e5c249c |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 187 (Rickettsial Diseases); `source.pages` is the whole chapter, 1431 to 1440.
  No block-level pages, figure numbers or quotations.
- One topic (10 pages), India focus on scrub typhus as briefed. Cross-references in `b-ric-india-aes` to
  enceph-autoimmune-aes and fever-of-unknown-origin.
- Consistency flag (corrected by reviewer): INTREST was published in 2023 (N Engl J Med 2023;388(9):792-803,
  PMID 36856615), not 2025. This note now says 2023. `enceph-autoimmune-aes` has "NEJM 2023" in source.guidelines
  but "2025" in its text and sources (b-aes block 26, points, card 13): content head to correct that file.
- Tuning: 4 sections, 35 blocks, 6 questions (0, 2, 2, 2 per section), 17 cards (4, 5, 4, 4), 1 picture, 1 lesson.

## Verify

1. INTREST (Varghese GM et al., N Engl J Med 2025): about 794 patients; composite primary outcome about 33%
   (combination) versus about 47% and 48% (doxycycline, azithromycin); no clear difference in 28-day mortality.
   Confirm figures, volume and pages.
2. Eschar frequency in Indian series (wide range; wording kept vague, "well under half to about two-thirds").
3. Untreated scrub typhus median mortality about 6%, treated about 1.4% (Taylor/Bonell systematic review, PLoS NTD 2015/2017).
4. ICMR 2015 guideline (Rahi M et al., Indian J Med Res 2015;141(4):417-22): doxycycline for all ages, azithromycin in
   pregnancy, 7-day courses; paediatric doxycycline 2.2 mg/kg twice daily, azithromycin 10 mg/kg for 5 days.
5. Incubation 6 to 21 days; RMSF untreated mortality 20 to 30% and rash absent in about 10%.
6. Weil-Felix: OX-K scrub typhus; OX-19 and OX-2 spotted fever and typhus groups; negative in rickettsialpox and Q fever.
7. AES guidance (MoHFW/NCVBDC) on empirical doxycycline or azithromycin in endemic districts.
8. ISCCM tropical fever guideline citation (Indian J Crit Care Med 2014); a newer ISCCM version may exist.

## Review (reviewer agent, 15 Dec 2026)

Fixed: INTREST year 2025 -> 2023 throughout (5 places), citation completed, "aged 15 or more" added (trial enrolled
>=15 y); lesson option wording "lowered death and complications" -> "lowered the composite" (28-day mortality was
similar); Gorakhpur AES source author corrected Jain HK -> Mittal M et al., EID 2017;23(8):1414-6.

Verify list outcome:
1. Confirmed (Europe PMC abstract, PMID 36856615): 794 mITT patients, 7-day IV courses, composite 33% vs 47%
   (doxycycline) vs 48% (azithromycin); adverse events and 28-day mortality similar. Year is 2023.
2. Kept vague on purpose; not checked further.
3. Confirmed: Taylor AJ et al., PLoS NTD 2015 (PMC4537241): median untreated 6.0%, treated 1.4%.
4. ICMR 2015 (Rahi M, IJMR 2015;141(4):417-22) doses consistent with standard practice; not re-read in full.
5, 6. Standard textbook figures; accepted.
7. AES empirical doxycycline/azithromycin wording consistent with enceph-autoimmune-aes.
8. ISCCM 2014 is the latest version found.
