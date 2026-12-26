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

Reviewer (26 Dec 2026):
- Confirmed: AHA 2025 tachyarrhythmia algorithm read: QRS 0.09 s, shock 0.5 to 1 then 2 J/kg, adenosine 0.1 (at most 6 mg) then 0.2 mg/kg (at most 12 mg), expert advice before drugs in wide QRS. Agrees with `shock-sepsis-arrest-pals`. Amiodarone and magnesium PMC13277418 (AHA algorithm no longer names amiodarone). Pacing PMC8577100. Midodrine PMC11502568. Propranolol in long QT 2 to 4 mg/kg/day PMC13522997. Propranolol and flecainide in SVT: IAP Ch-036.
- Propranolol limit: 40 mg every 8 hours is within the UK limit of 160 mg a day (NHS Scotland monograph). The US label (PDR) stops at 60 mg a day: added.
- Corrected: stable, regular, monomorphic wide QRS may have adenosine with a cardiologist (AHA 2025), which was missing.
- Added: `b-arr-lqtypes` (LQT1 to 3 triggers, deafness, defibrillator); second-degree block; shock for flutter (IAP).
- UNCHECKED (standard teaching): flecainide limit of 300 mg a day; QTc limits of 440 and 460 ms; the QT drug list; fever adding 10 beats per degree; IV amiodarone barred in WPW with atrial fibrillation; LQT type triggers and defibrillator indications; a daily maximum for propranolol in long QT is not stated.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Flecainide 300 mg a day in SVT: European product text quoted by Kinderformularium (Dutch paediatric formulary). For ventricular rhythms it and Perth Children's Hospital monograph allow 400 mg.
