# Media plan: cryptococcosis (Harrison's 21e ch. 215, topic 1 of 1)

One topic for the chapter (pages 1667 to 1669, 3 pages). 1 picture placed (reused), no video, no active lesson:
the step-by-step cryptococcal meningitis case already lives in `hiv-opportunistic-infections` (`b-hivo-lesson`), and
a second walk of the same case would repeat it. The note cross-refers to the HIV notes in prose where needed.

- `h-crypto-host`: none. Organism, risk groups and lung disease are prose and a list; a pigeon or a culture plate
  would be decorative. Wanted later: CT of a pulmonary cryptococcal nodule in a normal host.
- `h-crypto-mening`: one picture, after `b-crypto-tests`: India ink of CSF with a budding capsulated yeast and its
  clear halo. Teaches what the capsule looks like and links it to the CrAg test. **Reused** from
  `hiv-opportunistic-infections` (same file, same sha256): title and credit copied exactly. Wanted later: MRI with
  gelatinous pseudocysts in the basal ganglia (searched; Europe PMC timed out within the time cap).
- `h-crypto-treat`: none. Regimens are a table; pressure management and ART timing are prose, pearl and traps.
- `h-crypto-screen`: none. A numbered pathway; a picture would not add to it.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| hiv-crypto-india-ink | https://pmc-oa-opendata.s3.amazonaws.com/PMC13714501.1/fmed-13-1970390-g003.webp | India ink mount of cerebrospinal fluid showing a budding, capsulated Cryptococcus neoformans yeast (Figure 3) | Micrograph: Front Med (Lausanne) 2026;13:1970390, CC BY 4.0, via PMC | 1e96a4d88bc3f95d8ec5ad80438c7d4c0bdd51634ca685c811dad58f3d1ecf19 |

Already in the library from `hiv-opportunistic-infections` (reused picture: same title and credit). 900 x 1196 px.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 215; `source.pages` is the whole chapter, 1667 to 1669. Guidelines cited by name only.
- Tuning: 4 sections, 37 blocks, 8 questions (1, 2, 3, 2 by section), 14 cards, 0 lessons.
- Agrees with `hiv-opportunistic-infections` (single 10 mg/kg L-AmB, therapeutic LPs, no steroids, ART at 4 to 6
  weeks, pre-emptive fluconazole 800/400/200).

## Verify

1. WHO 2022: L-AmB 10 mg/kg single dose + flucytosine 100 mg/kg/day + fluconazole 1,200 mg/day for 14 days;
   consolidation fluconazole 800 mg/day for 8 weeks; maintenance 200 mg/day.
2. WHO 2022 alternatives: AmB-d 1 mg/kg/day + 5FC 7 days then fluconazole 1,200 mg 7 days; fluconazole 1,200 +
   5FC 14 days; L-AmB 3 to 4 mg/kg/day + fluconazole 1,200 for 14 days when no flucytosine.
3. Stopping maintenance: at least 1 year, CD4 200 or more, or 100 or more with suppressed viral load (WHO 2022).
4. CrAg screening at CD4 under 100, consider under 200; pre-emptive fluconazole 800 mg 2 weeks, 400 mg 8 weeks,
   then 200 mg; ART 2 weeks after starting pre-emptive fluconazole if no meningitis.
5. "About one in five HIV-related deaths" from cryptococcal meningitis (Rajasingham et al., Lancet Infect Dis 2022
   estimated 19%).
6. India ink misses about one in five in HIV (sensitivity about 80%); CrAg LFA near 99% in CSF.
7. Therapeutic LP threshold 25 cm; drain to below 20 cm or by half (IDSA 2010; WHO).
8. IDSA 2010 non-HIV: AmB + 5FC at least 4 weeks (6 if neurological complications); transplant L-AmB + 5FC 2
   weeks, then fluconazole 400 to 800 mg for 8 weeks, then 200 mg for 6 to 12 months.
9. C. gattii isolated from Eucalyptus camaldulensis in India (Chakrabarti et al., Med Mycol 1997); NACO advanced
   HIV disease package naming CrAg screening (NACO 2021 guidelines). Check the exact NACO wording.
10. Flucytosine availability in India: "long been hard to obtain". Check current supply before sign-off.
11. CSF white cells "under 50/µL" typical in HIV; opening pressure over 25 cm in most.
