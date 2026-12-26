# Media plan: Snake, scorpion and insect: the bitten and stung child

- `h-env-snake`: none. Snakes, first aid and bedside checks are a table and lists; no pictures in this set.
- `h-env-asv`: none. Doses and reactions are tables, with one algorithm.
- `h-env-after`: none. Complications are a table.
- `h-env-sting`: none. Grades and treatment are a table.

## Coverage map

- Envenomations (768), snake: `b-env-why` to `b-env-other`
- Scorpion: `b-env-scorp` to `b-env-scwrong`
- Bees, wasps, spiders, ticks, sea animals: `b-env-bee`
- Prevention and programme: `b-env-prevent`, `b-env-india`
- Left out: rabies and mammal bites (one line, pointing to the polio and rabies note); North American snakes and spiders; toxic fish (poisoning note)

## Verify

Confirmed while building:
- IAP STG 2022 snakebite read in full: 10 vials at any weight, 10 mL/kg (5 mL/kg small infant), no test dose, repeat at 6 hours to 30 vials, neurotoxic repeat at 1 to 2 hours to 20 vials, neostigmine and atropine, reactions, prednisolone, fasciotomy above 40 mmHg, locked-in state.
- MoHFW STG 2016 quick reference read: clotting test hourly for 3 hours then 6-hourly, adrenaline premedication 0.005 mg/kg subcutaneously, stop neostigmine after 3 doses without response, 48 hours in hospital after ASV.
- IAP STG 2022 scorpion read in full: grades, prazosin 30 mcg/kg and 3 hours, antivenom 3 vials, dobutamine 5 to 15 mcg/kg/min, no morphine.
- Same doses as `snake-asv-treatment` and `ectopar-scabies-scorpion` in medicine, `respfail-ards-oxygen` and `allergy-anaphylaxis-food-urticaria` here.

Reviewer (26 Dec 2026):

Confirmed:
- Prazosin 30 mcg/kg (IAP 2022). 0.5 mg is the adult dose (PMC9611377), and no Indian guideline read gives it as a child's limit. One paediatric study allowed 1 mg a dose (PMC11827372). The note now says "the adult dose".
- Neostigmine 1.5 mg and atropine 0.6 mg are the adult doses in MoHFW 2016 (opened); IAP and MoHFW give no child maximum. The note now says so.
- Adrenaline before ASV: MoHFW 2016 advises 0.25 mg, child 0.005 mg/kg, under the skin; IAP 2022 says no routine drug. Both are given. MoHFW's exception (high blood pressure, heart disease) added.
- Antibiotics: MoHFW 2016 calls prophylactic antibiotics unnecessary; IAP gives them for local swelling. The note follows MoHFW.
- NAPSE: launched 12 March 2024, aim to halve deaths by 2030 (PIB, release 2013803). The Centre asked states to make snakebite notifiable, November 2024 (Akashvani News).

Corrected:
- Wasp question source: the unopened book replaced by Vikrant and Parashar, Clin Kidney J 2017 (PMC5761506, opened): 35 patients, 15 to 200 stings, 29 dialysed. "Day 2 or 3" to "days later". "Tens in a small child" to "15 or more; sometimes fewer" (PMC9870272).
- Mammal bites: 15-minute wash, and rabies antibody if the skin is broken, unless fully vaccinated before, as in `polio-afp-rabies`. `staph-strep-skin-bone` has no bite advice, so nothing conflicts.

Added: crepe bandage with splint for a likely neurotoxic bite, trained person, over 30 minutes from hospital (IAP 2022).

UNCHECKED:
- Scorpion: beta-blocker warning, overnight watch for young children (standard teaching). Eye wash 15 to 20 minutes. Pituitary damage after Russell's viper bite in children.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Atropine 0.05 mg/kg then neostigmine 0.04 mg/kg in a child; adult doses 0.6 mg and 1.5 mg: Government of India snake bite guideline (NCDC). It prints no child limit, so the adult dose is the ceiling. Prazosin 30 microgram/kg every 3 hours: Indian Pediatrics 2015, no limit printed; the adult 0.5 mg stays as the ceiling, UNCHECKED.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-krait-fang-marks-back | https://pmc-oa-opendata.s3.amazonaws.com/PMC9630055.1/cureus-0014-00000029849-i02.jpg | Fang marks of a krait bite on the back of a 12-year-old (Figure 2) | Photo: Cureus 2022;14(10):e29849, CC BY 3.0, via PMC | 3c320f0bf26782fadfa9ebea3324c17161f8b8209815129512e211748aec8802 | after `b-env-krait`: How little a deadly bite can show |
| paed-snakebite-hand-swelling | in library | Swelling and blistering of the hand at a snakebite site (Figure 1) | Photo: Cureus 2026;18(9):e115910, CC BY 4.0, via PMC | 66917170d9d89baa43d4ee70394de9b4b14abdf2d94a5df99dc3ece0653166eb | after `b-env-asvwhen`: Swelling that counts as envenoming |
| paed-indian-red-scorpion | https://pmc-oa-opendata.s3.amazonaws.com/PMC13535146.1/MBO3-15-e70373-g005.webp | Indian red scorpion, Hottentotta tamulus: male, female and body parts (Figure 1) | Photos: Microbiologyopen 2026;15(5):e70373, CC BY 4.0, via PMC | 62c7785af9b8a3c8fdb9dff99e3451d80db7f98eabb6746216ba53847b6d98c9 | after `b-env-scorp`: Puts a face to the sting that hurts the heart |
