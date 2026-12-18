# Media plan: icu-critical-care-essentials (Harrison's 21e ch. 300, topic 1 of 1)

One line per level-1 section: the media it has, or none and why (`docs/agents/content-media.md` §1). 0 pictures placed.
This topic holds the chapter's one active lesson (`b-icu-lesson`, the morning ABCDEF round: wake-up trial safety
screen, breathing trial, extubation).

- `h-icu-scores`: none. Scores are tables of numbers; the comparison table `b-icu-scores-table` does the work and a
  picture of a score sheet would be decorative.
- `h-icu-vent`: none placed. A pressure-time waveform showing peak and plateau pressure during an inspiratory hold
  would teach `b-icu-pressures`; no open-licence (CC BY or CC0) figure could be searched: Europe PMC search returned
  503 for the whole run. Candidate for an own Decode-style schematic (origin `own`): a volume-control pressure trace
  with an inspiratory hold, labels "peak", "plateau", "PEEP", and the two gaps "resistance" and "driving pressure".
- `h-icu-sedation`: none. The RASS and drugs are tables; the lesson carries the bundle as practice.
- `h-icu-daily`: none. Feeding, prophylaxis and weakness are decisions, not things to see.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 300 as in book.json; `source.pages` 2217-2224. No block-level pages, figure numbers
  or quotations; own words from knowledge of the chapter and the guidelines in `source.guidelines`.
- One topic for this 8-page chapter, per the task. Cross-referred, not repeated: SOFA table and sepsis bundle
  (sepsis-recognition, sepsis-management), ARDS lung-protective ventilation, PEEP and prone (ards-management), shock
  (shock-*), CIP/CIM and GBS differential (neuroicu-brain-and-nerves).
- Tuning: 4 sections, 47 blocks, 9 questions (2, 3, 2, 2), 18 cards, 1 lesson of 4 steps and 5 minutes, 1 India
  block. Warm-up `q-icu-peak`, `q-icu-camicu`, each re-asked after its teaching block.

## Verify

1. SOFA-2 (2025): published in JAMA 2025 (Ranzani, Singer et al.); the note states only that it updates SOFA for
   modern support and keeps six organs scored 0 to 4. Check the description.
2. APACHE II: 12 variables, 0 to 71, worst in first 24 hours; SAPS 3 within 1 hour of admission.
3. MoHFW 2024 ICU admission and discharge guidelines: exact year (drafted late 2023, reported January 2024) and the
   three points stated (organ failure admits; futility or advance directive; refusal respected).
4. INDICAPS citation (Divatia JV et al., Indian J Crit Care Med 2016) and the claim that infection is the leading
   reason for admission.
5. ATS/ACCP 2017: inspiratory pressure augmentation (5 to 8 cmH2O) preferred over T-piece for the first SBT; NIV after
   extubation for high-risk patients. SBT stop criteria as listed.
6. VAP prevention: SHEA/IDSA/APIC 2022 compendium wording on toothbrushing and the move away from chlorhexidine.
7. PADIS 2018: RASS target, propofol or dexmedetomidine over benzodiazepines, against routine haloperidol/atypical/
   statin; dexmedetomidine for agitated delirium blocking extubation. A 2025 SCCM focused update exists; check it
   changes nothing stated here.
8. Pun BT et al., Crit Care Med 2019: 15,226 adults, 68 ICUs; outcomes listed.
9. ESPEN 2023: 70% of energy needs in week 1, protein towards 1.3 g/kg/day, PN within 3 to 7 days if EN impossible.
   EFFORT Protein (Lancet 2023): harm signal in AKI.
10. REVISE (NEJM 2024): pantoprazole cut clinically important upper GI bleeding in ventilated adults, no mortality
    difference, no significant pneumonia increase. PREVENT (NEJM 2019) adjunct IPC.
11. NICE-SUGAR target values (intensive 81 to 108 mg/dL; conventional 180 or less).
12. ICU-acquired weakness: MRC sum score below 48/60 (ATS 2014 guideline).

## Review (reviewer agent, 17 Dec 2026)

Fixed:
- PADIS: added the SCCM 2025 focused update (Crit Care Med 2025): dexmedetomidine suggested over propofol for light
  sedation (bradycardia caveat); no recommendation for or against antipsychotics in delirium; melatonin suggested for
  sleep. Updated `b-icu-sedation`, `b-icu-delirium-manage`, cards `c-icu-padis-drug`, `c-icu-haloperidol`, summary
  `p-padis`, `q-icu-sedative` whyRight; added to `source.guidelines`. Source: AACN summary of the 2025 update;
  sccm.org focused-update page.
- MoHFW ICU guidelines: dated 2023, released 2 January 2024 (Business Standard, The Print, IJME 2024). Text now says
  "January 2024".
- INDICAPS (Indian J Crit Care Med 2016;20(4):216-25, 4,038 adults, 120 ICUs): "infection the leading reason for
  admission" not verifiable; replaced with what the paper reports (1,455 of 4,038, over a third, with suspected or
  proven infection on the study day).

Verify list, confirmed:
1. SOFA-2 (JAMA 2025): six organs 0 to 4, updated for modern support. Confirmed as described.
2. APACHE II 12 variables, 0 to 71, worst first 24 h; SAPS 3 within 1 h. Confirmed.
3. MoHFW: see above. Three points (organ failure admits; futility/advance directive; refusal respected) confirmed in
   news reports of the guideline.
4. INDICAPS: see above.
5. ATS/ACCP 2017: pressure augmentation 5 to 8 cmH2O for first SBT; preventive NIV for high-risk. Confirmed.
6. SHEA/IDSA/APIC 2022: toothbrushing essential; chlorhexidine oral care no longer recommended. Confirmed.
7. PADIS 2018 statements correct for 2018; 2025 update changes two of them, now stated (above).
8. Pun 2019: 15,226 adults, 68 ICUs. Confirmed.
9. ESPEN 2023 (70% week 1, protein towards 1.3 g/kg, PN 3 to 7 days) and EFFORT Protein AKI signal. Confirmed.
10. REVISE (NEJM 2024) and PREVENT (NEJM 2019). Confirmed.
11. NICE-SUGAR 81 to 108 vs 180 or less. Confirmed.
12. MRC sum below 48/60 (ATS 2014). Confirmed.

Consistency: prone threshold (P/F below 150), 6 mL/kg and plateau 30 or less agree with `ards-management` and
`sepsis-management`; MAP and glucose targets agree with `shock-*`, `stroke-acute-treatment`.

Pictures: one Europe PMC search tried at review (17 Dec): HTTP 503 again. None added.
