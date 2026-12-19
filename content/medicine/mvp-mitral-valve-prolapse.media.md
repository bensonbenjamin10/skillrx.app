# Media plan: mvp-mitral-valve-prolapse (chapter 265, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). No picture, no
video, no active lesson. The chapter is 2 pages, so the topic is kept short on purpose (3 sections, 22 blocks, below
the brief's usual 30): proportionate, as the task asked.

- `h-mvp-what`: picture `b-mvp-echo-img` after `b-mvp-def` (picture pass, 18 Dec 2026): parasternal long-axis echo of
  bileaflet prolapse, both leaflets bulging into the LA, chambers labelled (J Cardiovasc Dev Dis 2026, CC BY 4.0). No
  annular line drawn; the caption names the 2 mm rule.
- `h-mvp-signs`: none. The signs are sounds; a phonocardiogram schematic (click moving towards S1 on standing) would
  help and could be drawn as a Decode-style diagram later.
- `h-mvp-care`: none. A cardiac MRI of mitral annular disjunction would suit residents; the one CC BY cine frame found
  in the picture pass (PMC13315537) was too hard to read at phone width. Left for later.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| mvp-bileaflet-plax-echo | https://pmc-oa-opendata.s3.amazonaws.com/PMC13705107.1/jcdd-13-00492-g001.webp | Parasternal long-axis echocardiogram, bileaflet mitral valve prolapse into the left atrium (Figure 1) | Echo: J Cardiovasc Dev Dis 2026;13(10):492, CC BY 4.0, via PMC | c8992db05c2fd162422edf3624ed478709f5b0f018cc3590a33444182271ffd3 |

Licence read from the PMC S3 .json (license_code "CC BY", 4.0 in the article). Size 1599 x 1066. No face, no brand name.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e chapter 265; `source.pages` is the whole chapter, 1999 to 2000.
- Cross-references: grading and timing of surgery for primary MR are taught in `mr-mitral-regurgitation`; rheumatic
  disease in `ms-diagnosis`; PVCs and their work-up in `pvc-nsvt-aivr`.
- Tuning: 3 sections, 22 blocks, 6 questions (2, 1, 3), 12 cards (4, 4, 4), 0 pictures. Warm-up `q-mvp-stand`,
  `q-mvp-ie`.

## Verify

1. Prevalence 2 to 3% (Framingham, Freed NEJM 1999); 2 mm in parasternal long axis.
2. Handgrip row of the manoeuvre table: click later, murmur may be louder from more MR. Check the wording.
3. Arrhythmic MVP markers per the 2022 EHRA consensus (bileaflet, female, inferior T inversion, complex PVCs, MAD,
   LGE of papillary muscles or inferobasal wall).
4. No IE prophylaxis for MVP (ESC 2023; AHA 2021 statement); no antiplatelet for MVP alone.
5. Echo every 3 to 5 years without significant MR (ACC/AHA 2020 stage A/B suggestions).
6. WHF 2023 criteria named for separating rheumatic from degenerative prolapse; check the phrasing of "excessive
   leaflet tip motion" vs prolapse.

## Review (reviewer agent, 17 Dec 2026)

No pictures to check. No errors found. Confirmed: 1 (Freed NEJM 1999, 2.4%; >2 mm in parasternal long axis); 2 handgrip row acceptable (afterload up, click later, MR murmur may be louder); 3 (2022 EHRA consensus markers); 4 (ESC 2023: no prophylaxis outside the high-risk group; native valve disease including degenerative valves is intermediate risk, no routine prophylaxis; clindamycin dropped from regimens); 5 (ACC/AHA 2020); 6 (WHF 2023 criteria; "excessive leaflet tip motion" is the rheumatic AMVL prolapse feature). Consistent with `mr-mitral-regurgitation` (Barlow vs FED, repair preferred, Carpentier II).
