# Media plan: Acute diarrhoea and dehydration: ORS, zinc and the drip

- `h-age-assess`: none. Skin pinch drawing wanted, below.
- `h-age-fluid` (with `h-age-tube`, `h-age-planc`, `h-age-io`, `h-age-na`): `b-age-sglt-img` after `b-age-ors`. Bone needle drawing wanted, below.
- `h-age-more` (with `h-age-abx`): none. Doses are tables.
- `h-age-after`: none. Advice in lists.

## Coverage map

- Types, grading, pitfalls, tests: `b-age-kinds`, `b-age-signs`, `b-age-mislead`, `b-age-tests`
- ORS, plans A to C, nasogastric route, sodium disorders: `b-age-ors` to `b-age-sodium`
- Zinc, feeding, antibiotics, HUS, drugs to avoid: `b-age-zinc` to `b-age-hus`
- Home advice, mixing, prevention, programme: `b-age-return` to `b-age-india`
- Rotavirus, norovirus and astrovirus (chapter 312): named in `b-age-kinds`; vaccine in `b-age-prevent`
- Left out: persistent diarrhoea and each bacterial cause (their own notes in PLAN.md)

## Verify

Confirmed while building:
- WHO 2024 (zinc 5 mg conditional, no routine antibiotics or probiotics); IAP STG 2022 watery diarrhoea and dysentery read (plans A to C, zinc 20 and 10 mg, ondansetron, antibiotic doses). High sodium rate: RCH Melbourne page read. 3% saline 2 mL/kg: PMC11363364.

Reviewer (25 Dec 2026):
- Confirmed: plans A to C, zinc 20 and 10 mg for 14 days, ondansetron (IAP watery diarrhoea STG). ORS by tube 20 mL/kg an hour for 6 hours (WHO manual text on rehydrate.org). First 30 mL/kg repeated if the pulse stays weak (MSF copy of the WHO plan). Cholera doxycycline 2 to 4 mg/kg once (IAP; PMC10480713), 300 mg adult dose (PMC13528176). Tinidazole 50 mg/kg, at most 2 g, and metronidazole 5 mg/kg 8-hourly for 5 to 7 days (PMC4169043). Home mix (PMC12377562; other recipes use 8 teaspoons). High sodium limits (RCH Melbourne page).
- Corrected: cefixime 5 days to 3 days, once a day; ceftriaxone 2 to 5 days to 3 days; azithromycin 10 mg/kg/day to 12 mg/kg then 6 mg/kg for 3 days (all IAP dysentery STG; the 5 days in the watery diarrhoea STG is for enterotoxigenic E. coli). Amoebic metronidazole now 5 days (IAP) or 7 to 10 (PMC13286190 for the longer course). 3% saline is for a fit or drowsiness, not for any sodium below 125 (NICE NG29). Zinc shortens illness only after 6 months of age (Cochrane, PubMed 22696352).
- Added: ciprofloxacin 15 mg/kg twice a day for 3 days, at most 500 mg (WHO; PMC6021764); when to consider an antibiotic in watery stools (IAP); "still severe" branch in the algorithm; maximum doses.
- Removed: the claim that 14 days of zinc is what prevents the next illness, as a proven effect at 4 months.
- UNCHECKED (standard teaching): maximum doses of cefixime 400 mg, ceftriaxone 2 g, azithromycin 500 then 250 mg, metronidazole for Giardia 250 mg. Lactose-free trial after 7 to 10 days.

Settled after the review (26 Dec 2026), so no longer UNCHECKED: azithromycin limit of 500 mg a day at 10 mg/kg (PMC9686137).

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Ceftriaxone at most 2 g a day: Kinderformularium (Dutch paediatric formulary), Perth Children's Hospital monograph. Cefixime 8 mg/kg/day, adult dose 400 mg a day: US label 2026. Metronidazole for Giardia: Perth Children's Hospital monograph gives 10 mg/kg a dose, at most 400 mg, so the note's 250 mg limit is lower and safe.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-ors-sglt-mechanism | https://pmc-oa-opendata.s3.amazonaws.com/PMC13047308.1/JPEN-50-339-g001.jpg | Sodium and glucose absorbed together from oral rehydration solution (Figure 1) | Diagram: JPEN J Parenter Enteral Nutr 2026;50(3):339-351, CC BY 4.0, via PMC | e745e20b41ff964163de6c9d893da37ef19e11b965c52bd78e8bb184648bb945 | after `b-age-ors`: The mechanism that explains the ORS recipe |

## Drawings wanted

- After `b-age-pinch`: a hand lifting a fold of belly skin beside the navel, in line with the body, held with the thumb and side of the first finger; second frame, the fold standing for 2 seconds.
- After `b-age-iosteps`: a child's shin with kneecap, tibial tuberosity, growth plate, flat inner face, and the needle at a right angle 1 cm below the tuberosity (2 cm in an older child).

## Deepened 26 Dec 2026

- `h-age-assess`: introduction, what each loss does, how to ask and look, how to do the skin pinch.
- `h-age-fluid`: why ORS works, plan B for a 9 kg child, stomach tube step by step, why Ringer lactate, plan C for a 12 kg child, bone needle step by step, a fit in a dry child. `b-age-sodium` is now shown to every segment, since it holds safety points.
- `h-age-more`: why zinc, why feed, why most need no antibiotic, intussusception as the mimic of dysentery.
- `h-age-after`: who can go home and who stays.

New facts and sources:
- Skin pinch with thumb and first finger, one second, mother's view of the eyes, watch the child drink: IMNCI module (OpenLearn 5.2); belly skin without twisting: MSF Clinical guidelines, dehydration.
- Tube of 6 to 8 French, puffy eyelids mean stop ORS, swollen belly means slower then IV, 100 to 200 mL of water under 6 months if not breastfed: WHO treatment of diarrhoea unit 5 (rehydrate.org) and IAP STG 2022.
- Tube length nose, earlobe, midway xiphisternum to navel; pH 5 or below; air test not proof; stop signs: RCH Melbourne nasogastric tube guideline.
- Bone needle 1 cm (small child) or 2 cm (older) below the tuberosity, 18 gauge, at least 1.5 cm, marrow may not draw back, not in a broken leg or infected skin: RCH Melbourne intraosseous page. Flush 5 to 10 mL, 24 hour limits: MSF cholera guideline, appendix 6. Two tries at a vein: Resuscitation Council UK (5 minutes or two attempts).
- 10% dextrose 2 mL/kg for low glucose: DOSES.md, and the dysentery note.
- New numbers (675, 170, 360, 840 mL) are 75 x 9, a quarter of it, and 30 and 70 x 12.
- UNCHECKED (not care): none.
