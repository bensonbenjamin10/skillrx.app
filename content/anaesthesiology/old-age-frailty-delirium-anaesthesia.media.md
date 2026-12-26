# Media plan: The older patient (Morgan & Mikhail 7e, chapter 43)

- `h-ol-body`: none.
- `h-ol-frail`: none. The frailty scale pictures are under copyright.
- `h-ol-del`: EEG strips from light to burst suppression (`b-ol-eegpic`).

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| eeg-anaesthesia-stages-burst-suppression | https://pmc-oa-opendata.s3.amazonaws.com/PMC10557275.1/12871_2023_2297_Fig1_HTML.jpg | EEG strips: awake, light, surgical and too deep anaesthesia | Trace: BMC Anesthesiol 2023;23:337, CC BY 4.0, via PMC | c33bda3d6c0b8a240ea9f2fa06a65a87b5ee62de3865a08932a3ddaac2fd6d71 |

## Coverage map

- Changes with age, doses, pressure, pain -> `h-ol-body`
- Frailty, preparation, drugs to avoid, emergencies, the day after -> `h-ol-frail`
- Delirium, memory trouble, spinal or general, resuscitation orders -> `h-ol-del`
- Hip fracture -> bone surgery note
- Active lesson -> left out: the algorithm carries the decision
- Added: reserve explained, gentle induction step by step, what frailty is, Mini-Cog, 4AT with its points, PINCH ME spelt out, why the ward resuscitation order does not fit theatre -> all sections

## Verify

- Review, 26 Dec 2026 (second agent, not the writer).
- Confirmed: MAC 6% a decade (DOSES.md); frailty scale version 2.0, 2020 (PMC7458601) and wording (PMC13546642); ESAIC 2024 (PMC10763721): risk factors, testing to day 3, EEG suggested, lowest dose of haloperidol after other measures; ISPOCD 25.8% and 9.9% (PMID 9525362); new names of 2018 exist (abstract, PMC7069032); REGAIN 20.5 against 19.7% (PMC13794114); 149 and 347 million (PMC13590928); AGS 2015 (PMC5901697); Association of Anaesthetists 2022 on care plans; frailty guideline 2021 (PMID 36436009). Clearance recalculated: 30 mL/min.
- Corrected: the frailty scale said that 7 needs help with washing and dressing (that is 6; 7 is full dependence) and "two to four times" had no source; population figures; a wrong reference under the propofol question.
- Sources read on 26 Dec 2026 for facts that were open:
  - Confirmed: 30-day and 12-month limits of the new names. PMC13677925 (2026) and PMC13623938 (2026).
  - Confirmed: Haloperidol 0.25 to 0.5 mg. Delirium in hospitalized older adults, PMC5706782, table 5: first dose 0.25 to 0.5 mg.
  - Confirmed: Delirium 15 to 25%, half after hip fracture. PMC5706782: 15 to 25% after major elective surgery, 50% after hip fracture repair.
  - Corrected: Prevention works in a third. Cochrane 2021, PMC8623130: 10.5 against 18.4%, risk ratio 0.57; PMC4872181: 40% preventable. Change: heading now says about four in ten cases can be avoided.
  - Confirmed: Quetiapine small dose in Parkinson disease. Parkinson's Foundation, Safe and contraindicated medications (2026): consider quetiapine, avoid haloperidol; PMC5706782: 12.5 to 25 mg, with caution in parkinsonism.
- Deepened for beginners, 26 Dec 2026 (new facts):
  - Confirmed: 4AT items and points (PMC10976736, PMC7435102; 4 or more, PMC13025903).
  - Confirmed: the EEG strips come from a trial in patients of 60 and over that kept propofol at levels C to D (PMC10557275). Letters explained in its table 1.
  - Standard teaching, no source opened: Mini-Cog steps, fourfold rise of heart output in the young.
- Beginner review, 26 Dec 2026 (second agent, not the writer). Every picture downloaded, hash and size matched, licence code read, looked at:
  - Corrected: EEG caption. The paper's table 1 gives A awake, B light, C light to moderate, D moderate, E profound with burst suppression (PMC10557275); the caption had called A an anaesthetic. Title changed to match.
  - Corrected: 4AT change item needs the change to be still there in the last 24 hours (PMC8522056).
  - Standard teaching, no source opened: firm false teeth left in for the mask and taken out before the tube.
