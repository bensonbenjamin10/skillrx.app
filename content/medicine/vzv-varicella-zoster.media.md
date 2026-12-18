# Media plan: varicella-zoster virus (Harrison's 21e ch. 193, topic 1 of 1)

One topic for the chapter (pages 1479 to 1482, 4 pages). 2 pictures (18 Dec picture pass), no video, 1 active lesson
(`b-vzv-lesson`, the chapter's only lesson: zoster ophthalmicus from Hutchinson sign to vaccine).

- `h-vzv-chickenpox`: `b-vzv-chickenpox-image` after `b-vzv-rash` (kind: photo; 18 Dec picture pass), an adult trunk
  with chickenpox lesions at every stage side by side (no face).
- `h-vzv-zoster`: `b-vzv-zoster-image` after `b-vzv-zoster` (kind: photo; 18 Dec picture pass), grouped vesicles in a
  band along the left T5 to T6 dermatomes, front and back views (no face). (The earlier candidate, Cureus
  2026;18(9):e116398 Figure 1, stays rejected: no visible vesicles.)
- `h-vzv-dx-rx`: none. Drug table and traps; a Tzanck picture sits in `hsv-herpes-simplex`.
- `h-vzv-prevent`: none. The active lesson carries the zoster case.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| varicella-trunk-all-stages | https://pmc-oa-opendata.s3.amazonaws.com/PMC12554347.1/cureus-0017-00000093301-i01.jpg | Primary varicella, lesions in varying stages on the anterior chest and abdomen (Figure 1) | Photo: Cureus 2025;17(9):e93301, CC BY 4.0, via PMC | 298f8bf5b9e5824647413687728d152bbcca35e26e5fad8ac4b709307681aa40 |
| zoster-thoracic-dermatome | https://pmc-oa-opendata.s3.amazonaws.com/PMC13661086.1/jmc-17-11-651-g001.webp | Herpes zoster, grouped vesicles along the left T5 to T6 dermatomes (Figure 1) | Photo: J Med Cases 2026;17(11):651-4, CC BY 4.0, via PMC | d2a689ca44d87d43c122c2d10c06cdd20ce7cc351f49f575667f38c3c985c15b |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 193; `source.pages` is the whole chapter, 1479 to 1482. Guidelines cited by name only.
- Tuning: 4 sections, 34 blocks, 8 questions, 15 cards, 1 lesson (5 steps).
- VZV encephalitis and vasculopathy are left to `enceph-viral-hsv` beyond one table row.

## Verify

1. Incubation 10 to 21 days; infectious 1 to 2 days before rash until all crusted.
2. Congenital varicella syndrome about 1 to 2% with infection before 20 weeks (RCOG 2015: about 1% before 13
   weeks, 2% at 13 to 20 weeks).
3. Neonatal VZIG window: maternal rash 5 days before to 2 days after delivery (RCOG; some sources 7 days after).
4. VZIG timing: within 10 days of exposure (RCOG 2015; CDC "as soon as possible, up to 10 days"); oral
   acyclovir from day 7 after exposure where VZIG is unavailable (UKHSA 2023 guidance).
5. Varicella vaccine post-exposure within 3 to 5 days; 2 adult doses 4 to 8 weeks apart; avoid pregnancy for a
   month after.
6. Antiviral doses: acyclovir 800 mg x5/day; valacyclovir 1 g tds 7 days; famciclovir 500 mg tds.
7. PHN definition 90 days; "up to a third of over-80s" (wording; check against cohort data).
8. RZV: two doses 2 to 6 months apart; ACIP age 50 and over, and 19 and over if immunocompromised (ACIP 2022);
   efficacy more than 90%. Availability in India since 2023 on the private market; check the Indian adult
   immunisation document named in the India block (API 2023 update) and its exact title.
9. IAP ACVIP varicella schedule (two doses, 15 months and 3 to 6 months later or at 4 to 6 years); India serosurvey
   source (Lokeshwar et al., Indian Pediatr 2000): confirm citation.
10. Steroids do not prevent PHN (Cochrane 2023 review).

## Review (reviewer agent, 15 Dec 2026)

- Items 1 to 6, 10: consistent with CDC/ACIP varicella guidance, RCOG GTG 13, UKHSA 2023 and Cochrane; no change.
- Item 7: "up to a third of over-80s" not verified; replaced with "rare under 50 and steadily commoner with each decade".
- Item 8: ACIP 2022: RZV for 50+ and 19+ immunodeficient/immunosuppressed (FDA label 18+). Note keeps ACIP 19. India source replaced: API "Indian Consensus Guidelines on Adult Immunization" (2024 first edition; 2026 update recommends RZV at 50+ and 18+ high-risk/immunocompromised); India block updated to say so. The "2023 update" title could not be found.
- Fixed: localised zoster in a healthy patient needs standard precautions with lesions covered (CDC isolation guideline), not contact precautions.
- Item 9: IAP schedule kept generic (two doses); Lokeshwar et al. Indian Pediatr 2000;37:714-9 matches memory, not re-fetched.
- Consistent with `enceph-viral-hsv` (IV acyclovir 10 mg/kg 8-hourly; steroids often added for vasculopathy).
