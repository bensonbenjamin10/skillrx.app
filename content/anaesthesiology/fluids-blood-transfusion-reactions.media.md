# Media plan: Fluids, blood and transfusion reactions (Morgan & Mikhail 7e, chapter 51)

- `h-bl-fl`: none. The bags are a table.
- `h-bl-when`: none. Triggers and groups are tables.
- `h-bl-react`: none. A chest film of TRALI is in content/medicine/transfusion-reactions.json.
- `h-bl-mass`: none. The decision is an algorithm.

No picture was placed.

## Coverage map

- Fluids compared, trials, fluid response, fluid in theatre -> `h-bl-fl`
- Triggers, doses, allowable loss, blood management, groups, cross-match, bedside checks -> `h-bl-when`
- Reactions, wrong name, first steps, TACO and TRALI -> `h-bl-react`
- Massive transfusion, storage, refusal of blood, India -> `h-bl-mass`
- Trauma targets -> the trauma note; bleeding at birth -> the obstetric note; blood in children -> the children note
- Active lesson -> left out: the algorithm carries the decision

## Verify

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
