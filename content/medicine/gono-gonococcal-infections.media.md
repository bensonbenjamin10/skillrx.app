# Media plan: Gonococcal infections, sites, treatment and disseminated infection (ch. 156, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 3 pictures
placed, no video, 1 active lesson (`b-gono-lesson`, closing `h-gono-dgi`): a young woman with DGI, the diagnosis,
which sites to test, the ceftriaxone regimen, and the complement test after a second episode. The chapter's only lesson.

- `h-gono-org`: none. Organism and immune escape are prose; the Gram stain sits with diagnosis.
- `h-gono-clin`: one picture. `b-gono-eye-image`, after `b-gono-eye`: adult gonococcal conjunctivitis on day 1,
  both eyes, chemosis and thick purulent discharge (kind photo). Teaches the hyperacute picture that must not be
  treated with drops alone. Only the eyes and lids are shown; not identifiable.
- `h-gono-dxrx`: one picture. `b-gono-gram-image`, after `b-gono-gram`: gram-negative intracellular diplococci in
  neutrophils, male urethral swab, two fields (kind micrograph). Teaches the bedside diagnosis in men.
- `h-gono-dgi`: one picture and the lesson. `b-gono-dgi-image`, after `b-gono-dgi-forms`: two vesiculopustular,
  partly haemorrhagic lesions on the hand in gonococcal bacteraemia (kind photo). Teaches the sparse skin lesions of
  arthritis-dermatitis syndrome. No face; no brand.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| gonococcal-conjunctivitis-adult | https://pmc-oa-opendata.s3.amazonaws.com/PMC13265607.1/CCR3-14-e72947-g002.jpg | Gonococcal conjunctivitis in an adult: chemosis and purulent discharge in both eyes (Figure 1) | Photo: Clin Case Rep 2026;14(6):e72947, CC BY 4.0, via PMC | e849d43ef11b3f502e600fee50c41d909a25158f393d0462f4638c88851d177d |
| gonorrhoea-gram-intracellular-diplococci | https://pmc-oa-opendata.s3.amazonaws.com/PMC7169389.1/pathogens-09-00091-g001.jpg | Gonorrhoea: Gram-negative intracellular diplococci in neutrophils, male urethral swab (Figure 1) | Micrograph: Pathogens 2020;9(2):91, CC BY 4.0, via PMC | f0430f048a3eb133febd673f71dbd45419bb5bbfd94354742ba72e39d8f0e431 |
| dgi-hand-vesiculopustules | https://pmc-oa-opendata.s3.amazonaws.com/PMC10328378.1/cureus-0015-00000040095-i01.jpg | Disseminated gonococcal infection: vesiculopustular lesions on the hand (Figure 1) | Photo: Cureus 2023;15(6):e40095, CC BY 4.0, via PMC | b6d694333e06b4f203654c13c49abed6b2dd380e58e9e84aeb30f5ab57e422b0 |

664 × 328 px, 786 × 318 px and 750 × 436 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY" for
all three. Europe PMC returned 503; found through OpenAlex (CC BY filter) and fetched from the S3 copies. Note: the
conjunctivitis file is named g002 on S3 but is labelled Figure 1 in the article XML (day 1); the title uses Figure 1.
Its image carries the printed words "Right eye:" and "Left eye:".

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 156; `source.pages` 1234 to 1240 (whole chapter). No block-level pages, figures
  or quotations.
- Cross-references, not repeated: syndromic kits and urethritis/cervicitis management in `sti-syndromes-discharge`;
  PID, the resistance history (penA mosaic, FC428), partner notification and doxy-PEP in `sti-pid-ulcers-prevention`.
  Doses agree with those notes (ceftriaxone 500 mg IM CDC 2021, 1 g WHO 2024; cefixime 800 mg; DGI 1 g daily).
  Glucose-only fermentation agrees with `meningococ-disease-prevention`.
- Tuning: 4 sections, 39 blocks, 10 questions (2, 3, 3, 2), 17 cards (4, 5, 5, 3), 3 pictures, 1 lesson (4 steps).

## Verify

1. Per-act transmission "about half" man to woman, "one in five" woman to man.
2. 4CMenB effectiveness 30 to 40 percent against gonorrhoea; UK programme start (4 August 2025) for GBMSM at highest
   risk; JCVI advice November 2023.
3. Proportion of asymptomatic cervical infection ("at least half").
4. Neonatal ophthalmia: ceftriaxone 25 to 50 mg/kg once, max 250 mg (CDC 2021); onset 2 to 5 days; povidone-iodine
   as alternative prophylaxis (not recommended by CDC; used in some LMIC settings: confirm wording).
5. Gram stain sensitivity over 90 percent in symptomatic men; about 50 percent in cervix.
6. Gentamicin 240 mg plus azithromycin 2 g (CDC 2021); cefixime 800 mg; conjunctivitis ceftriaxone 1 g IM; DGI 1 g
   every 24 h, step-down after 24 to 48 h, at least 7 days; meningitis 10 to 14 days, endocarditis at least 4 weeks.
7. Test of cure 7 to 14 days for pharyngeal infection (CDC 2021); retest at 3 months; partners 60 days; abstain 7
   days.
8. Zoliflodacin 3 g single oral dose and gepotidacin 3,000 mg two doses 12 hours apart; FDA approvals December 2025
   (exact dates, indications and age/weight limits); "neither proven for the pharynx" (gepotidacin EAGLE-1 excluded
   pharyngeal-only; zoliflodacin had low pharyngeal numbers).
9. DGI in 0.5 to 3 percent of infections; fewer than 30 skin lesions; blood cultures positive in a minority.
10. Regional STI Training, Research and Reference Laboratory at VMMC and Safdarjung: confirm current name.

## Review (reviewer agent, 17 Dec 2026)

Confirmed: FDA press release "FDA approves two oral therapies to treat gonorrhea" (gepotidacin 11 Dec 2025, 2 x 3,000 mg
10 to 12 h apart, age 12+ and at least 45 kg, for few or no other options; zoliflodacin 12 Dec 2025, single 3 g dose,
age 12+ and at least 35 kg; both non-inferior to ceftriaxone plus azithromycin; CIDRAP 12 Dec 2025). WHO 2024 STI
recommendations (NBK605896): ceftriaxone 1 g IM single dose; cefixime 800 mg if unavailable; gentamicin 240 mg or
spectinomycin 2 g plus azithromycin 2 g. CDC 2021 doses (500 mg, 1 g if 150 kg or more; gentamicin plus azithromycin;
conjunctivitis 1 g; DGI 1 g daily, 7 days; neonatal 25 to 50 mg/kg max 250 mg; pharyngeal TOC 7 to 14 days; 60-day
partners; retest 3 months) agree with the note and with `sti-syndromes-discharge` and `sti-pid-ulcers-prevention`
(NACO 2024 kit 1 cefixime 800 mg; doxy-PEP left to that note). Item 10: the centre is the Apex Regional STD
Teaching, Training and Research Centre, VMMC and Safdarjung (vmmc-sjh.mohfw.gov.in), WHO GASP regional reference
laboratory for South-East Asia since 1999.

Fixed: gepotidacin interval to "10 to 12 hours" (block and card); age and weight limits added; India block centre name
and GASP role corrected.

Pictures: all three looked at; alt and captions match what is visible; PMC S3 JSON `license_code` "CC BY" re-checked;
sha256 re-computed and matches; no faces or brands.

Still uncertain (left as is, wording general): per-act transmission figures, 4CMenB 30 to 40 percent and UK start
date (August 2025), DGI 0.5 to 3 percent.
