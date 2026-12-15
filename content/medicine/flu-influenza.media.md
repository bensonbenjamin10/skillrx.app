# Media plan: Influenza (Harrison's 21e ch. 200, topic 1 of 1)

One line per level-1 section: the media it carries, or none and why. 1 picture placed, no video, 1 active lesson
(the chapter's only one).

- `h-flu-virus`: none. Drift and shift are taught by a comparison table; an electron micrograph of the virion or a
  reassortment cartoon would be decorative, and a redrawn reassortment schematic adds little to the table.
- `h-flu-clinical`: one picture. After `b-flu-complications`: `b-flu-ct-image`, a four-panel figure whose panel A is
  influenza viral pneumonia on CT (patchy bilateral ground glass), with varicella, herpes simplex and adenovirus
  pneumonia beside it. Teaches that viral pneumonia is patchy and bilateral, not lobar.
- `h-flu-triage`: the active lesson `b-flu-lesson` (sort four patients into MoHFW categories A, B, C; test and treat
  the category C patient; renal dose; recognise the second fever). Triage is a sorting skill, better done than read.
- `h-flu-treatment`: none. The antiviral table carries it; drug box photographs would be decorative.
- `h-flu-prevention`: none. A vaccine vial photo would be decorative.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| flu-viral-pneumonia-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13687686.1/cureus-0018-00000116685-i04.webp | Viral pneumonia on CT and X-ray: influenza, varicella, herpes simplex, adenovirus (Figure 4) | Scan: Cureus 2026;18(9):e116685, CC BY 4.0, via PMC | 8064bc04ae5f0dcc3c5c15bcd89098adcdc21f311d68278a3c940fed4540e52c |

1600 x 1323 px, licence_code "CC BY" in the PMC open-data JSON. No faces or brand names.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 200, `source.pages` 1515 to 1520 (whole chapter). Under 10 pages, so one topic. No
  block-level page refs, no figure numbers from the book, no quotations.
- Cross-references: the secondary bacterial pneumonia trap points to the community-acquired pneumonia notes in
  prose (the cap-* notes); no anchor link across notes exists in the schema.
- Tuning: 5 sections, 42 blocks, 8 questions (2, 1, 2, 2, 1 per section), 18 cards, 1 picture, 1 active lesson.

## Verify

1. B/Yamagata: last confirmed detection March 2020, and WHO advice to drop it (trivalent vaccines) from the 2024-25
   northern hemisphere season.
2. H5N1 clade 2.3.4.4b in US dairy cattle first confirmed March 2024; human cases mostly conjunctivitis; first US
   death January 2025 (backyard flock); Cambodia's fatal cases from clade 2.3.2.1c/2.3.2.1e. Check whether any
   sustained human-to-human transmission was reported in 2026.
3. India human H5N1 cases (2021 Haryana child death; 2025 Andhra Pradesh child death): confirm before naming years;
   the block says only "sporadic human cases, including deaths in children".
4. DAHD Action Plan on avian influenza (revised 2021): culling zone 1 km, surveillance zone 10 km.
5. MoHFW category A/B/C wording, including the paediatric red flags, against the current NCDC seasonal influenza
   guideline PDF.
6. NCDC advice to use the southern hemisphere vaccine for most of India, given April to June; northern hill states
   on the northern hemisphere vaccine. Also the priority groups named.
7. Oseltamivir renal doses (CrCl over 30 to 60: 30 mg twice daily; 10 to 30: 30 mg once daily).
8. Baloxavir: age 5 and over; 40 mg (40 to under 80 kg) or 80 mg (80 kg or more); CENTERSTONE (NEJM 2025)
   reduction in household transmission.
9. Peramivir 600 mg single IV dose (availability in India doubtful; kept as a table row).
10. Steroids in influenza pneumonia: IDSA 2018 advises against; WHO 2024 clinical practice guideline wording.
11. Vaccine effectiveness "about 40 to 60% in a well-matched year".

## Review (reviewer agent, 15 Dec 2026)

Checked every block, question, lesson step and card against IDSA 2018 (Uyeki), CDC/ACIP 2025-26, MoHFW/NCDC
categorisation, WHO 2024 influenza clinical practice guideline, WHO avian influenza updates 2026. No errors found;
no edits to the JSON.

Verify list outcome:
1. Confirmed: B/Yamagata not detected since March 2020; WHO dropped it from 2024-25 NH composition (trivalent).
2. Confirmed: dairy cattle March 2024; US first death January 2025 (Louisiana, backyard flock). WHO WPRO avian
   influenza update 16 Oct 2026 and WHO Q1 2026 report (via CIDRAP): sporadic 2026 cases (Cambodia, Bangladesh
   child death), no sustained human-to-human transmission; overall risk low. Block wording stands.
3. Block names no years; kept as is.
4. DAHD 2021 action plan: infected zone 1 km, surveillance zone 10 km. Confirmed.
5. MoHFW A/B(i)/B(ii)/C wording, including paediatric red flags, matches the NCDC categorisation document.
6. Southern hemisphere vaccine pre-monsoon for most of India: consistent with NCDC/ICMR seasonality advice; left as is.
7. Oseltamivir renal doses confirmed (label, CDC).
8. Baloxavir age 5+, 40/80 mg by weight; CENTERSTONE published NEJM 2025. Confirmed.
9. Peramivir 600 mg IV single dose confirmed.
10. IDSA 2018 against adjunctive steroids; WHO 2024 conditional against. Consistent with community-acquired-pneumonia
    note (ATS 2025 steroids exclude influenza).
11. CDC: VE 40 to 60% when well matched. Confirmed.
Consistency: CAP note (oseltamivir in inpatients whatever the duration; S. aureus after influenza) agrees.
