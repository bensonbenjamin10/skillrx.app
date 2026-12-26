# Media plan: Before the anaesthetic (Morgan & Mikhail 7e, chapter 18)

- `h-po-visit`: none: classes and findings are tables. The airway examination is pictured in the airway note.
- `h-po-cardiac`: none: the decision is an algorithm, the waits a table.
- `h-po-fasting`: gastric ultrasound, empty antrum (`b-po-usempty`) and solid food (`b-po-ussolid`).
- `h-po-drugs`: none: the drug list is a table.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| gastric-ultrasound-empty-antrum | https://pmc-oa-opendata.s3.amazonaws.com/PMC12254052.1/cureus-0017-00000085791-i02.jpg | Gastric ultrasound: empty antrum in three patients | Ultrasound: Cureus 2025;17(6):e85791, CC BY 4.0, via PMC | fc0b3c6f2a6203703a94382d1e5d819baa3e85be4ef71ca008058815825e13ab |
| gastric-ultrasound-solid-antrum | https://pmc-oa-opendata.s3.amazonaws.com/PMC12254052.1/cureus-0017-00000085791-i04.jpg | Gastric ultrasound: solid food in the antrum | Ultrasound: Cureus 2025;17(6):e85791, CC BY 4.0, via PMC | 73830e054d0db034314a7bec454d8d4e5317bd4d201ab2f74afcc6118ab9d9af |

## Coverage map

- History, ASA class, tests by reason, findings that postpone surgery, child with a cold, frailty -> `h-po-visit`
- RCRI, DASI, biomarkers, waits after stent, infarct and stroke -> `h-po-cardiac`
- Fasting in adults and children, slow stomachs, GLP-1 agonists -> `h-po-fasting`
- Long-term drugs, anticoagulants, steroids, premedication, smoking, sleep apnoea -> `h-po-drugs`
- Airway examination -> airway note. Spinal timing with anticoagulants -> neuraxial complications note
- Added: order of the visit, reasons for each history question, why fast, what a stent needs time for, METs and DASI, how to scan the stomach -> `h-po-visit`, `h-po-cardiac`, `h-po-fasting`, `h-po-drugs`
- Active lesson -> left out: the algorithm carries the decision

## Verify

Review, 25 Dec 2026 (second agent).
- Confirmed: AHA/ACC 2024 waits of 14 days, 6, 12 and 3 months, harm within 30 days (PMC13361335, PMC13696923, Cleve Clin J Med 2025;92:213); clopidogrel 5 to 7, ticagrelor 3 to 5, prasugrel 7 to 10 days (PMC13361335, PMC13307110); biomarker groups (PMC13411747); DASI 34 (PMC13411747); BNP 92 and NT-proBNP 300 ng/L, 180/110 mmHg, ACE inhibitor 24 hours, beta blocker more than 7 days (Cleve Clin J Med 2025;92:213); ESAIC 6-4-3-1 with light breakfast at 4 hours (PMC9361399, PMC10865513); ASA 2023, UK, tea with up to a fifth milk, chewing gum (PMC13568165); GLP-1 guidance 2024 and 2025 (PMC13719080, PMC13817378, PMC12420935); 2 weeks after a severe cold (PMC9611335, PMC10032407, PMC12793997); oral midazolam 0.5 mg/kg to 20 mg (PMC12541241).
- Agrees with the surgery notes on the high-risk patient: warfarin, DOAC, dabigatran 4 days, aspirin, steroid cover, HbA1c, Stop-or-Not. That note gives clopidogrel 5 and prasugrel 7 days, the lower ends of the ranges here.
- Corrected: children's fatty meal (6 hours for any solid by ESAIC, not 8); UK breast milk 4 hours; GLP-1 advice now shows that societies differ; who gets a biomarker; colectomy answer now has troponin checks.
- Removed: "stent clotting kills about a third or more" (no source).
- Added: findings that postpone surgery, frailty, aspirin, dabigatran, sulfonylurea, herbal rows; three questions (child with a cold, GLP-1, DOAC).
- Noted: a 2026 review (PMC13568165) reports that ESAIC still advises holding weekly GLP-1 drugs for 1 to 2 weeks. The original was not seen, so the note does not state it.
- Sources read on 26 Dec 2026 for facts that were open:
  - Confirmed: 60 days after an infarct without a stent. 2014 ACC/AHA guideline, as reported by the University of Rochester Medical Center; the original and a 2024 repeat of it were not seen.
  - Confirmed: Metoclopramide 10 mg and sodium citrate 30 mL. Norfolk and Norwich obstetric antacid guideline: citrate 30 mL; both doses used in PMC12439861 (2025, case report).
  - Confirmed: Midazolam 1 to 2 mg IV. UK product information, emc 13192: premedication 1 to 2 mg IV, repeated; first dose 0.5 mg in the old or ill.
  - Confirmed: Herbal medicine 2 weeks. American Society of Anesthesiologists patient leaflet on supplements: at least two weeks.
- Deepened for beginners, 26 Dec 2026 (new facts):
  - Gastric ultrasound: empty antrum looks like a target, clear fluid black, more than 1.5 mL/kg or any solid is full, right side down (PMC12254052).
  - DASI has 12 items (PMC13675856, PMC12993019). Clinical Frailty Scale 1 to 9; 5 is help with finances, transport, heavy housework (PMC13707131, PMC13546642).
  - The scans come from a semaglutide study.
- Review of the deepened text and pictures, 26 Dec 2026 (second agent). All pictures downloaded, sha256, size and licence checked, and looked at.
  - Confirmed: pacemaker inhibition and wrong shocks from diathermy, external defibrillation ready (PMC13266869). Scan captions agree with the paper (PMC12254052).
  - Changed: P2Y12 row now names each drug with its time; aspirin with a stent reads as in the stent block; INR, CPAP, ESAIC, ASA explained.
