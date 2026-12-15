# Media plan: mucormycosis (Harrison's 21e ch. 218, topic 1 of 1)

One topic for the chapter (pages 1680 to 1684, under 10 pages). 1 picture placed, no video, 1 active lesson
(`b-mucor-lesson`, the chapter's only lesson).

- `h-mucor-host`: none. Mechanisms (angioinvasion, iron, hosts) and epidemiology are prose and a list; a picture
  of a spore or a map would be decorative.
- `h-mucor-forms`: none placed. A palatal or turbinate eschar would teach the sign well; the one open-licence photo
  found (PMC13741928, Figure 1) shows the lower face and beard beside a blurred face panel, so it was rejected under
  the no-faces rule. Wanted later: an intraoral photo of a black palatal eschar with no face, or a nasal endoscopy
  frame of a black turbinate.
- `h-mucor-diagnosis`: one picture, after `b-mucor-tissue`: KOH, H and E, culture and LPCB panels of Mucorales
  (micrograph). Teaches the broad, nearly aseptate hyphae that make the same-day diagnosis.
  Wanted later: an MRI with the black turbinate sign.
- `h-mucor-treat`: none. Treatment is a sequence, taught by the active lesson.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| mucor-koh-histology-culture | https://pmc-oa-opendata.s3.amazonaws.com/PMC13635613.1/CCR3-14-e73683-g001.webp | KOH mount, tissue section, culture and sporangia of Mucorales (Figure 2) | Micrograph: Clin Case Rep 2026;14(10):e73683, CC BY 4.0, via PMC | 51414718f29be3a2c4856968e6381a45e64151db448c6103ff4b86169430e75f |

Licence read from the S3 JSON: `license_code` "CC BY". 1064 x 271 px. No faces, no brand names.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 218; `source.pages` is the whole chapter, 1680 to 1684. Guidelines cited by name only.
- Tuning: 4 sections, 37 blocks, 8 questions (2 per section), 16 cards (5, 4, 4, 3 by section), 1 lesson (5 steps).

## Verify

1. India burden estimate "near 14 per 100,000" (Prakash and Chakrabarti, J Fungi 2019) and "many times" the
   high-income rate (they say about 80 times).
2. "More than 45,000 CAM cases reported" by mid-2021 (Health Minister's statement, July 2021: about 45,374).
3. MoHFW letter of 20 May 2021 asking states to notify mucormycosis under the Epidemic Diseases Act 1897.
4. COSMIC (Sen et al., Indian J Ophthalmol 2021): most patients diabetic (about 78%) and most given steroids (about
   87%); wording kept qualitative.
5. ECMM/MSG 2019: L-AmB 5 mg/kg/day first line (strong), 10 mg/kg/day for CNS; isavuconazole and posaconazole
   (IV or DR tablet) as alternatives, salvage and step-down; amphotericin B deoxycholate only when no alternative.
6. Hyphal width "about 6 to 16 micrometres" (sources vary from 5 to 25).
7. Reversed halo sign, 10 or more nodules and pleural effusion as pointers to Mucorales over Aspergillus in
   neutropenia (Chamilos et al. CID 2005; ECMM 2019).
8. Honavar staging: stage 3 substages simplified into one row; check wording against Indian J Ophthalmol 2021.
9. Posaconazole trough target (ECMM: above about 1 mg/L) left as "needs trough levels".
10. Isolated renal mucormycosis "reported mainly from India" (Chakrabarti series, Apophysomyces).
11. Retrobulbar amphotericin (TRAMB) described as weak evidence; no dose given.

## Review (reviewer agent, 15 Dec 2026)

Checked every block, question, card and lesson step against ECMM/MSG ERC 2019 (Cornely, Lancet Infect Dis 2019),
the ICMR CAM advisory (May 2021), COSMIC and the Patel studies. No clinical errors found.

- Items 1 to 5, 7, 9 confirmed: Prakash and Chakrabarti 2019 (about 140 per million, about 80 times high-income
  rates); about 45,374 CAM cases by July 2021; MoHFW letter of 20 May 2021; COSMIC (diabetes about 78%, steroids
  about 87%); ECMM 2019 L-AmB 5 to 10 mg/kg/day (10 in CNS), isavuconazole and posaconazole as alternatives,
  deoxycholate only if nothing else; reversed halo, 10 or more nodules and effusion point to Mucorales.
- Added: Patel A et al., Clin Microbiol Infect 2020;26:944 (pre-COVID multicentre series) and Patel A et al.,
  Emerg Infect Dis 2021;27(9) (287 patients; uncontrolled diabetes commonest; appropriate steroid dose in only
  49/146; 12-week mortality 45.7%), with one sentence in `b-mucor-india`.
- Item 6: 6 to 16 micrometres is the usual textbook range (some sources up to 25); kept.
- Item 8: Honavar staging rows match stages 1 to 4 (substages 3a to 3d and 4a to 4d collapsed); kept.
- Items 10, 11: kept qualitative (renal disease and Apophysomyces from Indian series; TRAMB weak evidence, no dose).
- Still uncertain: none that changes a key.
