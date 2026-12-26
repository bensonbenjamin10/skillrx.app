# Media plan: Fast, slow and fainting: SVT, heart block, syncope and sudden death

- `h-arr-read`: ECGs `b-arr-svtecg-img` and `b-arr-wpw-img`.
- `h-arr-svt`: no picture. Adenosine set-up is a drawing wanted.
- `h-arr-danger`: ECGs `b-arr-longqt-img` and `b-arr-block-img`.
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

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-svt-infant-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC11661656.1/cureus-0016-00000075913-i01.jpg | ECG: supraventricular tachycardia in a 1-month-old infant (Figure 1) | ECG: Cureus 2024;16(12):e75913, CC BY 4.0, via PMC | 87d5a35c034a402c30a636c130ed61b7731502a60497571bc6bfe4487f6b54cc | after `b-arr-sinus`: Tell SVT from sinus tachycardia in an infant |
| paed-wpw-newborn-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC11384896.1/ytae442f2.jpg | ECG: Wolff-Parkinson-White pattern in a newborn (Figure 2) | ECG: Eur Heart J Case Rep 2024;8(9):ytae442, CC BY 4.0, via PMC | 07d438e02c10368540792524efae1012c2a862db6e62da2be645409bd7cbe4c7 | after `b-arr-kinds`: Recognise pre-excitation on the resting ECG |
| paed-long-qt-torsades | https://pmc-oa-opendata.s3.amazonaws.com/PMC13409968.1/jcdd-13-00332-g001.jpg | ECG: long QT and torsades de pointes in a child (Figure 1) | ECG: J Cardiovasc Dev Dis 2026;13(7):332, CC BY 4.0, via PMC | 31e0d4b055b24b43cd72d076fb57c2bca88fb04c2a55206bd12634f4f619996e | after `b-arr-genes`: Link a long QT on the ECG to the rhythm that causes collapse |
| paed-av-block-strips | https://pmc-oa-opendata.s3.amazonaws.com/PMC12827079.1/fendo-16-1680344-g001.jpg | ECG strips: Mobitz I, complete and first-degree AV block (Figure 1) | ECG: Front Endocrinol 2026;16:1680344, CC BY 4.0, via PMC | 201138f9a0782de69b3cd29f9d2885f5dfc5ce7baed5dbc2397245c675743141 | after `b-arr-block`: Compare the grades of AV block side by side |

## Deepened 26 Dec 2026

- Opening (`b-arr-intro`, before the first heading).
- `h-arr-read`: conduction in plain words (`b-arr-wiring`), counting the rate on paper (`b-arr-paper`), why SVT is regular and why the node is the target (`b-arr-loop`).
- `h-arr-svt`: state before rhythm (`b-arr-why`), how vagal moves and adenosine work (`b-arr-vagalwhy`, `b-arr-adenwhy`), adenosine volume (`i-vol`), synchronised shock step by step (`b-arr-shock`, `b-arr-shocksteps`, card `c-arr-16`), care after the attack (`b-arr-after`), words for parents (`b-arr-out`).
- `h-arr-danger`: why wide is dangerous (`b-arr-widewhy`), how long QT kills (`b-arr-genewhy`), where the QT ends (`b-arr-qt`), oxygen lack or heart block (`b-arr-slowwhy`).
- `h-arr-faint`: how a faint happens (`b-arr-syn`), history and standing test (`b-arr-ask`), what a red flag leads to (`b-arr-redwhy`).
- Length is above the target of 3,200 words: three chapters (rhythm, sudden death, syncope).

New facts and sources:
- Re-entry in 90%, vagal moves by age with ice first in a toddler, three-way tap, wheeze and flushing: IAP STG 2022 Ch-036.
- Adenosine vial 6 mg in 2 mL: Perth Children's Hospital adenosine monograph. 0.5 mg = 0.17 mL.
- Vagal move not in an infant in shock; atrial fibrillation after adenosine; monitors unreliable at SVT rates; admit a first attack, under 3 months, heart failure or a shock needed; 90 minutes of watching: RCH Melbourne, SVT.
- Caution with fluid in SVT: KIDS Birmingham SVT guideline (5 mL/kg at a time). Bloods for potassium, calcium, magnesium: the same.
- SYNC marker on each R wave, hold the button, all clear, switch SYNC on again: Queensland Ambulance synchronised cardioversion sheet and San Francisco EMS cardioversion protocol 2026.
- QT end by the tangent, lead II or V5, U wave left out, Bazett reads high at fast rates: ESC cardiogenomics, "How to measure the QT interval".
- Standing test: 10 minutes or more lying, up to 10 minutes standing; low pressure judged within 3 minutes: PMC11502568.
- Iron lessens breath-holding spells: IAP STG 2022 Ch-089.

Numbers: none lost or changed. New: 0.04 and 0.2 s, 300 and 150 (paper arithmetic), 0.17 mL, 2.5 to 5 J, 90 minutes, 3 months.

UNCHECKED: "miss the propranolol dose if the child is not feeding" is standard teaching (hypoglycaemia), not opened for SVT.

For the reviewer: IAP allows one-sided carotid massage in a toddler; RCH Melbourne no longer recommends it. The note keeps it second, after ice. Water "about 1.5 L or more" a day: PMC11502568 caps it at 1,500 to 1,700 mL.

Drawings wanted:
- After `b-arr-aden`: cannula near the elbow, three-way tap, adenosine syringe on one port and 5 mL saline on the other.
