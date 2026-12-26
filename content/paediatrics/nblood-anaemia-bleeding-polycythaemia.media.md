# Media plan: The pale, bleeding or plethoric newborn

- `h-nbl-pale`: none. Signs, doses and decisions are tables or an algorithm; no picture needed.
- `h-nbl-bleed`: none. Signs, doses and decisions are tables or an algorithm; no picture needed.
- `h-nbl-scalp`: none. Signs, doses and decisions are tables or an algorithm; no picture needed.
- `h-nbl-thick`: none. Signs, doses and decisions are tables or an algorithm; no picture needed.

## Coverage map

- Anaemia in the newborn (chapter 139): `b-nbl-what` to `b-nbl-safe`
- Haemorrhage in the newborn (chapter 142): `b-nbl-first` to `b-nbl-vkdose`
- Polycythaemia (chapter 141): `b-nbl-poly` to `b-nbl-heel`
- Non-immune hydrops (chapter 143): `b-nbl-hyd` to `b-nbl-hydtx`
- Blood disorders (chapter 138): section opener in the book, covered by the whole note
- Left out: Rh and ABO haemolytic disease (njaun-jaundice-exchange); intraventricular haemorrhage (nbrain-hie-ivh-seizures)

## Verify

Confirmed while building:
- Vitamin K 1 mg IM, 0.5 mg under 1,000 g (GoI guideline as reported on speciality.medicaldialogues.in; the GoI PDF itself did not download). Oral 2 mg x 3 (ESPGHAN, PMC12941253). Late form 2 weeks to 6 months (PMC13500890).
- Bleeding: vitamin K 1 mg IV, plasma 10 to 15 mL/kg (Safer Care Victoria page). Mostly brain bleeds in an Indian series, 71% (PMC9969226).
- Platelets below 25,000, alloimmune keep above 30,000, red cells 10 to 15 mL/kg, restrictive line, feeds held, CMV-safe blood, no prophylactic plasma (NNF India 2020 key recommendations, PDF read). Indian practice for bleeding, 50,000 (PMC12668949). IVIG 1 g/kg (PMC13602166, PMC12860588).
- Red cell lines by week, 11/10/9 and 10/8.5/7 g/dL (PMC12432813, summarising the 2024 international guideline).
- Polycythaemia: definition, plan by haematocrit, formula, 20 mL/kg, saline, gut necrosis risk (AIIMS protocol 2019, PDF read; PMC10796508 uses 70% in babies without signs).
- Volume 10 mL/kg over 5 to 10 minutes (DOSES.md). Iron 2 mg/kg/day from 2 weeks (ICMR).
Reviewer (26 Dec 2026):
- Confirmed: vitamin K 1 mg and 0.5 mg, never the 10 mg/mL strength (GoI guideline PDF opened on nhm.gov.in); 1 to 3 mg IV used for a bleed, so 1 mg stands (PMC7146284); polycythaemia lines, formula, blood volumes, saline (AIIMS 2019 PDF); the dip, 9.5 to 11 g/dL at term by 9 to 12 weeks and 7 to 8 preterm at 4 to 6 weeks (PMC10488827); PlaNeT-2 direction (PMC13732632); platelets above 30,000, or 50,000 with bleeding, in FNAIT (PMC13552636). Anaemia line: one review uses 13.5 g/dL (PMC11488222); 13 kept.
- Corrected: "HPLC on both parents" for alpha thalassaemia, to HPLC of the baby and gene test of the parents, since a carrier's HPLC can be normal; beta thalassaemia removed as a cause of newborn anaemia; subgaleal layer, to between galea and periosteum; red cell table caption, to under 30 weeks; reference of `q-nbl-hydq`, from the blood guideline to the book title.
- Added: ampoule row, `b-nbl-fetal`, platelet aim when an alloimmune baby bleeds.
UNCHECKED (standard teaching, not opened):
- Haemoglobin 14 to 20 g/dL at birth and the 13 g/dL line; normal count after 20% loss; Apt test steps; hourly scalp checks for 6 to 8 hours; transfusion over 3 to 4 hours; TOP and ETTNO as summarised; middle cerebral artery 1.5 times the median; alpha thalassaemia carrier with a normal HPLC; the "under 30 weeks" limit of the red cell table.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-vkdb-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC11305608.1/cureus-0016-00000064098-i01.jpg | Brain bleeding in vitamin K deficiency, CT of a newborn (Figure 1) | CT: Cureus 2024;16(7):e64098, CC BY 4.0, via PMC | 08a52ab2f9e703b3ed921516a7afcb03f38cb4683e6bc6de933e8aff89f17624 | after `b-nbl-vk`: The worst result of a missed vitamin K dose |
| paed-scalp-swelling-layers | in library | Subgaleal swelling, cephalhaematoma and caput succedaneum by layer, schematic (Figure 6) | Diagram: JAAD Case Rep 2024;56:99-103, CC BY 4.0, via PMC | 5e342ce2563d359074899cc5e71be9ae2c4d6fddd9d086fe37bc5b0cdfb66563 | after `b-nbl-sites`: Why only the subgaleal bleed can empty the circulation |
| paed-hydrops-ultrasound | in library | Fetal hydrops from syphilis on ultrasound, before and after treatment (Figure 1) | Scan: J Clin Med 2025;14(11):3671, CC BY 4.0, via PMC | 6c18397c526536e404efebcb26d60adfa262af5e8a4976bac351fbd4f5386d3a | after `b-nbl-hyd`: What hydrops looks like, in a cause that can be treated |
