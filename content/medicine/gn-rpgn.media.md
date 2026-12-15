# Media plan: gn-rpgn (topic 2 of 3: rapidly progressive GN, anti-GBM, ANCA vasculitis and lupus nephritis)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed, no video. This topic holds the chapter's one active lesson (`b-gnr-lesson`, one RPGN patient taken from
recognition through serological sorting to induction, 5 steps, 6 minutes), closing `h-gnr-anca`.

- `h-gnr-rpgn`: one picture.
  1. `b-gnr-crescent-image`, after `b-gnr-def`: PAS-stained glomeruli, mesangial expansion (2A) and a cellular
     crescent (2B). Teaches what a crescent is and the "cellular, still salvageable" stage.
- `h-gnr-gbm`: one picture.
  2. `b-gnr-linear-image`, after `b-gnr-gbm`: immunofluorescence, linear IgG along capillary loops (3A) beside granular
     mesangial IgA (3B). Teaches the linear vs granular contrast that sorts crescentic GN.
- `h-gnr-anca`: the active lesson. A GPA saddle-nose photo was not used (identifiable faces).
- `h-gnr-lupus`: none. Classes are a table; a wire-loop micrograph would help and is a candidate for a later pass.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| gn-cellular-crescent-pas | https://pmc-oa-opendata.s3.amazonaws.com/PMC13496380.1/cureus-0018-00000113164-i02.webp | Kidney biopsy showing mesangial expansion and a cellular crescent (Figure 2) | Biopsy: Cureus 2026;18(7):e113164, CC BY 4.0, via PMC | 438cf146e66dd1ee29ac0a250bdcc3c9171eef904010e47c91bdbf04e0047e8c |
| gn-linear-igg-granular-iga-if | https://pmc-oa-opendata.s3.amazonaws.com/PMC13496380.1/cureus-0018-00000113164-i03.webp | Immunofluorescence showing linear IgG along the GBM and granular mesangial IgA (Figure 3) | Immunofluorescence: Cureus 2026;18(7):e113164, CC BY 4.0, via PMC | 36ec1802de367c027017d52c102a62b7396622fccd92134075ca439714c44333 |

Both from one CC BY case report (concurrent anti-GBM disease and IgA nephropathy); licence_code "CC BY" read from the
S3 .json. 1599 x 591 and 1599 x 595 px. Checked by eye: no text other than panel letters and arrows.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 314; `source.pages` 2331 to 2349. Guidelines cited by name.
- Scope: RPGN, crescent types, mimics, pulmonary-renal syndrome, anti-GBM, ANCA GN, lupus nephritis (pointer to the
  SLE chapter), MPGN and C3 glomerulopathy.
- Tuning: 4 sections, 42 blocks, 9 questions (2, 2, 3, 2), 20 cards (5, 5, 5, 5), 2 pictures, 1 lesson.
  Warm-up: `q-gnr-types`, `q-gnr-anca-tx`.

## Verify

1. ANCA positive in "about 90%" of pauci-immune crescentic GN.
2. Anti-GBM: "about a third" double-positive (literature 20 to 40%); plasma exchange about 14 days or until antibody
   undetectable; cyclophosphamide 2 to 3 months; KDIGO 2021 practice point on dialysis-dependent, 100% crescents, no
   lung haemorrhage; transplant after about 6 months antibody-negative.
3. KDIGO 2024 ANCA: rituximab preferred groups; cyclophosphamide (or combination) when creatinine above about
   4 mg/dL (354 micromol/L); plasma exchange "consider" thresholds (creatinine above 3.4 mg/dL / 300 micromol/L,
   dialysis, rapidly rising creatinine, DAH with hypoxaemia); avacopan wording; maintenance 18 months to 4 years.
4. ADVOCATE: non-inferior at 26 weeks, superior for sustained remission at 52 weeks.
5. KDIGO 2024 LN: biopsy threshold proteinuria 0.5 g a day or more; the four initial regimens; Euro-Lupus 500 mg every
   2 weeks x6; maintenance at least 3 years; proteinuria target below 0.5 g/g. Obinutuzumab approval for LN (FDA Oct
   2025, REGENCY): check date and India availability.
6. Iptacopan for C3 glomerulopathy (approved 2025): confirm.
7. "Kidney disease in about 40% of SLE, more in Asian and Indian patients": from memory; INSPIRE source named
   generically, reviewer to confirm or soften.
8. India pulmonary-renal block: NCDC leptospirosis and NCVBDC malaria guideline titles; scrub typhus as a pulmonary-renal
   mimic.
9. Lesson step 3: SpO2 89% with falling Hb used as "alveolar haemorrhage with hypoxaemia"; confirm wording matches KDIGO.

## Reviewer (15 Dec 2026)

Confirmed against KDIGO 2024 AAV executive summary: plasma exchange "consider" for creatinine above 3.4 mg/dL
(300 micromol/L), dialysis or rapidly rising creatinine, DAH with hypoxaemia; maintenance 18 months to 4 years;
avacopan a practice point. Rituximab-preferred groups and the 4 mg/dL cyclophosphamide line are from the full
guideline (not re-read; standard). ADVOCATE and KDIGO 2024 LN regimens, biopsy threshold 0.5 g/d, maintenance at least
3 years: consistent. Item 5: obinutuzumab FDA approval 19/20 Oct 2025 (Roche release) confirmed; text now says "in the
US"; India availability not confirmed so not stated. Item 6: iptacopan C3G approval 2025 accepted. Item 7: "more in
Indian patients" softened to Asian; INSPIRE now cited (Shobha V, Rheumatol Int 2021;41:887-94); unverified "presents
late" line removed. Item 8: added DHR-ICMR rickettsial guideline (Rahi M, IJMR 2015;141:417-22) for scrub typhus.
