# Media plan: Fluids, blood and transfusion reactions (Morgan & Mikhail 7e, chapter 51)

- `h-bl-fl`: none. The bags are a table
- `h-bl-when`: none. Triggers and groups are tables
- `h-bl-react`: chest film of probable TRALI, reused from content/medicine/transfusion-reactions.json with the same title and credit
- `h-bl-mass`: labelled ROTEM and TEG trace; ROTEM trace of hyperfibrinolysis

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| trali-cxr-bilateral-infiltrates | https://pmc-oa-opendata.s3.amazonaws.com/PMC13627637.1/40981_2026_867_Fig2_HTML.webp | Chest radiograph with bilateral infiltrates after transfusion, possible TRALI (Figure 2) | Radiograph: JA Clin Rep 2026;12:32, CC BY 4.0, via PMC | 37d4d5c3933295c59800954c92a0d6e0f50e0fb6be1b5941cadeb17fe59a27d7 |
| rotem-teg-trace-parameters | https://pmc-oa-opendata.s3.amazonaws.com/PMC13706474.1/jcm-15-08048-g001.webp | Diagram: ROTEM and TEG trace, parameters and what they show (Figure 1) | Diagram: J Clin Med 2026;15(20):8048, CC BY 4.0, via PMC | 946cc47ce87fc66d9004027f3ef02d5504cece64b537f11528740954d5461508 |
| rotem-hyperfibrinolysis-extem | https://pmc-oa-opendata.s3.amazonaws.com/PMC12457924.1/cureus-0017-00000090922-i01.jpg | Trace: ROTEM EXTEM showing hyperfibrinolysis (Figure 1) | Trace: Cureus 2025;17(8):e90922, CC BY 4.0, via PMC | bcf567c8c5580171eedc8b5f226fb1148b8fae004f4d81b7273fb50e3306c255 |

## Drawings wanted

- Four ROTEM pairs side by side (EXTEM above, FIBTEM below): normal, low fibrinogen, low platelets, dissolving clot. After `b-bl-rotem`
- Passive leg raise with the whole bed: half sitting, then trunk flat and legs at 45 degrees. After `b-bl-plr`

## Coverage map

- Introduction, where fluid goes, fluids compared, trials, theatre fluid, fluid response, leg raise by hand -> `h-bl-fl`
- Triggers, doses, allowable loss, blood management, groups and why, cross-match, bedside check -> `h-bl-when`
- First steps, reactions, wrong name, TACO and TRALI -> `h-bl-react`
- Massive transfusion, storage, clotting traces, refusal of blood, India -> `h-bl-mass`
- Trauma targets -> the trauma note; bleeding at birth -> the obstetric note; blood in children -> the children note

## Verify

- Deepened 26 Dec 2026 (writer pass; not yet reviewed by a second agent). New facts:
  - About a fifth of a crystalloid stays in the vessels after distribution in 25 to 30 minutes: PMC10531658; the note says a fifth to a third.
  - Leg raise from half sitting at 45 degrees: PMC13613618.
  - ROTEM limits: EXTEM clotting time over 80 s, EXTEM A10 under 40 mm, FIBTEM A10 under 7 mm (PMC13513890) or under 10 mm (PMC13522084); lysis up to 15% normal (reference table in PMC12457924). Fibrinogen before factors when the clotting time is long: European guideline, PMC9977110.
  - Watch closely and record at 15 minutes: PMC12954818. Citrate binds calcium: PMC13571567.
  - Why O cells and AB plasma suit all: standard teaching.
- Earlier checks, kept:
- Review, 26 Dec 2026 (second agent, not the writer).
- Confirmed: AABB 2023 and AABB with ICTMG 2025 (as reviewed in content/medicine/transfusion-components.json); AABB infarct guideline, Ann Intern Med 2025;178:1469 (PubMed 40825204, read): under 10 g/dL, conditional. Association of Anaesthetists 2025 (PubMed 39781579, read in full): INR over 1.5, fibrinogen 1.5 and 2 g/L, platelets 20, 40, 50 and 100, salvage and tranexamic acid over 500 mL, group O Rh negative for women under 50, TACO within 12 h and the commonest cause of transfusion death.
- Confirmed: Surviving Sepsis 2026 (read): balanced over saline, saline in head injury, against starch and gelatin, dynamic tests. European starch suspension 2022 (PMC9786137). Detail of reactions agrees with the medicine and surgery notes.
- Checked by arithmetic: 60 x 65 x 12/36 = 1,300 mL.
- Corrected: infarct trigger "7 to 8 (some 10)" is now under 10; central line platelets 10,000 (UK 20,000); cross-match times now agree with the surgery note; "99.8% right" removed; reference for reactions was the Quick Reference Handbook; Indian sources named.
- Sources for the open facts, 26 Dec 2026:
- Confirmed: About 50 mmol/L potassium in an old bag. Burke, Frontiers in Pediatrics 2021, https://www.frontiersin.org/articles/10.3389/fped.2021.765306/pdf (40 to 70).
- Corrected: Colloid ratio 1 to 1.3. Myburgh, Resuscitation fluids, NEJM 2013 (1.3 in the starch trials, 1.4 in SAFE), https://www.umassmed.edu/globalassets/anesthesiology/files/resources/2016-resources/resuscitation-fluids-nejmra1208627.pdf. Change: now 1.3 to 1.4 times.
- Confirmed: Maintenance 1 to 3 mL/kg/h. SAGES enhanced recovery, fluid balance, https://sages.org/enhanced-recovery/fluid-balance.
- Confirmed: Iron by vein when surgery is under 6 weeks away. PMC11577930, 2024 (fewer than 4 to 6 weeks).
