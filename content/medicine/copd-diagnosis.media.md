# Media plan: COPD, causes, diagnosis and assessment (topic 1 of 2)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed, no video, no active lesson (the chapter's one lesson is in `copd-management`, the first two hours of a
hypercapnic exacerbation).

- `h-cpd-causes`: none. Risk factors are a list and a table; a photo of a smoky kitchen would be decorative and would
  likely show a face.
- `h-cpd-pathology`: none placed. A labelled CT of centrilobular emphysema (upper-lobe holes centred on the lobule)
  beside the panlobular CT in `h-cpd-aatd` would teach the contrast; the only open-licence candidate found
  (PMC13566781, Fig 1a) had tiny CT panels inside a multi-panel genomics figure, rejected. A Decode-style schematic of
  the acinus (centriacinar vs panacinar vs paraseptal) is a good later addition.
- `h-cpd-diagnosis`: picture `b-cpd-cxr-image` after `b-cpd-tests`: PA chest X-ray of advanced COPD with arrows on
  hyperinflation, flat diaphragms and a narrow heart (kind: scan). Teaches the signs listed in `i-cxr`.
  A spirometry volume-time and flow-volume loop (scooped expiratory limb) would also teach; none found in time.
- `h-cpd-assess`: none. GOLD grades and ABE groups are a table and an algorithm.
- `h-cpd-aatd`: picture `b-cpd-aatd-image` after `b-cpd-aatd`: two axial HRCT slices of panlobular emphysema in PiZZ
  AATD, worst at the bases (kind: scan). Teaches what "panacinar, lower lobe" looks like.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| copd-cxr-hyperinflation | https://pmc-oa-opendata.s3.amazonaws.com/PMC12477075.1/cureus-0017-00000091178-i01.jpg | Chest radiograph of advanced COPD with hyperinflation and flattened diaphragms (Figure 1) | X-ray: Cureus 2025;17(8):e91178, CC BY 4.0, via PMC | 4b2fbd5b8e09c250f18f90668ab88dccb78813baff39c768e74c77d012e34173 |
| copd-aatd-panlobular-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13163515.1/diagnostics-16-01329-g002.jpg | HRCT of extensive bilateral panlobular emphysema in alpha-1 antitrypsin deficiency (Figure 2) | CT: Diagnostics (Basel) 2026;16(9):1329, CC BY 4.0, via PMC | 00844da89131a5aac5938ea57c3de819ee2a74cde24a66d03bf0ebbc356c5318 |

Licences checked on the PMC open-data JSON: both `license_code` "CC BY". Sizes 750 x 1001 and 698 x 863. No names,
brands or faces visible (the X-ray carries only an "R" side marker). Rejected: PMC13163515 Fig 1 chest X-ray (551 px,
below 640); PMC13566781 Fig 1 (CT panels too small within a multi-panel figure).

## Drafting notes (author, 14 Dec 2026)

- Source: Harrison's 21e, chapter 292; `source.pages` is the chapter's whole range 2180 to 2189. No block-level pages,
  figure numbers or quotations. Written from knowledge of the chapter and the named guidelines; no book PDF.
- Scope: topic 1 holds definition, risk factors (smoking, biomass, TB), pathology and physiology, diagnosis,
  GOLD grades and ABE groups, and alpha-1 antitrypsin deficiency. Treatment, eosinophil-guided ICS, non-drug care and
  exacerbations are topic 2 (`copd-management`); `b-cpd-eos-pearl` only names the eosinophil cut-offs.
- Tuning: 5 sections, 41 blocks, 8 questions (1, 2, 2, 2, 1), 19 cards (4, 4, 4, 4, 3), 2 pictures, no lesson.

## Verify

1. India burden wording ("among the top causes of death", "a large share have never smoked") is kept general on
   purpose; check against the India State-Level Disease Burden Initiative (Lancet Glob Health 2018) and later GBD
   India papers before adding any number.
2. "A large minority of households, mostly rural, still cook on biomass": NFHS-5 clean cooking fuel figure (about
   59% of households) to confirm.
3. Bidis "deliver more tar and carbon monoxide than cigarettes": commonly cited; confirm a source.
4. GOLD etiotype list (G, D, C, P, I, A, U) as in GOLD 2023 to 2026; confirm "vaping" and "cannabis" sit under C.
5. Salbutamol 400 micrograms and testing 10 to 15 minutes after; borderline ratio 0.60 to 0.80 to repeat (GOLD).
6. mMRC grade 2 wording and CAT range 0 to 40.
7. AATD: PiZZ serum level "about 10 to 15% of normal"; severe deficiency cut-off "below about 11 micromol/L (roughly
   50 to 57 mg/dL)"; WHO advice to test every COPD patient once (WHO 1997 memorandum, carried by GOLD).
8. "Augmentation therapy seldom available in India": no Indian source found; soften if contradicted.
9. Never-smoker biomass COPD "more airway disease, less emphysema": from comparative CT studies; confirm.
10. Post-TB lung disease standards cited as Int J Tuberc Lung Dis 2021 (Migliori et al, first international
    standards); confirm citation.

## Review (reviewer agent, 14 Dec 2026)

Checked against GOLD 2027 (Nov 2026, latest), GOLD 2026 and ICS/NCCP(I) 2013. Fixed: ABE group E is now 1 or more
moderate or severe exacerbations in the past year (GOLD 2026 key changes, goldcopd.org); A and B have none; algorithm,
trap, summary, question q-cpd-group-e and two cards updated. CT once in every patient where available (GOLD 2027).
Pre-COPD now includes PRISm as one of its types (GOLD 2027). ABG threshold SpO2 below 92% (GOLD). GOLD 2025 references
updated to GOLD 2027.
Confirmed: (4) etiotypes G, D, C (incl. vaping, cannabis), P, I, A, U (GOLD 2023 on). (5) 400 micrograms, 10 to 15
minutes, repeat if 0.60 to 0.80. (6) mMRC 2 wording, CAT 0 to 40. (7) PiZZ 10 to 15%, below 11 micromol/L, WHO 1997.
(10) Migliori et al, Int J Tuberc Lung Dis 2021;25(10):797-813. (2) NFHS-5: about 59% of households use clean fuel.
Still uncertain: (1), (3), (8), (9) kept general, no numbers added.

## Review, completed (second reviewer agent, 15 Dec 2026)

Re-checked the earlier reviewer's edits; all kept. Sources: GOLD 2026 key changes (goldcopd.org, 10 Nov 2025: group E
= 1 or more moderate or severe exacerbations); UMN pharmacy GOLD 2026 summary; Healio 9 Nov 2026 on GOLD 2027 (CT at
least once in all patients where available; six pre-COPD types, the first preserved-ratio impaired spirometry).
Fixed now: ABE algorithm outcomes A and B said "few exacerbations" (now "no exacerbations"); memory cue of
q-cpd-group-e still taught "two at home, or one in hospital" (now "since GOLD 2026, one is enough").
