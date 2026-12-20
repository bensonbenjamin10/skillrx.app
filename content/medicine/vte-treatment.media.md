# Media plan: vte-treatment (topic 2 of 2: treating DVT and PE)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture (18 Dec picture pass), no
video, no active lesson (the chapter's lesson is in `vte-diagnosis`).

- `h-vtet-start`: none. Drug regimens are a table; a picture of tablets or a syringe would be decorative.
- `h-vtet-duration`: none. Durations are a table; no image teaches them.
- `h-vtet-highrisk`: none placed. Candidate for later: a catheter thrombectomy picture (PMC13830035 Fig 5 shows the
  retrieved clot, CC BY) was seen but judged weak teaching; an own flowchart of PERT options could replace prose, but
  the algorithm block already does that job.
- `h-vtet-after`: `b-vtet-filter-image` after `b-vtet-filter` (kind: scan; 18 Dec picture pass), frontal fluoroscopy
  of a retrievable IVC filter over the lumbar spine, for recognition on a film.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| ivc-filter-fluoroscopy | https://pmc-oa-opendata.s3.amazonaws.com/PMC12998537.1/ytag154f2.jpg | Fluoroscopy during placement of an inferior vena cava filter (Figure 2) | Fluoroscopy: Eur Heart J Case Rep 2026;10(3):ytag154, CC BY 4.0, via PMC | 4a515de9d43c66c2fc820ba58a7e9cabdde6486c5db8a7c9131883aebe54d8f1 |

## Drafting notes (builder, 14 Dec 2026)

- Source: Harrison's 21e, chapter 279; `source.pages` 2091 to 2100. No block-level pages or quotations.
- Scope: anticoagulant choice and doses, duration, special groups (cancer, pregnancy, APS, rifampicin), low-risk home
  treatment, high-risk and intermediate-high PE, filters, prophylaxis, CTEPH and post-thrombotic syndrome.
- Tuning: 4 sections, 42 blocks, 11 questions (3, 3, 3, 2), 18 cards (5, 5, 5, 3), 0 pictures, no lesson. Warm-up:
  `q-vtet-dabigatran`, `q-vtet-peitho`.

## Verify

1. DOAC regimens: apixaban 10 mg BD x 7 d then 5 mg BD; rivaroxaban 15 mg BD x 21 d then 20 mg OD; dabigatran 150 mg BD
   and edoxaban 60 mg OD after at least 5 days parenteral; edoxaban 30 mg criteria (CrCl 15 to 50, weight 60 kg or less,
   P-gp inhibitors).
2. UFH 80 U/kg bolus then 18 U/kg/h; aPTT 1.5 to 2.5 x; warfarin overlap at least 5 days and INR 2 or more for 24 h.
3. India block: warfarin on NLEM 2022 (check); "generic rivaroxaban and dabigatran have brought prices down" stated
   generally, without prices.
4. Rifampicin with DOACs: avoid (EHRA practical guide); rifampicin lowering INR. NTEP reference is for TB regimens only;
   reviewer may prefer an EHRA source.
5. Extended reduced-dose apixaban 2.5 mg BD (AMPLIFY-EXT) and rivaroxaban 10 mg OD (EINSTEIN-CHOICE) "after 6 months".
6. Cancer VTE: ASH 2021 preference for DOAC over LMWH; edoxaban (Hokusai VTE Cancer) and rivaroxaban (SELECT-D) more
   GI bleeding; apixaban (Caravaggio) not.
7. Pregnancy: stop therapeutic LMWH 24 h before neuraxial anaesthesia or planned delivery (RCOG 37b).
8. CHEST 2021: isolated distal DVT serial imaging 2 weeks; subsegmental PE surveillance.
9. Lysis regimens and timings (ESC 2019 table): alteplase 100 mg over 2 h, accelerated 0.6 mg/kg over 15 min max 50 mg;
   streptokinase 250,000 IU over 30 min then 100,000 IU/h 12 to 24 h, or 1.5 million IU over 2 h; UFH continued during
   alteplase, paused during SK/UK; benefit up to 14 days. Contraindication list as ESC 2019.
10. PEITHO (Meyer, NEJM 2014): fewer decompensations, more major bleeding and haemorrhagic stroke, no mortality
    difference at 7 days.
11. PREPIC2 (Mismetti, JAMA 2015); SOX (Kahn, Lancet 2014); CLOTS (graduated stockings after stroke); post-thrombotic
    syndrome "up to a third or more".
12. Padua 4 or more; enoxaparin 40 mg OD; 4 weeks LMWH after major abdominal or pelvic cancer surgery.
13. CTEPH after PE "a few percent"; V/Q preferred screening (ESC/ERS 2022 PH guideline).
14. India prophylaxis source "Indian consensus guidelines on VTE prophylaxis (Parakh R et al.)": confirm the citation
    exists and its year, or replace.

## Review (reviewer agent, 15 Dec 2026)

Checked against ESC 2019 PE, 2026 AHA/ACC acute PE guideline, ASH 2020 (treatment), ASH 2021 (cancer), ASH 2018
(prophylaxis), CHEST 2021, RCOG 37b, EHRA 2021 NOAC guide, ESC/ERS 2022 PH.

1. Confirmed: DOAC regimens, edoxaban 30 mg criteria, enoxaparin doses.
2. Confirmed: UFH 80 U/kg then 18 U/kg/h; aPTT 1.5-2.5x; warfarin overlap >=5 days and INR >=2 for 24 h.
3. Confirmed in the NLEM 2022 PDF: warfarin, heparin, enoxaparin and dabigatran are listed; text now says so.
4. Fixed: rifampicin reference changed from NTEP to Steffel J et al., 2021 EHRA Practical Guide on NOACs (avoid DOACs
   with rifampicin).
5. Confirmed: reduced-dose extended apixaban/rivaroxaban after 6 months (ESC 2019 IIa). Reworded: bleeding "close to
   that of aspirin or placebo" (EINSTEIN-CHOICE vs aspirin, AMPLIFY-EXT vs placebo).
6. Fixed: cancer VTE. DOAC preferred by ASH 2021 and CHEST 2021; ESC 2019 only accepts edoxaban/rivaroxaban as an
   alternative to LMWH (was "preferred ... by ESC"). Exceptions reworded (luminal GI/GU, especially unresected).
7. Confirmed: RCOG 37b 24 h stop of therapeutic LMWH; 6 weeks postpartum, 3 months total minimum.
8. Fixed: CHEST 2021 isolated distal DVT: anticoagulate if the clot extends at all (distal or proximal), not only into
   the popliteal vein. Subsegmental PE: "ESC and most clinicians" changed to "many clinicians" (ESC 2019 gives no
   recommendation).
9. Confirmed: lysis regimens, UFH continued with alteplase and stopped with SK/UK, 48 h best and up to 14 days,
   contraindication table matches ESC 2019.
10. Confirmed: PEITHO. Fixed: "trials under way" was out of date: HI-PEITHO (NEJM 2026, ultrasound-facilitated CDT,
    primary composite 4.0% vs 10.3%, no excess major bleeding, no mortality difference) and PRAGUE-26 (ESC Congress
    2026, conventional CDT, 0.7% vs 6.8%, bleeding 4.6% vs 5.0%) now summarised in one sentence without numbers.
11. Fixed: PREPIC2 endpoint was recurrent PE, not PE deaths. SOX, CLOTS and PTS frequency confirmed.
12. Confirmed: Padua >=4, enoxaparin 40 mg. Clarified 4 weeks LMWH after major abdominal or pelvic cancer surgery.
13. Confirmed: CTEPH a few percent; V/Q screening (ESC/ERS 2022).
14. Fixed: "Parakh R et al." citation exists (Parakh, Kakkar, Kakkar, JAPI 2007;55:49-70) but is titled "Management of
    venous thromboembolism" and is old; replaced by the NAMS task force report on VTE (Ann Natl Acad Med Sci India 2024),
    and the ENDORSE source by the Indian subset paper (Pinjala R, Indian J Med Res 2012). Text now gives the figure
    (fewer than 1 in 5 at-risk patients given prophylaxis).
15. Summary point on starting before imaging now says "high or intermediate" probability, matching the text and ESC 2019.
