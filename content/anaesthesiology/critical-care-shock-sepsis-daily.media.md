# Media plan: Critical care: shock, sepsis and the daily round (Morgan & Mikhail 7e, chapter 57)

- `h-ic-shock`: `b-ic-mottfig` (Skin mottling over the abdomen and knees); `b-ic-tampfig` (Echo: large pericardial effusion).
- `h-ic-sep`: none. Steps are a list.
- `h-ic-day`: none. CAM-ICU is a table.
- `h-ic-end`: none. Conditions are lists.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| skin-mottling-knees-abdomen | https://pmc-oa-opendata.s3.amazonaws.com/PMC11702435.1/JGF2-26-95-g001.jpg | Skin mottling over the abdomen and knees | Photos: J Gen Fam Med 2025;26(1):95-7, CC BY 4.0, via PMC | 442ba91c3dcd5b87ff0773f853e4390b240a0646bd99827e92d1b2f6c4daf830 |
| large-pericardial-effusion-echo | https://pmc-oa-opendata.s3.amazonaws.com/PMC13355908.1/cureus-0018-00000110681-i03.jpg | Echo: large pericardial effusion | Echo: Cureus 2026;18(6):e110681, CC BY 4.0, via PMC | 9fd470eea053604f28e78bc0926258dd65da1333d224a108fcc58810da1c555d |

## Drawings wanted

- Leg-raising test: two bed positions, trunk up at 45 degrees with legs flat, then trunk flat with legs up. After `b-ic-plr`.

## Coverage map

- Types of shock, perfusion signs, targets, fluid response, vasopressors -> `h-ic-shock`
- Sepsis definition, first hour, escalation, later days, source control -> `h-ic-sep`
- Sedation, delirium, infection prevention, prophylaxis, feeding, mobility -> `h-ic-day`
- Dialysis, brain-stem death, end of life, tropical infections -> `h-ic-end`
- Ventilation -> ventilator note. Feeding in depth -> nutrition note. Poisoning -> left out: medicine
- Added 26 Dec 2026: leg-raising test, noradrenaline pump rate -> `h-ic-shock`; what SOFA scores, reasons -> `h-ic-sep`; how to see one patient, RASS explained -> `h-ic-day`; what brain-stem death means, speaking with the family -> `h-ic-end`

## Verify

- Confirmed on the SCCM page for Surviving Sepsis 2026 (read 26 Dec 2026): mean 65, and 60 to 65 from age 65; vasopressor by a peripheral vein; vasopressin added on escalating noradrenaline; IV steroid (no dose or threshold named); source control ideally within 6 h; NEWS-type scores over qSOFA; active fluid removal after resuscitation; no antipyretic for outcome.
- Confirmed, India: four doctors with stand-ins, 6 hours, Form 10, 60 mmHg or a rise of 20, death at the end of the second apnoea test, no transplant doctor (PMC11369920, PMC6081203). Core over 36 °C and systolic over 100 (PMC6081203; the older MOHAN protocol says 35 °C and 90).
- Confirmed: Harish Rana v. Union of India, 11 March 2026 (SCC Online; Oxford Human Rights Hub). Common Cause 2018 and the 2023 order as in the reviewed medicine note `palliative-end-of-life`.
- Agrees with the reviewed medicine notes on shock, sepsis and intensive care for doses, 0.25 threshold, dexmedetomidine over propofol (SCCM 2025), glucose, feeding and prophylaxis.
- Corrected: source control 6 to 12 h, now 6; temperature for brain-stem tests 35 to 36, now 36; milrinone from 0.125.
- Confirmed 26 Dec 2026: pH under 7.15 as a trigger for dialysis (trial criteria, PMC6915917; 7.15 or less, PMC2811906).

## Deepened and illustrated, 26 Dec 2026 (writer)

- Leg raising: trunk at 45 degrees, tilt, measure within a minute: PMC13891398; about 300 mL of blood moved: PMC12905917.
- Noradrenaline 4 mg in 50 mL is 80 micrograms/mL; 4.5 mL/h at 60 kg for 0.1 microgram/kg/min: arithmetic, same as the autonomic drugs note.
- SOFA scores six organs: PMC13519888.
- The effusion in PMC13355908 had right atrial collapse; the caption says that it means tamponade when pressure is low and neck veins full.

## Second review, 26 Dec 2026 (claude-opus-5-6, not the writer)

- Pictures: every file downloaded again, checksum, size and CC BY licence match, looked at beside its legend: kept. The effusion scan shows a probe model code and the letters "CB", taken as a machine preset.
- Noradrenaline rate redone: 4.5 mL/h, same as the autonomic drugs note. Added "of base" and "read the label": strengths differ between units.
- Added to the brain-stem tests: head turn only if the neck is safe (standard teaching); the apnoea test is read from a blood gas (PMC2772257).
- Confirmed again in the full text: about 300 mL of blood moved by leg raising, PMC12905917; use of a mechanical bed, PMC13891398.
