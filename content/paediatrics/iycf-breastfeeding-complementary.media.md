# Media plan: Infant and young child feeding: breast, bowl and family pot

- `h-iy-start`: none. No pictures in this set; attachment is taught by the CALM mnemonic.
- `h-iy-trouble`: none. The decision is an algorithm and the rest are tables.
- `h-iy-food`: none. Amounts and textures are tables.
- `h-iy-need`: none. Requirements and supplements are tables.

## Coverage map

- Human milk, first hour, position and attachment: `b-iy-what` to `b-iy-position`
- Intake, low supply, breast problems, contraindications, expressed milk: `b-iy-enoughsigns` to `b-iy-express`
- Complementary feeding, WHO 2023 changes, cow's milk, choking, responsive feeding, fussy toddler: `b-iy-gap` to `b-iy-respond`
- Nutritional requirements (chapter 60): energy, protein, EAR and RDA in `b-iy-req`, `b-iy-ear`; supplements in `b-iy-supp`
- Law and programmes: `b-iy-india`
- Left out: school-age and adolescent diets and obesity (`obesity-metabolic`), preterm feeding (`nlbw-preterm-feeding-kmc`), malnutrition (`sam-severe-acute-malnutrition`), HIV prophylaxis doses (`hiv-exposed-infected-child`), adult mastitis drug doses (obstetrics puerperium notes), each vitamin (`vitdef-a-b-c-k-zinc`), parenteral nutrition.

## Verify

Confirmed while building:
- IAP IYCF guidelines 2016 read (indianpediatrics.net/aug2016/703.pdf): 180 days, first hour, weight loss above 10%, meal table, cereal to pulse 2:1, sugar or jaggery for energy, lumps by 9 to 10 months, HIV feeding, galactosaemia.
- MAA one-day module read (nhm.gov.in): CALM, 8 to 12 feeds, 20 to 30 minutes of expression, half and one third of needs, katori of 250 mL, snacks at 6 to 8 months also allowed.
- WHO 2023: read as the ENN summary (ennonline.net/fex/72), not the WHO text itself: milks at 6 to 11 and 12 to 23 months, daily animal foods, sugar, salt, juice, responsive feeding.
- ICMR-NIN 2020 short report read (energy, protein RDA by age). The NIN brief note prints slightly different figures (660 kcal at 6 to 12 months; 1,070 kcal in one table for 1 to 3 years); the note uses the short report.
- Iron 20 mg twice a week, low birth weight 2 to 4 mg/kg/day at most 15 mg: IAP STG 2022 iron deficiency anaemia.
- Vitamin D 400 IU: IAP 2021 guideline read. Vitamin A schedule as in `imm-schedule-catchup-aefi`. Vitamin K 1 mg and 0.5 mg under 1,000 g: GoI guideline as reported by Medical Dialogues, and DOSES.md.
- Milk storage 4 hours and 4 days: PMC11430303, PMC10906764; matches the obstetrics lactation note.
- NFHS-6 figures: ThePrint report, not the fact sheet.
- IMS Act: BPNI Law Book and Indian Pediatrics 2003;40:747 read (bars payment, sponsorship, seminars; up to 2 years).
- 26 weeks, creche from 50 employees: india-briefing.com 2026 summary of the Code on Social Security.

Reviewer (26 Dec 2026):
- Confirmed: WHO 2023, now read as WHO text on NCBI Bookshelf (who373358): milks, no follow-up formula, daily animal foods, fruit and vegetables, limit on 100% juice, sweeteners.
- Confirmed: NFHS-6 50.1% (was 41.8%) and 59.5% (was 45.9%): ThePrint and Medical Dialogues. Exclusive breastfeeding 55.8% (was 63.7%): ThePrint only. The fact sheet itself was not opened.
- Confirmed: energy and protein by age, NIN brief note 2020 (nin.res.in). It prints 660 kcal at 6 to 12 months; 80 kcal/kg x 8.5 kg is 680.
- Confirmed: IAP meal table, extra meals and milk if not breastfed, iron from 2 weeks at 2 to 4 mg/kg/day (maximum 15 mg) and the 4 month or 6 month start (IAP STG 2022).
- Confirmed: milk energy 65 to 70 kcal per 100 mL (PMC13627815 gives 68 to 72); cow's milk at most 500 mL a day (ESPGHAN, PMC8540900); 5 of 8 food groups (PMC13838311, PMC13798007).
- Corrected: "no reason to delay egg, fish or nut paste" stood under WHO 2023, which does not discuss allergy; it is now labelled as allergy guidance.
- Added: prolactin and oxytocin reflexes; mother's extra needs (600 kcal and 17 g, then 520 kcal and 13 g: NIN 2020) and lactational amenorrhoea; herpes sores on the breast (PMC13706221).
- UNCHECKED (plain teaching): colostrum and transitional days; stomach 30 mL/kg; 6 wet nappies, 20 to 30 g a day, stool colour (the first two match `nbexam-normal-newborn-care`); choking foods under 4 to 5 years; 8 to 10 tries; mastitis at 24 hours and no hard massage; PKU and maple syrup urine disease; metoclopramide side effects; 1,000 kcal plus 100 a year; egg and nut allergy timing.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-oxytocin-letdown | https://pmc-oa-opendata.s3.amazonaws.com/PMC7406087.1/pone.0235806.g002.jpg | Oxytocin pathways switched on by breastfeeding (Figure 2) | Diagram: PLoS One 2020;15(8):e0235806, CC BY 4.0, via PMC | e58e7a5fa0022adc95d4f3563b320394e1492008d915bc68413ecd5ca4c0bf2f | after `b-iy-reflex`: The let-down reflex from brain to breast |
| paed-suck-cycle-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC5693509.1/12884_2017_1574_Fig2_HTML.jpg | Ultrasound of one sucking cycle at the breast in a preterm baby (Figure 2) | Ultrasound: BMC Pregnancy Childbirth 2017;17:386, CC BY 4.0, via PMC | 86b4514d63b95c5be494e52e1439d8e8cc9aa8db012d86b034bb9b6b4cbace52 | after `b-iy-position`: Why a deep mouthful of breast matters: the tongue, not the lips, draws the milk |
