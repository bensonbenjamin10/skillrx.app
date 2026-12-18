# Media plan: septic arthritis (Harrison's 21e ch. 130, topic 1 of 1)

One line per level-1 section: what media it has, or none and why. 1 picture placed, no video, 1 active lesson.

- `h-sa-who`: none. The organism table carries the teaching; a photo of a swollen knee is decorative.
- `h-sa-fluid`: the chapter's active lesson `b-sa-lesson` (hot knee with gout: tap first, read the fluid, crystals do
  not exclude sepsis, order the treatment). A picture of turbid synovial fluid or urate crystals under polarised light
  would teach; none with a CC BY licence and a long side of 640 px was found within the time cap. Wanted later.
- `h-sa-rx`: picture `b-sa-dgi-image` after `b-sa-gc` (picture pass 18 Dec): vesiculopustular lesions on the hand in
  disseminated gonococcal infection (PMC10328378 Fig 1, 750 x 436, no face, no brand). Reused from
  `gono-gonococcal-infections`: same file (sha256), title and credit copied exactly. Note: the article XML licence
  reads CC BY 3.0, while the first import says CC BY 4.0; for the content head to settle in both notes.
- `h-sa-pji`: none. A table of strategies; implant photos would be decorative.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| dgi-hand-vesiculopustules | https://pmc-oa-opendata.s3.amazonaws.com/PMC10328378.1/cureus-0015-00000040095-i01.jpg | Disseminated gonococcal infection: vesiculopustular lesions on the hand (Figure 1) | Photo: Cureus 2023;15(6):e40095, CC BY 4.0, via PMC | b6d694333e06b4f203654c13c49abed6b2dd380e58e9e84aeb30f5ab57e422b0 |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 130; `source.pages` 1040 to 1045 (whole chapter). No block-level pages, figures or
  quotations. TB arthritis cross-referred to the TB diagnosis note; bone infection to `osteomyelitis-bone-infection`.
- Tuning: 4 sections, 30 blocks, 6 questions (1, 2, 1, 2), 16 cards (4, 3, 5, 4), 0 pictures at drafting (1 added 18 Dec), 1 active lesson.

## Verify

1. Synovial culture positive in over 90% of non-gonococcal arthritis without prior antibiotics; Gram stain about half;
   blood cultures positive in about half of S. aureus cases.
2. Synovial fluid table ranges (inflammatory 2,000 to about 50,000; septic usually over 50,000).
3. Kocher 1999 probabilities (under 1%, about 3%, 40%, 93%, 99.6%) and Caird's CRP above 20 mg/L.
4. Duration: Gjika et al., Ann Rheum Dis 2019 (2 versus 4 weeks after surgical drainage); children short IV then oral,
   2 to 3 weeks total.
5. Outcome figures: up to a third lose function; mortality around 10%.
6. CDC 2021 DGI: ceftriaxone 1 g IV/IM every 24 hours, oral step-down after 24 to 48 hours of improvement guided by
   susceptibility, at least 7 days total; doxycycline if chlamydia not excluded.
7. PJI incidence 1 to 2%; timing bands (3 months, 12 to 24 months); IDSA 2013 DAIR criteria (symptoms under 3 weeks or
   implant under 30 days); rifampicin combination 3 months hip, 6 months knee; ICM 2018 chronic knee synovial WBC
   threshold about 3,000/µL and over 80% neutrophils; 2-week antibiotic-free window before aspiration.
8. HbA1c above about 8% as a PJI risk threshold; cefazolin within 60 minutes before incision.
9. India: Phemister's triad wording; Index-TB synovial biopsy advice; ICMR 2019 septic arthritis empirical advice.

## Review (reviewer agent, 15 Dec 2026)

Confirmed: synovial culture over 90% without prior antibiotics, Gram stain about half, blood cultures about half in
S. aureus (Mathews, Lancet 2010); synovial fluid ranges; Kocher 1999 (0.2%, 3%, 40%, 93%, 99.6%) and Caird 2006 CRP
above 2 mg/dL (20 mg/L); Gjika, Ann Rheum Dis 2019 (2 vs 4 weeks after drainage); CDC 2021 DGI regimen (ceftriaxone
1 g IV/IM daily, oral step-down 24 to 48 hours after improvement, at least 7 days; doxycycline if chlamydia not
excluded); IDSA 2013 PJI (Osmon, CID 2013): DAIR criteria, rifampicin combination 3 months hip, 6 months knee,
2-week antibiotic-free window; ICM 2018 (Parvizi) major criteria, scored minor criteria, chronic synovial WBC 3,000/µL
and neutrophils over 80%; cefazolin within 60 minutes.

Fixed:
- Children's duration: PIDS/IDSA 2023 acute bacterial arthritis guideline suggests about 10 to 14 days in all for
  uncomplicated disease, not 2 to 3 weeks.
- IDSA 2013 definition: histology is "highly suggestive", not definitive; purulence is around the prosthesis. Reworded.
- ICM 2018 chronic thresholds apply to hip and knee, not knee only.
- Two-stage row: 4 to 6 weeks is the antibiotic course after explant (IDSA 2013), not the interval between stages.

Still uncertain: ICMR 2019 septic arthritis wording kept general; HbA1c threshold given as "about 8%" (ICM 2018 cites
about 7.7%); outcome figures (a third lose function, mortality about 10%) are series ranges.
