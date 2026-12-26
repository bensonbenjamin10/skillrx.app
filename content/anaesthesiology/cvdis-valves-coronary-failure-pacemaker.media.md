# Media plan: Anaesthesia with a bad heart: coronary disease, valves, failure, devices (Morgan & Mikhail 7e, chapter 21)

- `h-cd-cad`: monitor strips of growing ST depression in theatre.
- `h-cd-valve`: normal pressure-volume loop; Doppler of severe aortic stenosis. Goals, loop shapes and cut-offs are tables.
- `h-cd-ie`: none. One list and one table.
- `h-cd-fail`: chart of a tamponade drained before induction.
- `h-cd-dev`: pacemaker trace with diathermy interference. The plan is an algorithm.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| monitor-st-depression-lead-ii | https://pmc-oa-opendata.s3.amazonaws.com/PMC8907374.1/40981_2022_510_Fig1_HTML.jpg | Monitor ECG in lead II: ST depression growing during liver resection (Figure 1) | ECG: JA Clin Rep 2022;8:19, CC BY 4.0, via PMC | 1e0a1aa29b34909ed3e709b78b51e1bb28fded55b8d4c51d24d8d83b69349de1 |
| normal-lv-pressure-volume-loop | https://pmc-oa-opendata.s3.amazonaws.com/PMC12897667.1/jcm-15-01311-g001.jpg | Normal left ventricular pressure-volume loop with its four phases (Figure 1) | Diagram: J Clin Med 2026;15(3):1311, CC BY 4.0, via PMC | 3d3d1c5f36c2e1e1e82382623f39f3f9b52633c5402594a12dddd40fd6ff65a3 |
| as-doppler-severe (already in the library; reuse, do not re-import) | https://pmc-oa-opendata.s3.amazonaws.com/PMC13531054.1/gr1.webp | Continuous-wave Doppler of severe bicuspid aortic stenosis (Figure 1) | Echo: JACC Case Rep 2026;31(34):109110, CC BY 4.0, via PMC | 28b353ecb49fde03ce1ca28939d205622e431fb9583a5f157fdc11ae9d92e892 |
| tamponade-drain-before-induction-chart | https://pmc-oa-opendata.s3.amazonaws.com/PMC13740473.1/CCR3-14-e73879-g002.webp | Pressure, pulse and perfusion after pericardial drainage before induction (Figure 2) | Chart: Clin Case Rep 2026;14(11):e73879, CC BY 4.0, via PMC | 47773de6e3a0a24744d9d6e167cccc5b965308d93e26c4a6faf3a045b6f92f27 |
| pacemaker-diathermy-interference-trace | https://pmc-oa-opendata.s3.amazonaws.com/PMC8705781.1/sensors-21-08346-g001.jpg | Pacemaker recording with interference from monopolar diathermy (Figure 1) | Trace: Sensors (Basel) 2021;21(24):8346, CC BY 4.0, via PMC | 629eb84b4a0717b1efc83e6a8801f1e7427a29bbe93bd40e8d9dbe26ae6ec7ee |

## Drawings wanted

- Five small pressure-volume loops side by side, each drawn over a grey normal loop: aortic stenosis (tall), mitral stenosis (small, left), aortic regurgitation (wide, right), mitral regurgitation (sloping right side), hypertrophic obstruction (small, tall). After `b-cd-loops`. No open figure held all five.
- Systolic anterior motion of the mitral valve on echo: the open figure found (PMC6298014) shows a maker's name.

## Coverage map

- Supply and demand, coronary disease, stent waits, hypertension, a careful induction, ST change -> `h-cd-cad`
- Loops, valve goals, severity, aortic and mitral stenosis, leaking valves, hypertrophic obstruction -> `h-cd-valve`
- Endocarditis cover -> `h-cd-ie`
- Heart failure, pulmonary hypertension, shunts, tamponade -> `h-cd-fail`
- How devices are fooled, checks, magnets, diathermy -> `h-cd-dev`
- Risk index and cardiac testing -> the preoperative note
- Bypass and heart surgery -> left out: chapter 22

