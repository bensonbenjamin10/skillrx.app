# Media plan: Injury, burns, drowning and cold: the first hours

- `h-tbd-injury`: none. Steps, CT rules and spine points are tables; no picture needed.
- `h-tbd-burn`: none. Depth and fluid are tables; no picture of an injured child is used.
- `h-tbd-drown`: none. The rescue order is an algorithm.
- `h-tbd-cold`: none. Stages, local injury and altitude doses are tables.

## Coverage map

- Burn injuries (chapter 89): `b-tbd-first` to `b-tbd-cord`, `b-q-tbd-fluidq`, `b-q-tbd-burnq`
- Acute care of multiple trauma (80): `b-tbd-why` to `b-tbd-tbi`, `b-tbd-bp`
- Spinal cord injuries (81): `b-tbd-spine`, `b-q-tbd-spineq`
- Altitude illness (87): `b-tbd-alt`, `b-q-tbd-altq`
- Drowning (88): `b-tbd-drownwhat` to `b-tbd-bucket`
- Cold injuries (90): `b-tbd-hypo`, `b-tbd-coldarrest`, `b-tbd-local`, `b-q-tbd-biteq`
- Left out: solid organ injury, equipment sizes, burn surgery and dressings in detail (taught in the surgery notes on the injured child and on burns); inflicted injury (abuse-pocso-violence); brain pressure in detail (raisedicp-headache-stroke)

## Verify

Confirmed while building:
- Burn fluid 2 mL/kg/% plus maintenance, urine 1 mL/kg/h, cooling 10 to 15 minutes, palm with fingers 1%, rule of fives, admission list: IAP STG 2022 burns, read. IAP's separate office-injury STG still gives Parkland 4 mL. Start at 3 mL/kg/%, maintenance with dextrose, hourly 10% steps, 1 mL/kg/h under 30 kg: Vanderbilt paediatric burn protocol, July 2026. American Burn Association 2 mL/kg/% is an adult recommendation (AAFP summary, August 2025).
- PECARN head rules, normal targets in severe head injury (PaCO2 35 to 40, SpO2 92 to 99, sodium 140 to 150): IAP STG 2022 traumatic brain injury. 3% saline 3 mL/kg max 250 mL: DOSES.md and raisedicp-headache-stroke. IAP prints 1 to 3 mL/kg "maximum 25 mL", which looks like a misprint.
- Tranexamic acid 15 (to 20) mg/kg max 1 g, then 2 mg/kg/h max 1 g, within 3 hours; five rescue breaths in drowning; no routine warm immersion with reduced consciousness; trunk warming, 1 C an hour, stop at 35 C, fluid 39 to 42 C; below 30 C three shocks, one adrenaline dose, no amiodarone; 30 to 35 C drugs every 8 minutes: Resuscitation Council UK paediatric life support 2025 (ERC 2025 text), read. The adult rule in the medicine note (no adrenaline below 30 C) differs from this paediatric rule.
- CPR with breaths after drowning, hospital for anyone resuscitated: AHA newsroom summary of the 2024 focused update. No belly thrusts, no routine antibiotic or steroid, 6-hour watch, stopping times: Wilderness Medical Society 2024 summary page. 4 to 6 hours for mild grades: US Joint Trauma System drowning guideline, March 2025. A normal chest examination may allow earlier discharge (PMC11826124).
- SCIWORA delay of 30 minutes to 4 days: PMC12118219. No reliable steroid regimen in children: PMC10530251, PMC9184374.
- Altitude doses for children: CDC Yellow Book table.
- Cold panniculitis of the cheek: PMC12088496, PMC8395775. Labial artery bleeding: PMC4197509.
- Drowning framework and the figure of 38,000: PIB 1985748. PM RAHAT: PIB 2228172.

