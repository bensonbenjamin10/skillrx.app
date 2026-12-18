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

## Review (reviewer agent, 17 Dec 2026)

Fixed:
- Vitamin A pearl: "halves measles deaths in children under 2 in trials" mixed the WHO figure with the Cochrane
  under-2 subgroup (a larger reduction). Now "WHO credits it with cutting measles deaths by about half".
- Outbreak block: the 6-month dose is not "where infants are affected" but where infants under 9 months make up more
  than 10% of cases (MoHFW advisory to states, 23 Nov 2022: extra MR dose 9 months to 5 years in vulnerable areas).
  Source line renamed to that advisory.
- India source renamed to its real title: National Zero Measles-Rubella Elimination Campaign 2025-26, launched by
  MoHFW on 24 April 2025 (World Immunisation Week) with a 2026 elimination target (AIR News, ThePrint).

Confirmed (Verify items): 1-4, 7 (CDC measles clinical overview and PEP); 5 WHO vitamin A doses 50,000 / 100,000 /
200,000 IU on two days, third dose 2 to 6 weeks if eye signs; 8 UIP MR 9-12 and 16-24 months, 2017 campaign
9 months to 15 years, 2023 goal missed, 2026 target; 10 as fixed above; 11 WHO 2017 position paper (vaccinate HIV
unless severely immunosuppressed). Item 6 (85% / 95%) kept as the classic teaching figures; WHO 2017 quotes higher
medians (about 90% at 9 to 11 months, 99% from 12 months), so it is an under-statement, not an error.

Picture: viewed. EEG shows three periodic bursts across the channels, one circled; alt and caption match. Licence
CC BY in the PMC JSON and CC BY 4.0 in the article XML; sha256 re-computed from a fresh S3 download and matches.
