# Media plan: enterovirus, parechovirus and reovirus infections (Harrison's 21e ch. 204, topic 1 of 1)

One topic for the chapter (pages 1601 to 1606, 6 pages). 3 pictures placed, no video, 1 active lesson
(`b-ent-lesson`, the chapter's only lesson: a child with AFP from report to 60-day review).

- `h-ent-family`: none. A virus-to-disease table teaches the map; a virion picture would be decorative.
- `h-ent-polio`: none placed. Wanted: a child's limb with flaccid asymmetric wasting after polio (no face). Not
  searched within the 20-minute cap; the AFM MRI in section 4 carries the anterior horn idea.
- `h-ent-mucocutaneous`: two pictures. `b-ent-hfmd-image` after `b-ent-hfmd`: palm with oval vesicles and papules
  (adult EV-A71 HFMD). `b-ent-herpangina-image` after `b-ent-herpangina`: vesicles and ulcers on the uvula and soft
  palate with the gums spared. Both teach a sign named in the text. A child HFMD photo series (J Clin Exp Dent 2015,
  PMC4483348) was rejected: its licence is CC BY 2.5, outside the licences the schema accepts.
- `h-ent-systemic`: one picture, `b-ent-afm-mri` after `b-ent-afm`: sagittal and axial T2 MRI with anterior horn
  lesions in EV-D68 AFM.
- `h-ent-dx-rx`: none. Tests and treatment are text.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| hfmd-palm-vesicles-adult | https://pmc-oa-opendata.s3.amazonaws.com/PMC11980013.1/cureus-0017-00000080348-i01.jpg | Hand, foot and mouth disease: vesicles and papules on the palm in an adult (Figure 1) | Photo: Cureus 2025;17(3):e80348, CC BY 4.0, via PMC | 27a11c75b4a2051a56ab4294e9cf6b6304d13930b44e5b4b5cc982b4562aa84d |
| herpangina-soft-palate | https://pmc-oa-opendata.s3.amazonaws.com/PMC11567903.1/PAMJ-48-133-g001.jpg | Herpangina: vesicles and ulcers on the uvula and soft palate (Figure 1) | Photo: Pan Afr Med J 2024;48:133, CC BY 4.0, via PMC | 061b649ce6c7f7a8df1a85b92cff34a369a4709abc3bb1ed76e97069a2008f86 |
| afm-ev-d68-cord-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC7014760.1/12879_2020_4829_Fig1_HTML.jpg | MRI: anterior horn T2 lesions of the cervical cord in EV-D68 acute flaccid myelitis (Figure 1) | MRI: BMC Infect Dis 2020;20:125, CC BY 4.0, via PMC | fe7c644c1d2af265e96c055b72012f7b30f1957a9177203fb1c3eecbc37a641a |

750 x 1077, 622 x 684 and 709 x 456 px. Licences checked in each PMC open-data JSON (`license_code` "CC BY") and in
the article XML (CC BY 4.0). Source captions: vesicles, blisters and pustules on the palm (adult HFMD with EV-A71);
ulcerative or vesicular lesion over the uvula; sagittal and transverse T2WI with abnormal signal of the anterior
horns C2 to C6. The herpangina photo shows the mouth and moustache only, no eyes. Europe PMC returned 503; found
through OpenAlex.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 204; `source.pages` is the whole chapter, 1601 to 1606. Guidelines cited by name only.
- Tuning: 5 sections, 43 blocks, 8 questions (1, 2, 2, 2, 1), 16 cards, 3 pictures, 1 lesson (4 steps).
- Viral meningitis in general sits in `mening-viral-csf`; this note keeps to the enterovirus-specific points.

## Verify

1. Polio outcomes: about 72% silent, about 24% minor illness, 1 to 5% meningitis, under 1% paralysis.
2. VAPP about 1 in 2.4 to 2.7 million doses; tOPV to bOPV switch April 2016; wild type 2 eradicated 2015, type 3 2019.
3. India: last wild case 13 January 2011 Howrah; SEARO certified 27 March 2014; UIP bOPV birth, 6, 10, 14 weeks and
   16 to 24 months booster; fIPV 6 and 14 weeks; third fIPV at 9 months from 2023 (confirm launch date).
4. AFP: under 15, two stools 24 hours apart within 14 days, 2 to 8 °C, 60-day follow-up; India's non-polio AFP
   target at least 2 per 100,000 (global standard 1, 2 in endemic or high-risk countries); stool adequacy 80%.
5. EV-A71 warning signs list (WHO WPRO 2011 HFMD guide).
6. Kerala 2022 'tomato flu' identified as HFMD due to CVA16 and CVA6: confirm the Lancet Respir Med 2022 citation
   and the virology reports.
7. Enteroviral meningitis CSF: early neutrophil predominance.
8. AFM: EV-D68 rarely in CSF; IVIG and steroids unproven (CDC 2023 interim considerations).
9. Parechovirus A3 missed by enterovirus PCR; CSF often acellular.
10. Novel OPV2 genetic stability (WHO EUL 2020).

## Review (reviewer agent, 17 Dec 2026)

Fixed:
- 'Tomato flu' source: the cited "Chavan VR et al., Lancet Respir Med 2022" was a wrong author (the letter is by
  Chavda VP et al.) and that letter was widely criticised for presenting HFMD as a new disease. Replaced with the
  Kerala Institute of Advanced Virology typing (coxsackievirus A16 and A6, reported Sept 2022) and Sah R et al.,
  Lancet Reg Health Southeast Asia 2022;7:100096.
- HFMD palm caption: the article's patient (48-year-old man, EV-A71 confirmed in blood, CVA16 negative) also had
  plaque psoriasis that flared; caption now says so, and the visible lesions near the finger bases include pustules.
- Pearl reworded: "Echoviruses and all enteroviruses are the commonest cause" was garbled.

Confirmed: India's last wild case Howrah 13 Jan 2011; SEARO certified 27 March 2014; tOPV to bOPV switch April 2016;
WPV2 eradicated 2015, WPV3 2019; WPV1 only in Pakistan and Afghanistan; third fIPV dose at 9 months from 1 Jan 2023
(state launch reports, MoHFW UIP); AFP definition (under 15, or any age if polio suspected), two stools at least
24 hours apart within 14 days, 2 to 8 °C, 60-day follow-up, NP-AFP target at least 2 per 100,000 in India, 80% stool
adequacy (MoHFW/NPSP field guide); nOPV2 WHO EUL Nov 2020 for its greater genetic stability; EV-A71 warning signs
(WHO WPRO 2011); EV-D68 AFM rarely in CSF, IVIG and steroids unproven (CDC). Still uncertain: none material.

Pictures: all three viewed; captions match. Palm: vesicles and pustules on a red, papular palm. Herpangina: white
vesicles and ulcers on the soft palate and uvula, arrowed; moustache and mouth only, no eyes. MRI: sagittal T2 with
red brackets around C2 to C6, axial with arrows at both anterior horns. All three: PMC JSON `license_code` "CC BY",
article XML CC BY 4.0, sha256 re-computed from fresh S3 downloads and matching the blocks.
