# Media plan: DOACs, fibrinolytics and anticoagulants around procedures (ch. 118, topic 3 of 3)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). No picture,
no video, one active lesson (the chapter's only lesson).

- `h-dc-drugs`: none. Dosing and kidney rules are a table (`b-dc-table`); nothing visible to show.
- `h-dc-safety`: none. Interactions and reversal are prose and a table.
- `h-dc-lytics`: none. A coronary angiogram before and after lysis was considered; Europe PMC was unavailable (HTTP
  503) during the picture window, and an angiogram teaches the STEMI note more than this drug note.
- `h-dc-periop`: active lesson `b-dc-lesson`, "Hip replacement on apixaban". A periprocedural plan is a short chain
  of decisions (procedure risk, stop schedule, no bridge, restart); making each call teaches it and counters reflex
  bridging better than the PAUSE and BRIDGE tables.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 118; `source.pages` 924 to 940. No block-level pages, figures or quotations.
  Scope: DOAC pharmacology and dosing, interactions, bleeding risk, a reversal summary (full reversal in
  `coag-dic-reversal`), fibrinolytics (STEMI use in `stemi`, stroke use in `stroke-acute-treatment`), and
  periprocedural management. VTE plans in `vte-treatment`; HAS-BLED in `af-stroke-prevention`.
- Tuning: 4 sections, 37 blocks, 8 questions (2, 2, 2, 2), 17 cards (5, 4, 4, 4), 0 pictures, 1 lesson.

## Verify

1. DOAC renal fractions (dabigatran 80%, rivaroxaban about 35%, apixaban about 27%, edoxaban 50%).
2. AF dose reductions: dabigatran 110 mg (EU) criteria; rivaroxaban 15 mg CrCl 15 to 49; apixaban two of three;
   edoxaban 30 mg criteria (EHRA 2021, ESC 2024).
3. VTE regimens: rivaroxaban 15 mg twice daily 21 days; apixaban 10 mg twice daily 7 days; extended 2.5 mg / 10 mg.
4. DOAC contraindications: RE-ALIGN, INVICTUS, TRAPS; Child-Pugh limits.
5. Reversal: idarucizumab 5 g; andexanet; 4F-PCC about 50 units/kg (consistent with `coag-dic-reversal`).
6. Fibrinolytic doses: alteplase STEMI accelerated regimen; stroke 0.9 mg/kg (max 90); PE 100 mg over 2 h;
   tenecteplase STEMI 30 to 50 mg by weight, half dose 75 or over (STREAM-2 / ESC 2023); stroke 0.25 mg/kg max 25 mg
   (AHA/ASA, ESO 2023); reteplase 10 + 10 units.
7. ICH rate about 1% with STEMI lysis.
8. Tamil Nadu STEMI programme (Alexander T et al., JAMA Cardiol 2017): confirm citation; tenecteplase made in India.
9. PAUSE (JAMA Intern Med 2019) schedule and outcome rates (major bleeding under 2%, ATE under 1%).
10. BRIDGE (NEJM 2015): ATE 0.4% vs 0.3%, major bleeding 3.2% vs 1.3%.
11. Bridging indications per CHEST 2022 (mechanical mitral, older valves, recent stroke, VTE within 3 months,
    severe thrombophilia).
12. ASRA 2018 LMWH neuraxial intervals (12 h prophylactic, 24 h treatment).

### Reviewer (15 Dec 2026)

- Fixed: andexanet now "where licensed (withdrawn in the US, December 2025)" in the reversal table, summary and card,
  matching `coag-dic-reversal`. Lytic contraindication: ischaemic stroke within 6 months (3 months in ACC/AHA), matching
  `stemi` and ESC 2023; card updated. "Kerala STEMI network" removed (not verified). Bridging table caption now "may
  still be bridged (CHEST 2022)", since CHEST 2022 bridging advice is conditional.
- Confirmed: Tamil Nadu-STEMI programme (Alexander T et al., JAMA Cardiol 2017); PAUSE schedule (JAMA Intern Med
  2019; 3,007 patients, major bleeding 1.35 to 1.85%, ATE 0.16 to 0.6%); BRIDGE 0.4 vs 0.3% ATE, 3.2 vs 1.3% bleeding;
  ESC 2024 / EHRA dose-reduction criteria; ASRA 2018 LMWH intervals (Monday-morning last apixaban dose gives the
  ASRA 72 hours before a Thursday spinal); tenecteplase half dose at 75 or over (STREAM-2, ESC 2023).
