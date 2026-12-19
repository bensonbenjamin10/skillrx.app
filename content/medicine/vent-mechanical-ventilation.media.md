# Media plan: vent-mechanical-ventilation (topic 1 of 1, Harrison's 21e ch. 302: mechanical ventilatory support)

One line per level-1 section: what media it has, or none and why. 0 pictures placed. The chapter's one active lesson
is here (`b-vent-lesson`, closing `h-vent-wean`): failing NIV, settings for an obstructed patient, the readiness
screen, the first SBT and extubation to preventive NIV. Why: a chain of timed calls is learnt by making them.

- `h-vent-when`: none. NIV indications are a table (`b-vent-niv-table`); a mask photo would be decorative.
- `h-vent-modes`: none. Modes and the peak/plateau pattern are tables. Pressure and flow waveforms would teach
  auto-PEEP, but the one search (Europe PMC, "ventilator waveform auto-PEEP") found only schematics in
  physiology papers, not bedside screens; a Decode-style redraw of a flow-time curve that fails to reach zero is a
  candidate for later.
- `h-vent-protect`: none. DOPES is a mnemonic and an algorithm (`b-vent-dopes-alg`).
- `h-vent-wean`: the active lesson; the ATS/ACCP 2017 table. No picture teaches an SBT.
- `h-vent-complications`: none. VAP prevention is a list; a chest X-ray of VAP is non-specific.

Cross-references: ARDS ventilation, PEEP tables, prone, ECMO and HFNO/ROX in `ards-definition` and `ards-management`
(numbers agree: 6 mL/kg PBW, plateau 30 or less, driving pressure about 15, PBW formula). NIV in COPD agrees with
`copd-management` (pH 7.35 or less, recheck at 1 to 2 hours). Cardiogenic oedema in `cshock-pulmonary-oedema`.
Note: the brief's "arf-*" slugs are acute rheumatic fever (ch. 359), not acute respiratory failure; no acute
respiratory failure note exists, so none is cross-referred.

## Pictures to import

None.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 302; `source.pages` 2230 to 2234 (whole chapter). No block-level pages, figures or
  quotations. One topic: the chapter is 5 pages.
- Tuning: 5 sections, 46 blocks, 10 questions (2, 3, 1, 3, 1), 19 cards (4, 5, 3, 5, 2), 0 pictures, 1 lesson.

## Verify

1. ERS/ATS 2017 NIV guideline (Rochwerg, ERJ 2017): strong for COPD hypercapnic acidosis (pH 7.35 or less) and
   cardiogenic pulmonary oedema; conditional for immunocompromised, post-operative, palliative, chest trauma,
   weaning hypercapnic patients, and prevention in high-risk post-extubation; conditional against in established
   post-extubation failure; no recommendation for de novo hypoxaemic failure and asthma.
2. NIV tidal volume above about 9 to 10 mL/kg PBW predicting failure in de novo hypoxaemia (Carteaux, CCM 2016:
   9.5 mL/kg).
3. ERS 2022 HFNO guideline (Oczkowski, ERJ 2022): HFNO over COT and over NIV in hypoxaemic ARF (conditional);
   FLORALI (Frat, NEJM 2015) 90-day mortality lower with HFNO (secondary outcome).
4. ISCCM NIV guideline for Indian ICUs (Chawla et al., IJCCM 2020): exact title and recommendations as stated.
5. Starting settings (rate 14 to 18, flow 60 L/min, SpO2 92 to 96%, 88 to 92% in COPD) are common teaching, not a
   single guideline.
6. PReVENT (Simonis, JAMA 2018): 4 to 6 vs 8 to 10 mL/kg PBW in non-ARDS, no difference in ventilator-free days.
7. OSCILLATE (Ferguson, NEJM 2013): higher mortality with HFOV.
8. ATS/ACCP 2017 (Ouellette/Schmidt, Chest/AJRCCM 2017): SBT with inspiratory pressure augmentation 5 to 8 cmH2O
   (conditional); sedation-minimising protocols (conditional); preventive NIV for high-risk after more than 24 h
   (strong); protocolised rehabilitation (conditional); liberation protocols (conditional); cuff leak test in high
   risk for stridor and steroids at least 4 h before extubation, no repeat test (conditional).
9. SBT failure criteria (rate above 35, SpO2 below 90%, HR above 140 or 20% change, SBP above 180 or below 90);
   RSBI 105 (Yang and Tobin, NEJM 1991).
10. ABC trial (Girard, Lancet 2008): paired SAT and SBT, lower 1-year mortality.
11. Esteban (NEJM 2004): NIV for established post-extubation failure, higher ICU mortality. Hernández (JAMA 2016,
    two trials): HFNO vs COT in low risk; HFNO non-inferior to NIV in high risk.
12. Weaning categories (Boles, ERJ 2007); TracMan (Young, JAMA 2013).
13. SCCM PADIS 2018: propofol or dexmedetomidine over benzodiazepines; light sedation.
14. SHEA/IDSA/APIC 2022 VAP update: chlorhexidine oral care not recommended routinely; circuit changes only when
    soiled; subglottic drainage for those expected to need more than 48 to 72 h; cuff pressure 20 to 30 cmH2O.
15. India VAP organisms and carbapenem resistance (ICMR AMRSN annual report 2023); ICMR 2019 treatment guidelines'
    advice on de-escalation and 7-day courses for VAP.
16. MoHFW Standard Treatment Guidelines for snakebite (2017): title and year.

### Reviewer (15 Dec 2026)
Confirmed against ERS/ATS 2017 NIV (Rochwerg), ATS/ACCP 2017 liberation (Ouellette/Schmidt), ERS 2022 HFNO (Oczkowski),
FLORALI, Carteaux 2016, PReVENT, OSCILLATE, ARMA, ABC, Esteban 2004, Hernández 2016, TracMan, SCCM PADIS 2018,
SHEA/IDSA/APIC 2022: items 1–3, 6–14 as stated. Fixed: simple weaning is "more than half" (Boles about 69%; WIND
about 55%), not "about half". Items 4, 5, 15, 16 kept as named sources/common teaching (ISCCM IJCCM 2020 and MoHFW
snakebite STG 2017 exist). Consistent with ards-management (ATS 2024, plateau 30, driving pressure 15, HFNO/ROX) and
copd-management (NIV at pH 7.35 or less, SpO2 88–92%).
