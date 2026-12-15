# Media plan: syphilis-stages-serology-treatment (topic 1 of 1, ch. 182: Syphilis)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). One picture placed,
no video. This topic holds the chapter's one active lesson (`b-syp-lesson`: sorting four serology reports, the prozone,
and what a successful titre fall looks like), in `h-syp-serology`.

- `h-syp-stages`: one picture. After `b-syp-secondary`: secondary syphilis rash on forearms, palms and soles
  (`b-syp-palms-image`, photo, no face). Teaches what the palm and sole spots look like and how subtle they are. A
  chancre photo was wanted too; the candidates found were on the face or genitals with identifying context, so none.
- `h-syp-serology`: none; the active lesson and `b-syp-reverse-algorithm` carry it. A darkfield picture of
  spirochaetes would help a little; none licence-checked in time.
- `h-syp-treat`: none. Regimens are a table; a vial photo would show brand names.
- `h-syp-neuro-congenital`: none. A Hutchinson teeth or Argyll Robertson picture would teach, but none was found
  under CC BY without an identifiable face. Next pass.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| syphilis-secondary-palms-soles | https://pmc-oa-opendata.s3.amazonaws.com/PMC13065257.1/cureus-0018-00000106619-i01.jpg | Secondary syphilis rash on forearms, palms and soles (Figure 1) | Photo: Cureus 2026;18(4):e106619, CC BY 4.0, via PMC | 7f57b82636eb57532ca30684b41de14783d8d732fc19418d9315c26473e62168 |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 182 (Syphilis); `source.pages` is the whole chapter, 1406 to 1412. No block-level
  pages, figure numbers or quotations. Guidelines cited by name only.
- One topic: the chapter is 7 pages. Cross-references in `b-syp-crossref` to fever-of-unknown-origin and
  enceph-viral-hsv (there are no fuo-* slugs; the FUO note is `fever-of-unknown-origin`).
- Tuning: 4 sections, 46 blocks, 7 questions (2, 1, 2, 2 per section), 20 cards (5, 5, 5, 5), 1 picture, 1 lesson.

## Verify

1. CDC 2021 definition of early latent as acquired within the past 12 months; WHO 2016 cut-off of 2 years.
2. CDC 2021: CSF examination not required before treatment in isolated ocular or otic syphilis without other
   neurological signs (`b-syp-lp`).
3. CDC 2021 partner notification windows: 3 months plus duration of symptoms (primary), 6 months (secondary),
   1 year (early latent); simplified in `b-syp-followup`.
4. Follow-up titre schedule and success criteria (fourfold fall within 12 months early, 24 months late latent).
5. Neonatal aqueous penicillin G 50,000 units/kg every 12 hours for the first 7 days, then every 8 hours, total 10 days.
6. Benzathine penicillin shortage: United States shortage from 2023, FDA-allowed temporary import (Extencilline);
   past Indian shortages (wording kept general on purpose).
7. NACO colour-coded kits: Kit 3 white (benzathine penicillin 2.4 MU + azithromycin 1 g) and Kit 4 blue (doxycycline
   100 mg twice daily for 15 days + azithromycin 1 g). Confirm the current NACO kit chart.
8. Dual HIV-syphilis rapid test in Indian antenatal care: scale of use in the national programme.
9. EMTCT validation targets: 95% ANC testing and treatment coverage; congenital syphilis 50 or fewer per 100,000
   live births (WHO 2021 global guidance).
10. "About a third" of untreated people develop tertiary disease (Oslo study figure); incubation 10 to 90 days.
11. Late latent missed-dose rules were left out on purpose; add only if verified (CDC 2021 gives intervals by pregnancy status).