## Verify

- Review of the deepened text, 26 Dec 2026 (second agent, not the writer). All pictures opened, sha256, size and licence checked; all five kept. The Doppler picture has a small round probe marker with a P, not a readable brand name.
- Corrected: the tamponade chart caption said the pressure "held" after intubation; it dipped to the low 90s and saturation dipped to about 84 (PMC13740473, Figure 2).
- Terms added: MAC, DOAC, SGLT2 inhibitor, PEEP, VF.
- New, 26 Dec 2026. Confirmed: troponin at 24 and 48 hours in high-risk patients (ESC 2022, in PMC13800500; PMC13882753); drainage under local anaesthesia before induction raised the pressure (PMC13740473, case); monopolar diathermy noise sensed by a pacemaker (PMC8705781); ST depression in lead II before cardiogenic shock (PMC8907374, case).
- Standard teaching, no single source read: watch leads II and V5; ST depression of 1 mm; ephedrine before phenylephrine in regurgitation; loop shapes.
- No dose, wait or cut-off changed.
- Confirmed: valve intervention before elective surgery in severe aortic or mitral stenosis, low-risk surgery in symptom-free aortic stenosis, mean pressure 60 to 65, factors harmful in hypertrophic obstruction, lung drugs continued, magnet and programmer rules, leadless and subcutaneous devices (AHA and ACC 2024, guidelinecentral.com summary); stent waits (same guideline in CCJM 2025; agrees with the preoperative note); device checks 12 and 6 months, ASA 3 to 6 months, plate 15 cm away (PMC13266869); Micra ignores a magnet (APSF 2023); endocarditis groups and drugs, clindamycin removed (PMC13524779, PMC13843658, PMC13666449); ESC 2023 "may be considered" for other procedures (PMC12779890); tamponade ventilation (Quick Reference Handbook 3-9); lung pressure above 20 mmHg (PMC13036531); no rapid oxytocin and no ergot in mitral stenosis (PMC12428160); registry (PMC7772586).
- Corrected: device guidance of 2011 replaced by ASA 2020, British Heart Rhythm Society 2022 and AHA/ACC 2024; amoxicillin "an hour before" is now 30 to 60 minutes; cefalexin also barred after swelling or hives; the "never for bowel or bladder procedures" line now gives the ESC 2023 view; spinal advice matched to the neuraxial note; the Indian registry named wrongly.
- Confirmed: severe aortic stenosis cut-offs (PMC13859842); mitral stenosis 1.5 cm² and warfarin rather than rivaroxaban, INVICTUS trial (PMC11843989); 30 to 60 minutes for endocarditis cover, child 50 mg/kg (PMC13524779).
- Sources for the open facts, 26 Dec 2026:
- Confirmed: Aortic regurgitation: vena contracta over 6 mm, 60 mL a beat. Valvular heart disease in heart failure, 2026, PMC13859896.
- Confirmed: Mitral regurgitation: vena contracta 7 mm or more, 60 mL a beat. PMC13859896 and PMC13840958, 2026.
- Confirmed: Very severe mitral stenosis at 1 cm² or less. Position paper, Journal of Cardiovascular Imaging 2024, PMC11218416.
- Confirmed: Outflow gradient 30 mmHg; 50 usually matters. Hypertrophic cardiomyopathy review 2026, PMC13763722.
- Confirmed: Watch 24 to 48 hours after birth. Rheumatic heart disease in pregnancy review 2026, PMC13417632 (first 24 to 48 h matter most; the ESC guideline itself was not read).
- Confirmed: Most infarcts within 48 hours, without chest pain. POISE cohort, Annals of Internal Medicine 2011, abstract: 74.1% within 48 h, 65.3% without symptoms, https://www.qxmd.com/r/21502650.
