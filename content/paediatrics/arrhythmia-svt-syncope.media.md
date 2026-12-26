# Media plan: Fast, slow and fainting: SVT, heart block, syncope and sudden death

- `h-arr-read`: none. An ECG strip of SVT would help; no pictures in this set.
- `h-arr-svt`: none. The steps are an algorithm.
- `h-arr-danger`: none. ECG strips of torsades and complete block would help later.
- `h-arr-faint`: none. The story table does the work.

## Coverage map

- Disturbances of rate and rhythm (484): `b-arr-five` to `b-arr-qt`
- Sudden death (485): `b-arr-genes`, `b-arr-case`, `b-arr-scd`
- Syncope (84): `b-arr-syn` to `b-q-arr-faint`
- Left out: cardiac arrest steps (`shock-sepsis-arrest-pals`), breath-holding spells in detail (`seiz-febrile-status-epilepticus`), ablation technique and device programming

## Verify

Confirmed while building:
- SVT rates, adenosine 0.1 then 0.2 mg/kg (at most 6 and 12 mg), shock 0.5 to 1 then 2 J/kg: DOSES.md and `shock-sepsis-arrest-pals`. IAP SVT STG 2022 (Ch-036) starts at 0.5 J/kg and allows 0.3 mg/kg adenosine; its adenosine ceiling is 12 mg.
- Propranolol 1 mg/kg 8-hourly, flecainide 3 to 6 (infants 6 to 8) mg/kg/day, verapamil barred under 1 year, 33% outgrow SVT after 1 year, heart defect in 20%: IAP Ch-036.
- Wide QRS above 0.09 s, amiodarone over 20 to 60 minutes, magnesium 25 to 50 mg/kg (at most 2 g): PMC13277418 (Korean 2025 guideline). The AHA page could not be opened.
- Ablation from about 15 kg: PMC12731394, PMC11480843, PMC9524439. Pacing at a mean rate of 50 or less: PMC8577100.
- Long QT cut-offs 480 and 460 ms with a faint: PMC11119491. Propranolol 2 to 4 mg/kg/day: PMC13522997.
- Syncope frequency (17%), POTS rise of 40, water 30 to 50 mL/kg/day, midodrine: PMC11502568.
- AAP four questions: Harvard Health summary of the 2021 statement read for all four.

UNCHECKED until the review below:
- Propranolol limit of 40 mg a dose and flecainide limit of 300 mg a day (adult practice); QTc limits of 440 and 460 ms; the list of QT drugs; fever adding 10 beats per degree.
- IV amiodarone barred in WPW with atrial fibrillation: agrees with the Medicine note `svt-paroxysmal`, not reopened for children.
