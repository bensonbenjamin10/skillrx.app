# Media plan: measles (Harrison's 21e ch. 205, topic 1 of 1)

One topic for the chapter (pages 1607 to 1610, 4 pages). 1 picture placed, no video, 1 active lesson
(`b-measles-lesson`, the chapter's only lesson: an unvaccinated toddler from Koplik spots to her contacts).

- `h-measles-virus`: none placed. Wanted: Koplik spots on the buccal mucosa, and a child's trunk with confluent
  maculopapular rash (no face). OpenAlex (Europe PMC returned 503) found no CC BY case with a Koplik photo; the one
  rash photo series found (BMC Pediatr 2019, PMC6652017) shows an infant's face with only an eye bar, rejected as
  identifiable; an adult back rash (Pan Afr Med J 2026, PMC13331757) was too faint to teach.
- `h-measles-complications`: one picture, `b-measles-sspe-eeg` after `b-measles-sspe`: EEG with periodic
  high-voltage slow-wave complexes in SSPE. Teaches the EEG sign named in the text.
- `h-measles-dx-rx`: none. Tests and a dosing table; a picture would be decorative.
- `h-measles-prevent`: none. Schedules and contacts; the active lesson carries the case.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| measles-sspe-periodic-eeg | https://pmc-oa-opendata.s3.amazonaws.com/PMC11282383.1/cureus-0016-00000063258-i02.jpg | EEG: periodic slow-wave complexes in subacute sclerosing panencephalitis (Figure 2) | EEG: Cureus 2024;16(6):e63258, CC BY 4.0, via PMC | d76979c2cbcd1d57a74580f87cdd6d9a974f9db8eeebdd941c2bad4412779ef3 |

750 x 501 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY" (article: SSPE in an immunised
patient). Source caption: high-amplitude quasiperiodic slow-wave complexes time-locked with myoclonic jerks.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 205; `source.pages` is the whole chapter, 1607 to 1610. Guidelines cited by name only.
- Tuning: 4 sections, 34 blocks, 7 questions (2, 2, 2, 1), 14 cards, 1 picture, 1 lesson (5 steps).
- Rubella is compared only in passing; it has its own note `rubella-crs`.

## Verify

1. R0 12 to 18; airborne virus lingers up to 2 hours; fever 10 to 12 days and rash about 14 days after exposure.
2. Infectious 4 days before to 4 days after rash onset; isolation to day 4 of the rash.
3. Koplik spots 1 to 2 days before the rash, fading within 2 days of it.
4. Post-infectious encephalomyelitis about 1 in 1,000; SSPE median latency 7 to 10 years; highest risk if infected
   before 2 years.
5. Vitamin A doses (WHO): 50,000 / 100,000 / 200,000 IU on two consecutive days, third dose at 2 to 6 weeks if eye
   signs; "halves deaths in children under 2" (Cochrane).
6. Seroconversion about 85% at 9 months and about 95% at 12 months.
7. PEP: vaccine within 72 hours from 6 months; immune globulin within 6 days.
8. India: UIP MR at 9 to 12 and 16 to 24 months; MR campaign began 2017 for 9 months to 15 years; 2023 target missed;
   current elimination target 2026 (campaign 2025-26): confirm title and wording of the MoHFW source.
9. India fever-and-rash case definition for surveillance (MoHFW/WHO-NPSP).
10. 2022 Mumbai outbreak details and outbreak-response extra MR dose (9 months to 5 years; 6 months where infants
    affected): confirm against MoHFW 2022 advisory.
11. Measles vaccine in HIV unless severely immunosuppressed (WHO 2017 position paper).
