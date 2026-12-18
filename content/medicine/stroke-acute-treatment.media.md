# Media plan: stroke-acute-treatment (topic 2 of 3: thrombolysis, thrombectomy and the first days)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 3 pictures placed,
no video. This topic holds the chapter's one active lesson (`b-sact-lesson`, thrombolysis at a district hospital, 5
steps, 6 minutes), closing the thrombolysis section; only its question follows.

- `h-sact-ivt`: none placed; the lesson is the media. Doses and contraindications are tables.
- `h-sact-evt`: pictures `b-sact-evt-before` and `b-sact-evt-after` after `b-sact-evt-what` (picture pass 18 Dec):
  frontal DSA of one patient, left M1 occlusion, then TICI 3 reperfusion after thrombectomy (PMC13817782 Figs 2 and 3,
  CC BY 4.0, 1501 x 1828 and 1356 x 1669, no face, no brand).
- `h-sact-care`: none. BP targets and care bundle are a table and a list.
- `h-sact-complications`: picture `b-sact-oedema-image` after `b-sact-oedema` (picture pass 18 Dec): serial CT of two
  large MCA infarcts, one with stable midline shift and one swelling to 16 mm by day 5 (PMC13870785 Fig 1, 1600 x 790,
  no face, no brand). No open-licence before-and-after hemicraniectomy CT was found. Licence: CC BY-NC 4.0, so the
  block uses licence agreement, LEGAL-PENDING.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| m1-occlusion-dsa-before | https://pmc-oa-opendata.s3.amazonaws.com/PMC13817782.1/gr2.webp | Angiogram before thrombectomy: left M1 middle cerebral artery occlusion (Figure 2) | Angiogram: Radiol Case Rep 2026;21(12):7140-4, CC BY 4.0, via PMC | 84a64babad58f6d09d50b1a4e4ca1c7f5793ccfa98cf3e722bb6eddcbdbecf7f |
| m1-tici3-dsa-after | https://pmc-oa-opendata.s3.amazonaws.com/PMC13817782.1/gr3.webp | Angiogram after thrombectomy: complete reperfusion of the left middle cerebral artery, TICI 3 (Figure 3) | Angiogram: Radiol Case Rep 2026;21(12):7140-4, CC BY 4.0, via PMC | 9549484406f7636e09da032c495e2580ab933322ab711214952c9979a1faed9e |
| malignant-mca-midline-shift-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13870785.1/acc-005902f1.webp | Serial CT of large MCA infarcts: slow versus rapid midline shift progression (Figure 1) | MRI and CT: Acute Crit Care 2026;41(4):848-59, CC BY-NC 4.0, via PMC (licence agreement, LEGAL-PENDING) | 12c0291e6bacac27ad245f9e0ece9fcddca5ef362cc7aaf42c6dd3074cc17a15 |

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 427 (pages 3335 to 3347). Own words; guideline 2026 AHA/ASA early management of
  acute ischaemic stroke (checked against a summary of the published guideline: tenecteplase 0.25 mg/kg COR 1; 0.4
  mg/kg no benefit; streptokinase harm; EVT large core ASPECTS 3 to 5 at 6 to 24 h COR 1; ASPECTS 0 to 2 at 0 to 6 h
  2a; basilar NIHSS 10 or more, PC-ASPECTS 6 or more COR 1; dominant proximal M2 2a; distal and non-dominant M2 COR 3;
  BP below 140 after EVT harm; glucose 140 to 180; glibenclamide no benefit).
- Tuning: 4 sections, 38 blocks, 11 questions (3, 3, 3, 2), 18 cards (5, 4, 5, 4). Warm-up: `q-sact-dose`,
  `q-sact-largecore`.

## Verify

1. Contraindication list as tabled, especially DOAC within 48 hours "unless tests show no drug effect" (2026 wording
   may differ), and whether the 2026 guideline keeps aPTT and LMWH items.
2. Door-to-needle "under 60 minutes, faster where possible" and door-in-door-out 120 minutes.
3. Extended IVT windows: 4.5 to 9 h with perfusion penumbra; wake-up within 9 h of sleep midpoint; LVO 4.5 to 24 h
   without EVT access (TRACE-III) as 2b.
4. Post-lysis neuro checks (every 15 min for 2 h, 30 min for 6 h, hourly to 24 h), from the 2019 guideline.
5. sICH management: cryoprecipitate 10 units, repeat for fibrinogen below 150 mg/dL; tranexamic acid 1 g over 10 min.
6. Aspirin 160 to 325 mg within 24 to 48 h (Indian practice often uses 150 mg or 300 mg tablets).
7. India block: an Indian-made tenecteplase is approved by CDSCO for acute ischaemic stroke; check its labelled dose
   (reported as 0.2 mg/kg) against the guideline 0.25 mg/kg before any dose is quoted. Telestroke statements kept
   general; the "Pandian JD et al." review source should be pinned to one paper by the reviewer.
8. "About one in three treated patients less disabled" for EVT (HERMES, NNT about 2.6 for one-point mRS shift).
9. Hemicraniectomy over 60 (DESTINY II): survival with mostly severe disability.

## Review (reviewer agent, 15 Dec 2026)

- Confirmed against the 2026 AHA/ASA guideline (Prabhakaran et al., Stroke 2026; AHA "Top things to know"; EVToday
  June 2026 summary): tenecteplase 0.25 mg/kg max 25 mg, 0.4 mg/kg not recommended; non-disabling deficits no IVT,
  DAPT instead; 4.5 to 9 h IVT with perfusion penumbra (2a); EVT ICA/M1 0 to 6 h NIHSS 6+, ASPECTS 3 to 10; 6 to 24 h
  ASPECTS 3 to 5 age under 80, no mass effect (1); ASPECTS 0 to 2 within 6 h (2a); basilar NIHSS 10+, PC-ASPECTS 6+
  within 24 h (1); SBP under 140 for 72 h after successful EVT harmful; glucose 140 to 180, intensive control not
  recommended; glibenclamide not recommended; sICH: CBC, INR, aPTT, fibrinogen, CT, cryoprecipitate or TXA.
- FIXED: India block now states the CDSCO-approved Indian tenecteplase dose (0.2 mg/kg; CDSCO SEC Neurology and
  Psychiatry minutes 2024, reported by Medical Dialogues) and that it differs from the guideline 0.25 mg/kg. Sources
  pinned (Pandian JD et al. Lancet 2020 on stroke systems in LMICs). The unverified "Indian Stroke Association
  guidelines" source removed.
- FIXED: BP table, thrombectomy row: at or below 185/110 before EVT, 180/105 for 24 h after (was 180/105 before).
- Still uncertain (left hedged, not quoted as a class): exact 2026 wording on DOAC within 48 h (quick references
  call it relative, see guideline Table 8); TRACE-III LVO 4.5 to 24 h class; post-lysis neuro-check schedule
  (2019 protocol); cryoprecipitate 10 units and TXA 1 g (2019 wording).
