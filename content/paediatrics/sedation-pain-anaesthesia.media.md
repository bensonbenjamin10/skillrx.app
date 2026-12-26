# Media plan: Pain relief, sedation and safe anaesthesia in children

- `h-spa-pain`: none. Scores and doses are tables.
- `h-spa-sed`: none. Checks, drugs and the choice are a list, a table and an algorithm.
- `h-spa-ga`: none. Fasting hours and fitness are tables.
- `h-spa-long`: none. Advice and a worked case.

## Coverage map

- Paediatric pain management (chapter 93): `b-spa-why` to `b-spa-la`, `b-spa-chronic` to `b-spa-case`
- Anaesthesia and perioperative care (91): `b-spa-fast` to `b-spa-mh`, `b-spa-after`
- Procedural sedation (92): `b-spa-sedwhat` to `b-spa-reverse`
- Left out: regional block technique, anaesthetic agents and ventilation for the specialist; pain at the end of life (palliative-integrative); sickle crisis (thal-sickle)

## Verify

Confirmed while building:
- Paracetamol, ibuprofen (from 3 months), morphine IV and by mouth, nasal fentanyl 1.5 then 0.75 microgram/kg (max 100), tramadol only over 12 years, naloxone 10 microgram/kg (max 400) then 100 microgram/kg (max 2 mg): Royal Children's Hospital Melbourne acute pain page, read. Morphine first IV dose max 5 mg agrees with thal-sickle and surgabdo-pyloric-intussusception-appendix; Melbourne allows more.
- Ketamine 1 to 1.5 mg/kg IV, top-up 0.25 to 0.5, total 4.5 mg/kg, over 2.5 rarely; IM 4 mg/kg: Melbourne ketamine page, read.
- Midazolam IV 0.05 to 0.1 mg/kg, by mouth max 20 mg, nose 0.2 to 0.3 mg/kg; propofol 0.5 to 1 mg/kg: PMC13703528.
- Dexmedetomidine in the nose 2 to 3 microgram/kg: PMC13247630, PMC9851899. Limit of 100 micrograms: used in trials (PMC12541241).
- Triclofos 50 to 100 mg/kg, max 2,000 mg/day: PMC9851899, PMC7926148, PMC6454965 (Indian studies).
- Fasting hours by society: PMC13568165. ESAIC 1, 3, 4, 6; ASA 2, 4, 6, 6 to 8. The Chinese 2025 sedation guideline uses 1, 4, 6.
- Capnography, flumazenil 0.01 mg/kg (max 0.2 mg a dose), suxamethonium 1 to 2 mg/kg: Canadian Paediatric Society statement, read.
- Sucrose volumes by weight: PMC13739847. Lipid emulsion 1.5 mL/kg: PMC12970946. Apnoea risk in ex-preterms under 60 weeks: PMC11975205, PMC9716955. Severe cold: wait over 2 weeks (PMC10032407); 4 to 6 weeks in others (PMC9795114).
- Local anaesthetic limits, dantrolene 2 to 2.5 mg/kg and codeine rule agree with the surgery notes on anaesthesia and on common paediatric surgery.

Reviewer (26 Dec 2026):
- Confirmed: IV paracetamol up to 10 kg is 7.5 mg/kg, max 30 mg/kg/day (UK product label, read; MSF gives 10 mg/kg from 1 month with the same daily limit). Flumazenil and suxamethonium limits: Canadian Paediatric Society Table 4. Nitrous oxide exclusions: Melbourne page. US warning, over 3 hours or repeated, under 3 years: ASA page quoting the FDA notice, read. Vaccines: Melbourne page asks for no routine delay, notes 48 hours of fever after inactivated vaccines and 7 to 10 days after live ones; other sources wait 3 weeks.
- Corrected: sucrose "up to 0.5 mL over 2 kg" to 0.2 to 0.5 mL preterm, 0.5 to 1 mL under 1 month, 1 to 2 mL at 1 to 18 months (Melbourne); IV paracetamol "often 7.5 mg/kg" to a firm dose with volume and daily limit; midazolam IV given a limit of 2 mg a dose (Children's Hospital of Philadelphia, 2 to 2.5 mg); flumazenil total 0.05 mg/kg or 1 mg; suxamethonium at most 150 mg; dantrolene repeat every 10 minutes, often 10 mg/kg in all (surgery anaesthesia note); fentanyl volume in the case.
- Added: `b-spa-levels` (depth of sedation), `b-spa-after` (airway, tube size, ASA class, vomiting, delirium).
- UNCHECKED: lipid bolus limit 100 mL; 2 hours of watching after an antidote; analgesic ketamine 0.1 to 0.3 mg/kg; trials behind "one short anaesthetic does not harm"; ages for each pain scale; ondansetron 0.1 mg/kg max 4 mg for vomiting after surgery (the gastroenteritis dose in DOSES.md is 0.15, max 8).

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Lipid 1.5 mL/kg: Royal Children's Hospital Melbourne; 100 mL bolus above 70 kg: ASRA advice as printed by UCSF. Ondansetron 0.1 mg/kg, at most 4 mg, after surgery: Kinderformularium (Dutch paediatric formulary).

Morphine dose lowered, 26 Dec 2026, on Benson's yes (over 1 year, same as the Anaesthesiology note):
- IV morphine over 1 year of age. Old: 0.05 to 0.1 mg/kg, at most 5 mg. New: 25 to 50 microgram/kg, at most 2 mg a dose, every 15 minutes if needed, at most 5 doses in an hour. Perth Children's Hospital monograph: 25 to 50 microgram/kg, 1 to 2 mg above 40 kg, at most 5 doses in 60 minutes. Royal Children's Hospital Melbourne: 2 mg at most, as recorded in the Anaesthesiology note. This replaces any older morphine line above.
- IV morphine at 1 to 12 months. Old: 0.05 mg/kg (50 microgram/kg). New: 10 to 25 microgram/kg, on Benson's yes, same as the Anaesthesiology note. Perth: 25 at 6 to 12 months; Melbourne: 10 to 20 under 12 months, as recorded there.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-capnography-waveforms | https://pmc-oa-opendata.s3.amazonaws.com/PMC11024230.1/fped-12-1396846-g001.jpg | Capnography waveforms: normal, water, high resistance, dislodged tube (Figure 1) | Diagram: Front Pediatr 2024;12:1396846, CC BY 4.0, via PMC | ee38ca50b1e8946c9297f98f218f0225e50f368395593549382b065969c02a24 | after `b-spa-spo2`: Shows the flat line the trap describes |
| paed-gastric-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC9240217.1/fped-10-903944-g0002.jpg | Gastric ultrasound: empty, fluid-filled and solid-filled stomach (Figure 2) | Ultrasound: Front Pediatr 2022;10:903944, CC BY 4.0, via PMC | fcd47722d05f8c21e043b4b483a46a1fdec32a347fca3183391e1c036b7ba287 | after `b-spa-fast`: Makes the fasting table visible |
