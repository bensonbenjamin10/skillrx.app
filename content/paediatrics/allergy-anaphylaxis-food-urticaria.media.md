# Media plan: Allergy in children: anaphylaxis, hives, food, drugs, nose and skin

- `h-alg-ana`: none. The dose table and algorithm carry it; no picture needed.
- `h-alg-hives`: none. Look-alikes are a table; no picture in this set.
- `h-alg-food`: none. Tables carry the content; no picture needed.
- `h-alg-atopy`: none. Tables and lists carry the content; no picture in this set.

## Coverage map

- 190 Anaphylaxis: `b-alg-def` to `b-alg-home`
- 189 Urticaria and angioedema: `b-alg-wheal` to `b-alg-look`, `b-alg-hae`
- 191 Serum sickness: `b-alg-look`, `b-alg-serum`
- 192 Food allergy: `b-alg-types` to `b-alg-peanut`, `b-alg-case`
- 193 Drug reactions: `b-alg-drug` (penicillin label agrees with antibiotics-stewardship)
- 187 Insect allergy: `b-alg-sting`
- 182 Basis of atopy, 183 Diagnosis: `b-alg-march`, `b-alg-test`
- 184 Allergic rhinitis, 188 Eye allergy: `b-alg-nose`, `b-alg-spray`
- 186 Atopic dermatitis: `b-alg-ad`, `b-alg-adfear`
- Left out: asthma (asthma-child), Stevens-Johnson and DRESS treatment, inhalant immunotherapy schedules, omalizumab for food allergy (US licence 2024, little used in India)

## Verify

Confirmed while building:
- Adrenaline 0.01 mg/kg IM, maximum 0.5 mg, repeat; two WAO criteria (PMC7607509; DOSES.md for 0.3 mg in a child). Nebulised adrenaline and infusion start: DOSES.md. Fluid 10 mL/kg as in content/medicine/anaphylaxis-recognition-treatment (WAO 2020 says 20 mL/kg).
- Observation 2, 6 and 12 hours: NICE NG258, published 27 May 2026, replaces CG134 (page read).
- Urticaria definitions, antihistamine doses, prednisolone 1 to 2 mg/kg/day for 3 to 5 days: IAP STG 2022 read. Its "subcutaneous or intramuscular" adrenaline was not followed: IM only.
- Cow's milk allergy: IAP STG 2022 read; agrees with chronic-diarrhoea-coeliac-malabsorption.
- Mometasone nasal dose and second-generation antihistamines: IAP allergic rhinitis STG. Eye allergy: IAP allergic conjunctivitis STG (olopatadine chosen over its vasoconstrictor first line).
- FPIES ondansetron 0.15 mg/kg, maximum 8 mg, from 6 months (PMC13381817, PMC11250192).
- Icatibant 0.4 mg/kg, maximum 30 mg, from 2 years (PMC13123228, PMC13184495). C1 inhibitor 20 IU/kg (PMC13856779). Frozen plasma if nothing else; no tranexamic acid for attacks (PMC13123228).
- Peanut 17.2% to 3.2% (PMC13795360). Cephalosporin cross-reaction about 2% (PMC13768962). Serum sickness 5 to 14 days after antivenom (PMC11272001). Venom immunotherapy 3 to 5 years (PMC12723389).
- Tacrolimus 0.03% from 2 years, medium steroid twice weekly, no combination creams, dupilumab licensed in India for adults only (PMC13155719).
- Delhi region food allergy 0.8% (PMC11227004). Hereditary angioedema on the rare disease list (PIB annexure, August 2024).

Reviewer (26 Dec 2026):
- Corrected: plasma in hereditary angioedema 10 to 15 mL/kg to 10 to 20 mL/kg, first dose at most 2 units (international paediatric guideline 2026, PMC13466006).
- Confirmed: fluid 10 mL/kg in a child (Resuscitation Council UK algorithm, read). WAO 2020 says 20 mL/kg (PMC7607509, read): both are now given.
- Corrected: "IgE tests will be negative" in FPIES to "usually negative" (PMC13861606, PMC13217211). Mild steroid and tacrolimus sites now read face, armpits and groin, so that they agree with the elbow-fold question. The arrest dose now has its volume and maximum (DOSES.md). Reference of the food panel question changed to NICE CG116.
- Prednisolone maximum of 40 mg/day in urticaria: no guideline states it; it is below the 60 mg single-dose maximum of the Royal Children's Hospital Melbourne (page read). Kept as the cautious figure, UNCHECKED.
- Added: prick test wheal 3 mm (PMC13687787), eczema criteria (PMC13387542, PMC13642631), egg allergy and vaccines (PMC13860918), rhinitis over 4 weeks (IAP STG 2022); exercise with food, UNCHECKED standard teaching.
- UNCHECKED: Indian auto-injector supply in late 2026 (CDSCO committee minutes of October 2024 could not be opened); auto-injector weights are label weights, and WAO 2020 uses 0.15 mg at 1 to 5 years and 0.3 mg at 6 to 12 years; serum sickness taper of 1 to 2 weeks and its 40 mg maximum; thigh peak at about 8 minutes; antihistamine stopped about a week before a prick test (one 2025 study used 5 days, PMC12419380); fifty stings; FPIES outgrown by 3 to 5 years; one fingertip for two palms.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-thigh-im-depth | https://pmc-oa-opendata.s3.amazonaws.com/PMC13580752.1/PAI-37-e70475-g006.webp | Ultrasound and drawing of skin, fat, muscle and femur at the outer thigh (Figure 1) | Ultrasound: Pediatr Allergy Immunol 2026;37(9):e70475, CC BY 4.0, via PMC | 229313cbda68dff8602450424c21307ba97d23d9b9cf05298092b6fd6b59f23b | after `b-alg-dose`: Where intramuscular adrenaline goes, and how deep |
| paed-acute-urticaria-legs | https://pmc-oa-opendata.s3.amazonaws.com/PMC12821518.1/pediatrrep-18-00002-g002.jpg | Widespread acute urticaria on the legs of a child (Figure 2) | Photo: Pediatr Rep 2026;18(1):2, CC BY 4.0, via PMC | f952bbd153db5de4b308426370333c6699e233a451b34090bed1abf64ed6db98 | after `b-alg-wheal`: What wheals look like, in a child with an infection |
