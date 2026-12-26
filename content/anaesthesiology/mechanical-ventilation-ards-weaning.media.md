# Media plan: Ventilators: ARDS, trapped air and getting off (Morgan & Mikhail 7e, chapter 58)

- `h-mv-help`: none. The choice is a table and an algorithm.
- `h-mv-set`: `b-mv-platfig` (Peak and plateau pressure on an inspiratory hold); `b-mv-ptxfig` (Chest X-ray: right-sided tension pneumothorax); `b-mv-inefffig` (Ventilator waveforms: ineffective triggering).
- `h-mv-ards`: `b-mv-ardsfig` (Chest X-ray: severe ARDS on the day of admission).
- `h-mv-off`: none. The trial is a list.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| peak-plateau-pressure-inspiratory-hold | https://pmc-oa-opendata.s3.amazonaws.com/PMC4943055.1/rbti-28-02-0167-g02.jpg | Peak and plateau pressure on an inspiratory hold | Diagram: Rev Bras Ter Intensiva 2016;28(2):167-79, CC BY 4.0, via PMC | 41d249c9baec2b2d43d04ffb42eef3000fb5a94961d3717e556c10be909a1798 |
| tension-pneumothorax-right-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC8861998.2/13256_2022_3313_Fig2_HTML.jpg | Chest X-ray: right-sided tension pneumothorax | X-ray: J Med Case Rep 2022;16:88, CC BY 4.0, via PMC | 37b8703e6469c287d4a444f07964b147a4a0f1178085ca118155f8fc2e670c80 |
| ineffective-trigger-ventilator-waveform | https://pmc-oa-opendata.s3.amazonaws.com/PMC11721790.1/jcm-14-00214-g002.jpg | Ventilator waveforms: ineffective triggering | Trace: J Clin Med 2025;14(1):214, CC BY 4.0, via PMC | 43b7a14eb6a88529f9b3b53fa6201bf68ba53d2cdd439e571f15697952bf902d |
| ards-bilateral-infiltrates-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC12299266.1/life-15-01068-g001a.jpg | Chest X-ray: severe ARDS on the day of admission | X-ray: Life (Basel) 2025;15(7):1068, CC BY 4.0, via PMC | 50f40dd020ac6ef1fd61e4991847d7ffc4c290b45ddd7fbe1eaee4c98e4962e4 |

## Drawings wanted

- Prone position: patient on the front with pads at chest, hips and knees, belly free, face turned, one arm up; numbered places for five people. After `b-mv-prone`. (Photographs found showed a face.)

## Coverage map

- Mask ventilation, CPAP, high flow, failure -> `h-mv-help`
- Modes, first settings, predicted weight, lung injury, peak and plateau, sudden fall, trapped air, oxygen harm -> `h-mv-set`
- ARDS definition, protective ventilation, prone, relaxant, steroid, ECMO -> `h-mv-ards`
- Readiness, trial, failure, tracheostomy -> `h-mv-off`
- Jet and high-frequency ventilation, one-lung ventilation -> left out: thoracic note
- Added 26 Dec 2026: starting mask ventilation -> `h-mv-help`; the two levers, inspiratory and expiratory hold -> `h-mv-set`; why a normal breath injures, turning step by step -> `h-mv-ards`; why test every morning -> `h-mv-off`

## Verify

- Agrees with the reviewed medicine notes `ards-definition`, `ards-management`, `vent-mechanical-ventilation` and `icu-critical-care-essentials`, whose Verify lists name the trials (ARMA, PROSEVA, EOLIA, DEXA-ARDS, TracMan).
- Confirmed: ROX 2.85, 3.47 and 3.85 by hour (PMC13543613).
- Arithmetic redone: predicted weight 155 cm 48 kg, 160 cm 52 kg; ratio 90; ROX 3.2; cylinder 7,000 L at 60 L/min 117 min; at 50% oxygen 22 L/min, about 5 h.
- Corrected: severe ARDS is 100 or less; mask ventilation from pH 7.35 or less; the mask question cited an ARDS guideline.
- Added: third ECMO criterion, steroid dose, when to stop prone sessions, lung injury, oxygen harm.
- Sources for the open facts, 26 Dec 2026:
  - Confirmed: Cuff leak 110 mL. PMC12258314, 2025 (under 110 mL or 10% of tidal volume); PMC10926042, 2024.
  - Confirmed: D-type cylinder about 7,000 L. PATH and USAID RISE, SOP on oxygen cylinder, 2022.

## Deepened and illustrated, 26 Dec 2026 (writer)

- Inspiratory hold of 0.5 seconds or more: seen in use, PMC13890853.
- Chest opened in the 4th or 5th space in front of the mid-armpit line: agrees with the trauma note.
- The film series in PMC13265084 was left out: its labels and its legend contradict each other.

## Second review, 26 Dec 2026 (claude-opus-5-6, not the writer)

- Pictures: every file downloaded again, checksum, size and CC BY licence match, looked at beside its legend: kept.
- Every calculation redone and right (ROX 3.2, predicted weights, ratio 90, driving pressure 24, cylinder times).
- Corrected: saturation of 100% on FiO2 0.8 went with "PaO2 90"; now 120 (at 90 the saturation is about 97%).
- Corrected: alt text of the ARDS film claimed a normal-sized heart, which cannot be seen; it now names the hidden heart border and the curved spine.
- Clarified: the advice against recruitment is for prolonged manoeuvres in ARDS (ATS 2024, PMC10870893), not the short breath in theatre.
- Clarified: chest opened with a finger or a needle, as in the trauma note.
