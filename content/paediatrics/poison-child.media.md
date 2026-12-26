# Media plan: The poisoned child: first hour, household poisons, tablets, lead and toxic foods

- `h-poi-hour`: none. The algorithm, toxidrome and antidote tables carry it.
- `h-poi-home`: none. Tables and an ordered list; no pictures in this set.
- `h-poi-metal`: none. Stages and levels are tables.
- `h-poi-food`: none. A clue table and a case.

## Coverage map

- Poisoning (94): `b-poi-think` to `b-poi-op`, iron `b-poi-iron`, `b-poi-ironrx`, case and prevention
- Lead (761): `b-poi-lead`, `b-poi-leadrx`, `b-poi-edta`
- Heavy metals (760), chemical pollutants (759): `b-poi-other`
- Heart drugs, salicylate, methanol, cyanide (94): `b-poi-more`, `b-poi-gaps`
- Nonbacterial food poisoning (762): `b-poi-foods`
- One line only, taught elsewhere: corrosives (Food pipe note), button battery (Airway note), kerosene lungs (Airway note), paracetamol (Hepatitis note), diethylene glycol kidney (Kidney injury note)
- Left out: digoxin antibody dose, adult liquor poisoning

## Verify

Confirmed while building:
- IAP STG 2022 poisoning and paracetamol texts read: toxidromes, no charcoal for iron, hydrocarbon and alcohol, phosphorus stages, acetylcysteine, poison centre number.
- Atropine child range 0.02 to 0.05 mg/kg: PMC11268079. Pralidoxime 30 mg/kg then 8 mg/kg/h: PMC13246183; at most 2 g: PMC8177957.
- Naloxone 0.01 then 0.1 mg/kg, at most 2 mg, 24-hour watch; methylene blue; flumazenil; bicarbonate 1 to 2 mmol/kg: PMC8177957.
- Charcoal at most 50 g, no routine lavage, no phenytoin, 6 hours for kerosene: PMC13793744, PMC13871650, RCH Melbourne.
- Iron stages, bowel washout 30 mL/kg/h, desferrioxamine 15 mg/kg/h and 80 mg/kg/day: RCH Melbourne. Octreotide and 24-hour watch for sulfonylureas: RCH Melbourne.
- Lead levels, succimer, dimercaprol 2.5 to 3 mg/kg 4-hourly, calcium edetate up to 40 mg/kg twice a day: WHO 2021, full text read.
- Litchi advice: PMC13513547. Epidemic dropsy: PMC10172017. Paraquat ban: S.O. 5234(E), 22 Sept 2026. Contaminated syrups: WHO alert 5/2025.

Reviewer (26 Dec 2026):

Confirmed:
- Atropine first dose limit 2 mg: Quebec antidote guide (CAPQ, child dose page). Others differ: Perth Children's Hospital 0.05 mg/kg at most 3 mg, Sydney Children's Hospitals at most 1.2 mg. Doubling every 5 minutes, then 10 to 20% of the total each hour: Sydney and Austin Health.
- Pralidoxime at most 2 g, then at most 500 mg/h in children: CHEO parenteral manual. 8 mg/kg/h: PMC13246183.
- Succimer at most 500 mg a dose (over 45 kg; 1,500 mg/day): PDR summary of the US label.
- Pyridoxine 70 mg/kg, at most 5 g: CAPQ. Octreotide limits 50 mcg and 25 mcg/h: RCH Melbourne.
- Bicarbonate until QRS is under 100 ms: PMC12104600. Phosphorus: calm at 24 to 72 hours, failure after 72 hours, daily liver and kidney tests: PMC3113395, PMC10943409.
- Superwarfarin: a normal INR at 48 hours excludes harm; a minor taste needs no test: LITFL.
- Paraquat order S.O. 5234(E), 22 Sept 2026: number, date and subject confirmed by search results, not opened.
- Acetylcysteine agrees with `hepatitis-alf`.

Corrected:
- Camphor fits "within minutes to 2 hours" to "usually within 90 minutes" (RCH). Cassia "in winter" to "September to December" (PMC3307174).
- Methylene blue had no limit: now at most 7 mg/kg in 24 hours (CAPQ). Naphthalene: watch for a week (IAP 2022).

Added:
- `b-poi-more` (calcium channel blocker, beta-blocker, digoxin, salicylate, methanol, cyanide), `b-poi-gaps`, one card. Sources: CAPQ algorithms April 2026 and antidote pages (calcium, insulin, glucagon, fomepizole, hydroxocobalamin, bicarbonate rate limit), CHOP 2026 (calcium gluconate at most 3 g), RCH Melbourne (salicylate).

UNCHECKED:
- Phosphorus: the exact 5 days of tests. Anion gap list and which poisons dialysis removes (standard teaching). Atropine and potassium care in digoxin poisoning (standard teaching).
- IAP suggests stomach wash within 1 hour, and potassium permanganate in phosphorus poisoning; international advice is against routine wash. The note follows the latter and says so for the wash.

Dose check, later on 26 Dec 2026:
- Added: first naloxone dose at most 0.4 mg (Perth Children's Hospital monograph; Kinderformularium).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-pinpoint-pupils-op | in library | Bilateral pinpoint pupils in organophosphate poisoning, with EEG (Figure 1) | Photo: Cureus 2025;17(12):e99323, CC BY 4.0, via PMC | 17f95e0365539d32286b2e66e8b21c1e02a923677c6d99d7b282bef0211acc17 | after `b-poi-toxi`: The one eye sign that splits two toxidromes |
| paed-tricyclic-wide-qrs | in library | ECG in severe amitriptyline poisoning, wide-complex tachycardia with QRS over 160 ms (Figure 1) | ECG: Int J Emerg Med 2026;19:4, CC BY 4.0, via PMC | 39ce5279cf57ebef298ad83c8d21d9fd431b259ebdca40dc646a7261661bb0a0 | after `b-poi-anti`: The ECG that triggers bicarbonate |
| paed-lead-basophilic-stippling | https://pmc-oa-opendata.s3.amazonaws.com/PMC11227049.1/EDM23-0066fig1.jpg | Coarse basophilic stippling and nucleated red cells in lead poisoning (Figure 1) | Blood smear: Endocrinol Diabetes Metab Case Rep 2024;2024(2):23-0066, CC BY 4.0, via PMC | 2a12ff0f586655b77b9d1f163325e84b536d5a264b80763ce4102ad97391c686 | after `b-poi-lead`: The smear clue, and a source to ask about |
