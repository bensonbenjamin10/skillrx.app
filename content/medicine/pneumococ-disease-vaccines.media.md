# Media plan: Pneumococcal disease, invasive infection, resistance and vaccines (ch. 146, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, no active lesson (the chapter has one topic; a vaccine schedule reads well as a table and the
prose, and the chapter-level case work sits in the meningitis and pneumonia notes).

- `h-pnc-organism`: one picture.
  1. `b-pnc-hjb-image`, after `b-pnc-sickle-trap`: peripheral smear with Howell-Jolly bodies (arrowheads), kind
     micrograph. Teaches the bedside sign of a missing or non-working spleen, the highest-risk group for
     overwhelming pneumococcal infection. A Gram stain of lancet-shaped diplococci was sought; the one open-licence
     candidate found (PMC7494185, CSF smear) was too faint to teach and was rejected.
- `h-pnc-diagnosis`: none. Tests are described in prose; a labelled Gram stain would help if a clear CC BY one is
  found later. The CAP note already carries a lobar pneumonia X-ray.
- `h-pnc-resistance`: none. Breakpoints and regimens are tables.
- `h-pnc-vaccines`: none. Vaccine contents and the ACIP rule are a table and text; a vial photo would be decorative.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| asplenia-howell-jolly-smear | https://pmc-oa-opendata.s3.amazonaws.com/PMC12638404.1/12185_2025_4050_Fig1_HTML.jpg | Peripheral blood smear with Howell-Jolly bodies (Figure 1) | Smear: Int J Hematol 2025;122(6):885-92, CC BY 4.0, via PMC | 37322e760bd40c2a40716f55389a5aa5dc7408ff9cbeabe7a80e5c1408cf077c |

644 × 467 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Source caption: peripheral blood
smear showing Howell-Jolly bodies (red arrows), Wright-Giemsa, ×400.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 146; `source.pages` 1169 to 1177 (whole chapter). No block-level pages, figures
  or quotations. One topic for a 9-page chapter, as the task set.
- Cross-references, not repeated: empirical CAP regimens and severity (`community-acquired-pneumonia`); CSF,
  empirical meningitis regimens and dexamethasone (`mening-bacterial`); meningococcal and Hib vaccines for the
  asplenic patient (`meningococ-disease-prevention`).
- Tuning: 4 sections, 40 blocks, 10 questions (2, 2, 3, 3), 17 cards (5, 2, 5, 5), 1 picture.

## Verify

1. ACIP October 2024 vote, MMWR 2025;74(1):1-8 (Kobayashi et al.): PCV for all adults 50 and over; 19 to 49 with
   risk conditions; PCV20 or PCV21 alone, or PCV15 then PPSV23 (1 year; 8 weeks minimum for immunocompromise, CSF
   leak, cochlear implant). Previously PCV13 only or PPSV23 only: PCV20 or PCV21 at least 1 year later. Check the
   rule for adults who completed PCV13 plus PPSV23 (shared decision, 5 years) is not contradicted by the simplified text.
2. PCV21 (Capvaxive): FDA June 2024, adults only; "8 serotypes not in PCV20" (15A, 15C, 16F, 23A, 23B, 24F, 31,
   35B); leaves out several childhood serotypes (1, 5, 6B, 9V, 14, 18C, 19F, 23F, and 4). Text keeps it general.
3. CLSI M100 S. pneumoniae breakpoints as in the table (penicillin parenteral meningitis 0.06/0.12; non-meningitis
   2/4/8; oral penicillin V 0.06/0.12-1/2; ceftriaxone meningitis 0.5/1/2; non-meningitis 1/2/4). 2008 revision date.
4. Urinary antigen sensitivity "about 70 to 80% of bacteraemic pneumonia"; blood cultures positive in "about a
   quarter" of pneumococcal pneumonia.
5. India UIP PCV: launched May 2017 (HP, Bihar, parts of UP), MP and Rajasthan 2018, nationwide 2021; schedule 6
   weeks, 14 weeks, 9 months booster; Pneumosil WHO prequalification December 2019.
6. India AMR: AMRSN statement "most invasive isolates penicillin-susceptible by non-meningitis breakpoint;
   erythromycin and co-trimoxazole resistance common"; Vellore CSF cephalosporin non-susceptibility "about 15%"
   (matches the figure in `mening-bacterial`). ASIP citation: Manoharan A et al. Lancet Infect Dis 2017;17:305-12.
7. Indian adult guidance line ("Indian society guidance advises... older adults and risk conditions") is general:
   confirm against ICS/NCCP 2012 or API adult immunisation recommendations, or remove.
8. MALDI-TOF misidentification of S. mitis/oralis as pneumococcus: stated generally.
