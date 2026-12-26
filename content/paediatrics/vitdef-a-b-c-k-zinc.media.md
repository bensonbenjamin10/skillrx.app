# Media plan: Vitamins A, B, C, E, K and zinc: read the eyes, skin and gums

- `h-vd-a`: none. Eye stages are a table; no picture of a child in this set.
- `h-vd-bc`: none. A knee X-ray in scurvy would help and can be added later.
- `h-vd-ek`: none. Timing and doses are a table and a pearl.
- `h-vd-min`: none. Skin signs are a table.

## Coverage map

- Vitamin A deficiency and excess (chapter 66): `b-vd-awhat` to `b-vd-atox`
- Vitamin B complex (chapter 67): `b-vd-b`, `b-vd-b6`, `b-vd-folate`, `b-vd-its`
- Vitamin C (chapter 68): `b-vd-c`, `b-vd-rosary`; its excess is left out (kidney stones, of little use here)
- Vitamin E (chapter 70): `b-vd-e`
- Vitamin K (chapter 71): `b-vd-kwhat` to `b-vd-kdose`
- Micronutrient minerals (chapter 72): `b-vd-zn` to `b-vd-minerals`
- Nutritional dermatoses (chapter 712): `b-vd-ae`, `b-vd-skin`
- Left out: iron (`ida-nutritional-anaemia`), vitamin D (`rickets-vitamin-d`), biotin and pantothenic acid beyond one line, megaloblastic anaemia work-up (`ida-nutritional-anaemia`), newborn bleeding in general (`nblood-anaemia-bleeding-polycythaemia`), chromium and manganese (rare).

## Verify

Confirmed while building:
- Vitamin A treatment by age on days 1, 2 and 14: Community Eye Health Journal 2013 table and `sam-severe-acute-malnutrition` (MSF gives the third dose on day 8). Programme doses: `imm-schedule-catchup-aefi`. Pregnancy limit 10,000 IU a day or 25,000 a week: MSF page.
- Bitot spots above 0.5%: PMC8959797, PMC7003595.
- Thiamine 25 mg IV over 30 minutes, 25 mg IM, 10 mg by mouth: MSF essential drugs page. A trial in Laos used 100 mg a day (PMC11092315).
- Nicotinamide 100 mg three times a day, vitamin C 100 mg and 250 mg three times a day: MSF pages.
- B12 and folic acid doses, B12 before folate: IAP STG 2022 megaloblastic anaemia.
- Pyridoxine 100 mg a day in newborns, 30 mg/kg/day at most 300 mg in infants: PMC12360241.
- Infantile tremor syndrome, tremor that stops in sleep, propranolol: PMC13337440.
- X-ray signs of scurvy: PMC12487768.
- Vitamin K 1 mg and 0.5 mg under 1,000 g: GoI guideline as reported by Medical Dialogues, and DOSES.md. Oral 2 mg x 3: PMC12941253, PMC13652918 (does not protect babies with cholestasis).
- Vitamin E 50 to 400 IU a day in cholestasis: IAP STG 2022. About 40 mg/kg/day in AVED: PMC9448968.
- Zinc in diarrhoea and in malnutrition: DOSES.md and the two existing notes. Acrodermatitis 3 mg/kg/day, 1 to 3 for life: PMC12856505, PMC12521432. Serum zinc 65 mcg/dL: PMC13531376.
- Menkes treatment in the first 4 weeks: FDA announcement, January 2026.
- Salt iodine 15 ppm at home, 30 at production: PMC12679958, PMC13678325.
- CNNS zinc 19%, B12 14%, folate 23%: PMC13494192. Daily allowances: ICMR-NIN 2020 short report.

Reviewer (26 Dec 2026):
- Corrected: vitamin K for a bleed, 1 to 2 mg to 1 mg IV slowly (PMC13201939 used 1 mg IV with plasma 10 mL/kg; MSD Manual gives 1 mg; same as `nblood-anaemia-bleeding-polycythaemia`). Plasma 10 to 15 mL/kg kept, as in DOSES.md.
- Corrected: brain bleeding in late vitamin K lack, "about half" to "half or more" (50 to 70%: PMC10255381).
- Corrected: B12 in the severely anaemic, malnourished or tremulous baby now starts at 25 mcg a day for 2 to 3 days, then 50 mcg a day, not 1,000 mcg from day 1: newer IAP schedule as restated in PMC13462225 (the IAP text itself was not opened). The IAP STG 2022 dose stays in the table for others. The potassium warning is confirmed by the same paper.
- Corrected: night blindness "above 1%" to "1% or more"; retinol under 0.7 micromol/L in 20% or more confirmed (PMC13885531).
- Corrected: third vitamin A dose in measles with eye signs, day 14 to 2 to 6 weeks later, as in `measles-rubella-mumps-varicella`.
- Confirmed: riboflavin 5 to 10 mg a day sits in the MSD Manual range of 5 to 30 mg a day (not a child-specific figure).
- Confirmed: thiamine 25 mg IV, 25 mg IM once or twice a day, 10 mg by mouth (MSF); folic acid by age, B12 doses, B12 first (IAP STG 2022); vitamin E 50 to 400 IU (IAP STG 2022); fluoride 1.5 mg/L (PMC13793537). 1 + 8 x 2 = 17 lakh IU.
- UNCHECKED (plain teaching): syrup strength 1 lakh IU per mL; surgery for biliary atresia before 60 days (matches `njaun-jaundice-exchange`); pain relief from vitamin C in 1 to 3 days; plasma 10 to 15 mL/kg has no guideline opened in this review.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-bitot-spot | in library | Bitot spot on the bulbar conjunctiva in vitamin A deficiency (Figure 1) | Photo: Cureus 2023;15(8):e42961, CC BY 4.0, via PMC | c237f56a390b9fd10b0825580a4741ee3045c6d2373a5db2e01f54a933ac729e | after `b-vd-xero`: The sign that sends a child for vitamin A today |
| paed-keratomalacia | https://pmc-oa-opendata.s3.amazonaws.com/PMC10734353.1/cureus-0015-00000049172-i02.jpg | Keratomalacia with a perforated cornea in a boy of 7 with vitamin A deficiency (Figure 2) | Photo: Cureus 2023;15(11):e49172, CC BY 4.0, via PMC | 504b86ed4064763c2029f8c6d12a1b7969327a6e6a2a88206ba9913d8d551376 | after `b-vd-eye`: What a missed dry eye becomes |
| paed-scurvy-knee | https://pmc-oa-opendata.s3.amazonaws.com/PMC2952912.1/IJPED2010-717518.001.jpg | Knee X-ray in childhood scurvy: white line of Frankel and Pelkan spurs (Figure 1) | Radiograph: Int J Pediatr 2010;2010:717518, CC BY 3.0, via PMC | c8aa1781268eaec0eb2c48b60b6ee5916f7c8892416b65aa79ae444d26d8acc0 | after `b-vd-c`: The knee film that makes the diagnosis |
| paed-acrodermatitis-legs | https://pmc-oa-opendata.s3.amazonaws.com/PMC11545764.1/cureus-0016-00000071134-i01.jpg | Acrodermatitis enteropathica: scaly plaques on the legs of a 2-year-old (Figure 1) | Photo: Cureus 2024;16(10):e71134, CC BY 4.0, via PMC | b6defb092ac8176445350e4e0390c4a0af850b9fa1b6bbd7918a790c429f51a1 | after `b-vd-ae`: A rash after weaning that is mistaken for ringworm or psoriasis |
