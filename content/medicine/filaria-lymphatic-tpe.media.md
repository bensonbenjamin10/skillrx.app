# Media plan: Lymphatic filariasis, TPE and other filariae (Harrison's 21e ch. 233, topic 1 of 1)

One line per level-1 section: the media it carries, or none and why. 2 pictures placed, no video, no active lesson
(the chapter's lesson budget is unused: the clinical pictures and the MDA rules are taught better by a table and
questions than by a stepped case).

- `h-fil-parasite`: none. The life cycle is told in three short blocks; a mosquito or worm photograph would be
  decorative, and a redrawn cycle adds little to the prose.
- `h-fil-clinical`: two pictures. After `b-fil-clinical-table`: `b-fil-leg-image`, chronic filarial lymphoedema of the
  leg (two views, no face): hard swelling to the knee, ankle fold, warty skin, cracks between the toes. Teaches what
  late-stage lymphoedema looks like and where the bacteria of an acute attack get in. After `b-fil-tests`:
  `b-fil-smear-image`, a sheathed W. bancrofti microfilaria on a stained blood film. Teaches the size and shape of what
  a night film looks for.
- `h-fil-treat`: none. Drugs, doses and MDA rules are tables and lists; a tablet photograph would be decorative.
- `h-fil-others`: none found that teaches without faces (Calabar swelling, eye worm and onchocercal skin are usually
  shown with the face). A TPE chest X-ray would teach; none with a clear CC BY licence was found inside the time cap.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| filaria-leg-lymphoedema | https://pmc-oa-opendata.s3.amazonaws.com/PMC13551805.1/13256_2026_6262_Fig1_HTML.webp | Chronic filarial lymphoedema of the right leg (Figure 1) | Photo: J Med Case Rep 2026;20:524, CC BY 4.0, via PMC | 4cb899043fbb5348186c53272b3dc2cf121dd4142ce93a2b3ae0f7e0c589e024 |
| filaria-wb-microfilaria-smear | https://pmc-oa-opendata.s3.amazonaws.com/PMC13551805.1/13256_2026_6262_Fig2_HTML.webp | Night blood film: sheathed microfilaria of Wuchereria bancrofti (Figure 2) | Smear: J Med Case Rep 2026;20:524, CC BY 4.0, via PMC | 47e6dcd5abc040eb3cd15c4b688b938e806906e490ce7e7eaed361a99a97735e |

896 x 716 px and 707 x 579 px; licence_code "CC BY" in the PMC open-data JSON. No faces or brand names. Figure 3 of
the same article (scrotal ultrasound, filarial dance sign) was rejected: the frame shows a phone brand name.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 233, `source.pages` 1777 to 1782 (whole chapter). Under 10 pages, so one topic. No
  block-level page refs, no figure numbers from the book, no quotations.
- Started by one builder and finished by another; answer keys rotated so the correct option is not always A.
- Tuning: 4 sections, 37 blocks, 7 questions (1, 2, 2, 2 per section), 17 cards, 2 pictures, no active lesson.

## Verify

1. India endemic burden: "about 340 districts in 20 states and union territories" (NCVBDC figures change as districts
   stop MDA; check the current count).
2. India's elimination target year 2027, and the global 2030 NTD road map target.
3. IDA introduced in selected Indian districts in 2019 (first rounds late 2019); WHO 2017 IDA guideline wording.
4. MDA exclusions and doses: DEC 100/200/300 mg by age band; ivermectin by height, not under 90 cm (or under 5 years);
   breastfeeding exclusion in the first week after delivery.
5. Individual treatment: DEC 6 mg/kg single dose versus 12 days (CDC); doxycycline 200 mg daily for 4 to 6 weeks,
   age limit 8 years.
6. TPE: eosinophils above 3,000 per µL, IgE above 1,000 IU/mL, DEC for 21 days, relapse "about one in five".
7. Brugia malayi foci in India (Kerala, Odisha and other eastern states).
8. Dirofilaria repens: most Indian reports from Kerala and Karnataka.
9. India certified free of dracunculiasis by WHO in 2000.
10. Loa loa: pre-treatment load threshold for DEC or ivermectin (left as "high load, specialist care").
11. Onchocerciasis: moxidectin as an alternative (FDA approval 2018, age 12 and over).

## Review (reviewer agent, 15 Dec 2026)

Checked every block, question, card against WHO GPELF/2017 IDA guideline, NCVBDC (NPELF) MDA and MMDP guidance, CDC
treatment pages and Harrison's 21e ch. 233.

1. Changed to "more than 340 districts in 20 states and union territories": NCVBDC/PIB figures (339, then about 345 to
   348 after remapping) vary by year; the 20 states/UTs figure is stable.
2. Confirmed: India target 2027 (NCVBDC, PIB 2024-25); global 2030 (WHO NTD road map 2021-2030).
3. IDA year removed from the text ("IDA in a growing number of selected districts"): first Indian IDA rounds were in
   four districts around 2018-19 (Tripathi et al., AJTMH 2022, PMC9154644); exact launch month not pinned down. WHO
   2017 IDA guideline (areas without onchocerciasis) confirmed.
4. Confirmed: DEC 100/200/300 mg by age 2-5/6-14/15+; albendazole 400 mg; ivermectin by height, not under 90 cm or
   5 years, not in the first week after delivery; exclusions pregnant, under 2, seriously ill (NCVBDC MDA guidance).
5. Confirmed (CDC): DEC 6 mg/kg single dose or 12 days; doxycycline 200 mg/day 4-6 weeks, not in pregnancy or under 8.
6. TPE: eosinophils >3,000/µL and IgE >1,000 IU/mL match Harrison's; DEC 6 mg/kg/day for 14-21 days (CDC), 21 days
   in WHO/Indian practice, so "3 weeks" kept; relapse 12-25% (Harrison's), "about one in five" kept.
7-9. Confirmed: Brugia foci Kerala/Odisha/east, Mansonia; D. repens mostly Kerala/Karnataka; India dracunculiasis-free
   certification 2000.
10-11. Loa threshold left non-numeric (acceptable); moxidectin FDA 2018, age 12+ confirmed.
Still uncertain: exact current endemic district count. Picture captions match the images described.
