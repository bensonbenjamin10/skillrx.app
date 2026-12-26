# Media plan: Body temperature under anaesthesia and malignant hyperthermia (Morgan & Mikhail 7e, chapter 52)

- `h-tm-cold`: graph of the three phases of core temperature (after the table)
- `h-tm-mhwhat`: none. Triggers are a table
- `h-tm-crisis`: graphs of pulse, temperature, carbon dioxide and ventilation in a real crisis; the decision is an algorithm
- `h-tm-after`: none. The safe anaesthetic is a list

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| core-temperature-three-phases | https://pmc-oa-opendata.s3.amazonaws.com/PMC8394549.1/ijerph-18-08749-g001.jpg | Graph: three phases of core temperature under general anaesthesia (Figure 1) | Graph: Int J Environ Res Public Health 2021;18(16):8749, CC BY 4.0, via PMC | cc1d1f4d50301969e3f2ab3bb2949f0591236b73c354bceebec2b4ff8d7743f6 |
| malignant-hyperthermia-co2-temperature-trend | https://pmc-oa-opendata.s3.amazonaws.com/PMC8202553.1/medi-100-e25859-g002.jpg | Graphs: heart rate, temperature, CO2 and ventilation in malignant hyperthermia (Figure 2) | Graphs: Medicine (Baltimore) 2021;100(23):e25859, CC BY 4.0, via PMC | 5af7925c15a50bc9fc4669d18492b7f32accc151fe88144023755cbd6c83c8b9 |

## Drawings wanted

- Muscle cell with its calcium store: normal gate opening and closing, gate stuck open with carbon dioxide, heat and potassium coming out, dantrolene on the gate. After `b-tm-mech`

## Coverage map

- Introduction, control, phases of cooling, harm, probe sites, prevention, babies, shivering -> `h-tm-cold`
- Mechanism, inheritance, triggers, linked diseases -> `h-tm-mhwhat`
- Signs, roles in the team, dantrolene, support, other causes of heat -> `h-tm-crisis`
- Testing, susceptible patient, jaw spasm, India -> `h-tm-after`
- Therapeutic cooling after cardiac arrest -> left out: belongs to resuscitation

## Verify

- Deepened 26 Dec 2026 (writer pass; not yet reviewed by a second agent). New facts:
  - Probe in the lower third of the oesophagus, about 40 cm from the front teeth; bladder follows slowly: PMC8394549.
  - Prewarming narrows the difference between core and limbs: PMC13789111.
  - Reactions in 1 in 10,000 to 1 in 250,000 anaesthetics: PMC12652105. Dantrolene acts on the ryanodine receptor, and deaths fell from over 70% to under 5% with early treatment: PMC13825844.
  - Trend graphs: carbon dioxide 36 to over 70 mmHg within minutes, highest temperature 37.1 °C before dantrolene: PMC8202553 (a patient with myotonic dystrophy).
  - The temperature graph shows the first steep phase ending at about 40 minutes; the note's "first hour" is the usual teaching.
- Earlier checks, kept:
Review, 25 Dec 2026 (second agent).
- Confirmed: NICE CG65, last updated 14 December 2016 and still current; every number read on the NICE page (36 °C, 30 minutes, 21 °C, 500 mL, 37 °C, irrigation 38 to 40 °C, no indirect thermometers); PROTECT 9.9 against 9.6% (PMID 35390321); dantrolene doses, targets, charcoal filters, 2 to 3 times ventilation, amiodarone, urine above 2 mL/kg an hour (QRH 3-8 v.2, page read); 20 mg in 60 mL, 250 mg in 5 mL, 36 plus 24 vials, relapse 20% at a mean of 13 hours (PMC9717737); flush 10 L/min, 60 to 100 minutes for newer machines, reassess every 10 minutes (PMC12860801).
- India: not widely available (PMC13328901); one of five earlier Indian reports used dantrolene (PMC6939565); Pune shared stock, two deaths (The Bridge Chronicle, 5 July 2025, a news report). It is not known whether the Pune scheme is running.
- Corrected: the India claim that case reports describe families who found the drug too late (the reports do not say so; all five patients survived); machine flush time; relapse figure; jaw spasm "a good share".
- Added: PROTECT, babies, other causes of heat, two questions.
- Differs from the surgery anaesthesia note only in the repeat interval: 5 minutes here (QRH), about 10 there (European and Japanese guidance). The note says both.
- Checked in sources, 26 Dec 2026:
  - Pethidine 12.5 to 25 mg for shivering: confirmed. Systematic review, PMID 11812718: 25 mg, number needed to treat 1.3 at 5 min; 12.5 mg used in a trial (2025, PMC12351510).
  - Heat loss by route: confirmed. Overview for perianaesthesia nurses, 2022, PMC9015883: radiation most, then convection.
  - Methylene blue warning by FDA: confirmed. FDA drug safety communication, 26 July 2011 (fda.gov).
