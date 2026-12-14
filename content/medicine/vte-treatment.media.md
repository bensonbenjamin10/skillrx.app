# Media plan: vte-treatment (topic 2 of 2: treating DVT and PE)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 0 pictures, no
video, no active lesson (the chapter's lesson is in `vte-diagnosis`).

- `h-vtet-start`: none. Drug regimens are a table; a picture of tablets or a syringe would be decorative.
- `h-vtet-duration`: none. Durations are a table; no image teaches them.
- `h-vtet-highrisk`: none placed. Candidate for later: a catheter thrombectomy picture (PMC13830035 Fig 5 shows the
  retrieved clot, CC BY) was seen but judged weak teaching; an own flowchart of PERT options could replace prose, but
  the algorithm block already does that job.
- `h-vtet-after`: none placed. An IVC filter on an abdominal film would teach recognition, but none was searched for
  within the chapter's 20-minute picture cap; candidate for a later pass.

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
