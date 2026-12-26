# Media plan: Anaesthesia with bad lungs (Morgan & Mikhail 7e, chapter 24)

- `h-rd-risk`: none. The score and spirometry patterns are tables.
- `h-rd-asthma`: `b-rd-capnofig` (Capnogram before and during airway obstruction).
- `h-rd-copd`: `b-rd-autofig` (Ventilator curves in auto-PEEP).
- `h-rd-pe`: `b-rd-rvfig` (Echo in pulmonary embolism: right ventricle flattens the septum).

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| capnogram-obstructive-bronchospasm | https://pmc-oa-opendata.s3.amazonaws.com/PMC12232776.1/12871_2025_3226_Fig1_HTML.jpg | Capnogram before and during airway obstruction | Trace: BMC Anesthesiol 2025;25:341, CC BY 4.0, via PMC | 3a41d86ba572cdd84cddb5256790a9ab6f7b976c2a9f05b30d59199ebadde9bc |
| auto-peep-pressure-flow-volume | https://pmc-oa-opendata.s3.amazonaws.com/PMC6374882.1/CRICC2019-2921819.002.jpg | Ventilator curves in auto-PEEP | Diagram: Case Rep Crit Care 2019;2019:2921819, CC BY 4.0, via PMC | 0cfcf72977ecca7b12948e52d0d1220986e95e10a04dd0e7de03b1a1ab839205 |
| pulmonary-embolism-d-shaped-septum-echo | https://pmc-oa-opendata.s3.amazonaws.com/PMC11089799.1/12245_2024_639_Fig1_HTML.jpg | Echo in pulmonary embolism: right ventricle flattens the septum | Echo: Int J Emerg Med 2024;17:63, CC BY 4.0, via PMC | cdec8e5d3783068175682d1f1cce5aba9d04a5d5d8126577c31e4b96d6766c0a |

## Drawings wanted

- Spirometry: three volume and time curves (normal, obstructive, restrictive) with FEV1 and FVC marked. After `b-rd-spiro`.

## Coverage map

- ARISCAT score, tests, smoking, preparation -> `h-rd-risk`
- Asthma control, steroid, drug choice, spasm -> `h-rd-asthma`
- Ventilation in COPD, trapped gas, oxygen, bullae, stiff lungs, bleomycin, sleep apnoea -> `h-rd-copd`
- Embolism, child with a cold, tuberculosis -> `h-rd-pe`
- STOP-Bang -> the preoperative note
- Active lesson -> left out: the algorithm carries the decision
- Added 26 Dec 2026: bedside examination, reading spirometry -> `h-rd-risk`; recognising spasm, inhaler technique -> `h-rd-asthma`; why the breath out needs time -> `h-rd-copd`; why the right heart fails, what to do if the child goes ahead -> `h-rd-pe`

## Verify

- Review, 26 Dec 2026 (second agent, not the writer), of the text before it was deepened.
- Confirmed: ARISCAT points and bands (PMC11515191, PMC11230767); hydrocortisone cover after more than 2 weeks of steroid tablets in 6 months, prednisolone 40 to 50 mg for 5 to 7 days in a flare (GINA 2025, ginasthma.org); spasm drugs, ipratropium, ketamine 20 mg, isoflurane and desflurane advice, hydrocortisone 200 mg (Quick Reference Handbook 3-4); alteplase 10 mg then 90 mg over 2 hours (Quick Reference Handbook 3-5; US label 100 mg over 2 hours); CPR 60 to 90 minutes after thrombolysis (resus.org.uk, 2025); AHA and ACC embolism guideline 2026 exists (PMC13715416), no newer ESC one found in the 2026 list; bleomycin, lifelong, 88 to 92% (PMC8703124, PMC11744413); four weeks without smoking (WHO, 2020); biomass smoke (PMC9480628); cough over 2 weeks, chest film and molecular test (PMC13686320).
- Agrees with the preoperative note: child with a cold, hydrocortisone 100 mg at induction, any time is right to stop smoking.
- Corrected: steroid cover "over 3 weeks in recent months"; isoflurane no longer listed as a first choice; embolism dose and arrest branch; smoking question cited GOLD.
- Checked in sources, 26 Dec 2026:
  - Prednisolone 40 mg for 5 days before surgery: confirmed. Short course before surgery in poor control: NYSORA asthma page. Dose is the GINA 2025 flare dose (40 to 50 mg for 5 to 7 days). No single source gives both together.
  - Alteplase 50 mg bolus in arrest: confirmed. Double bolus alteplase during resuscitation, PMC5884296: 50 mg bolus is "the most consistently applied approach"; Resuscitation Council UK 2025 advises fibrinolysis but gives no dose.
  - Noradrenaline first, 500 mL at most: confirmed. ESC limit of 500 mL quoted in PMC11728314 (2024); noradrenaline or vasopressin first line, 500 mL or less in PMC12973084 (2026). ESC text itself not opened.
  - Two to three times more trouble with a cold: corrected. PMC7754252 (2020): two to seven times higher, 11 times if intubated. Change: now "two to seven times".
  - COPD rate 6 to 10, pH 7.25: confirmed. Rate 6 to 8 (LITFL, COPD); rate 10 and pH 7.25 to 7.45 (2022, PMC9678134); 7.25 or more well tolerated (OpenAnesthesia, permissive hypercapnia).
  - 3 months after a clot: confirmed. Peri-procedural holding of DOACs, 2024, PMC11000626: ideally delay until at least 3 months of anticoagulation.
  - Lignocaine 1 to 1.5 mg/kg at extubation: confirmed. Extubation techniques, narrative review (J Oral Maxillofac Anesth): 0.5 to 2 mg/kg IV reduces cough; 1.5 mg/kg before extubation in a trial (2026, PMC13195052).

## Deepened and illustrated, 26 Dec 2026 (writer)

- Inhaler with a spacer in the inspiratory limb before the Y-piece, pressed at the start of inspiration: confirmed, consensus statement PMC10338422.
- FEV1 ÷ FVC under 0.7 for obstruction: GOLD COPD report, standard cut-off, not opened again.
- Forced breath out over about 6 seconds as a sign of narrow airways: standard bedside teaching, UNCHECKED.

## Second review, 26 Dec 2026 (claude-opus-5-6, not the writer)

- Pictures: every file downloaded again, checksum, size and CC BY licence match, looked at beside its legend: kept.
- ARISCAT sum redone: 3 + 8 + 15 + 23 = 49.
- Added: in spasm with low pressure or a rash, adrenaline comes first (agrees with the question and the anaphylaxis note).
- Corrected: "fluid bursts what is already stretched" in embolism; now the ventricle stretches further and pumps less.
- Moved: FEV1 and FVC are explained before the table that uses them.
- Confirmed again in the full text: spacer before the Y-piece, puff at the start of inspiration, PMC10338422.
- UNCHECKED, standard teaching: forced breath out over about 6 seconds.