Reviewer (26 Dec 2026):
- Confirmed: adrenaline in cold arrest (child below 30 C one dose, none if bypass is immediate; 30 to 35 C every 8 minutes; amiodarone only above 30 C; at most three shocks), tranexamic acid, trunk warming, five first breaths in Europe: Resuscitation Council UK 2025 text, opened again. Hospital for all who needed rescue breaths: AHA newsroom. Frostbite thaw at 37 to 39 C for about 30 minutes, alteplase within 24 hours, no refreezing: Wilderness Medical Society 2024, read. Cooling 20 minutes within 3 hours: Melbourne burns page. Burn formula, no early antibiotic, admission list, tetanus: IAP 2022 burns. Hydroxocobalamin 70 mg/kg, max 5 g: PMC8177957.
- Corrected: silver sulfadiazine avoided "in a newborn" to "under 2 months" (IAP); intubation now says GCS 8 or less; severe fall defined (above 0.9 m under 2 years, 1.5 m from 2, PECARN); a single vomit "risk 1 in 100" to the risk of the whole middle group; 30 to 35 C "drugs at twice the gap" to adrenaline every 8 minutes with shocks as usual; reference of the frostbite question, European life support to Wilderness Medical Society.
- Added: `b-tbd-belly` (belly and pelvis), `b-tbd-special` (cyanide, high voltage, chemical).
- UNCHECKED: two first breaths as the American number (the AHA instructor papers opened name no number; no Indian figure for drowning found); a week of levetiracetam or phenytoin; core temperature bands and signs in children; urine above 1 mL/kg an hour for dark urine after high voltage; care of a stable torn spleen or liver without surgery (standard teaching).

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Corrected: 2 first breaths "American" to "American Red Cross", as the AHA papers name no number. Red Cross guideline database: 2. Resuscitation Council UK 2025: 5 for any child. No Indian number was found.

Morphine dose lowered, 26 Dec 2026, on Benson's yes (over 1 year, same as the Anaesthesiology note):
- IV morphine over 1 year of age. Old: 0.05 to 0.1 mg/kg, at most 5 mg. New: 25 to 50 microgram/kg, at most 2 mg a dose, every 15 minutes if needed, at most 5 doses in an hour. Perth Children's Hospital monograph: 25 to 50 microgram/kg, 1 to 2 mg above 40 kg, at most 5 doses in 60 minutes. Royal Children's Hospital Melbourne: 2 mg at most, as recorded in the Anaesthesiology note. This replaces any older morphine line above.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-fast-morison-positive | https://pmc-oa-opendata.s3.amazonaws.com/PMC12699813.1/13063_2025_9137_Fig1_HTML.jpg | Positive FAST: blood between the liver and the right kidney (Fig. 1) | Ultrasound: Trials 2025;26:564, CC BY 4.0, via PMC | 3b34f4b305e650f6be923eb8ba923a0a9b2bae23c5be5c31c26c4ee7b2cd6d0f | after `b-tbd-belly`: The one view to know at the bedside |
| paed-burn-depth-zones | https://pmc-oa-opendata.s3.amazonaws.com/PMC9563909.1/cells-11-03073-g001.jpg | Burn depth in four grades, and the three zones of a burn (Figure 1) | Diagram: Cells 2022;11(19):3073, CC BY 4.0, via PMC | d47314580906a47de913d918f20e9d836b62bd4da0157e2d7decfa550015aa73 | after `b-tbd-depth`: Ties the look of a burn to its depth |
| paed-drowning-lungs-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12964328.1/cureus-0018-00000102778-i01.jpg | Lungs after drowning in a 6-year-old, before and after prone positioning (Figure 1) | Radiographs and CT: Cureus 2026;18(2):e102778, CC BY 4.0, via PMC | 1a12173eeb10c04168f05a19934b0ded0fc5c49ccb60995360213b4c3ebe375f | after `b-tbd-drownwhat`: Shows the collapse behind the low oxygen |
| paed-hape-child-chest-films | https://pmc-oa-opendata.s3.amazonaws.com/PMC11036292.1/pediatrrep-16-00023-g001.jpg | High-altitude lung oedema in a 3-year-old: arrival, day 2 and day 5 (Figure 1) | Radiographs: Pediatr Rep 2024;16(2):271-7, CC BY 4.0, via PMC | 267ff3d7d49573870d2ee5e15550116fb19827b69efe58faa4fa488c869be3d9 | after `b-tbd-alt`: It looks like pneumonia, but clears in days |
