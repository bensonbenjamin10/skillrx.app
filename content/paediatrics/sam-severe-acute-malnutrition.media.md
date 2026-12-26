# Media plan: Severe acute malnutrition: finding it, the first week, and the way back

- `h-sam-find`: none. Skin and oedema signs are taught in words: pictures of these children would show faces or bodies of identifiable children.
- `h-sam-stab`: none. Skin and oedema signs are taught in words: pictures of these children would show faces or bodies of identifiable children.
- `h-sam-feed`: none. Skin and oedema signs are taught in words: pictures of these children would show faces or bodies of identifiable children.
- `h-sam-home`: none. Skin and oedema signs are taught in words: pictures of these children would show faces or bodies of identifiable children.

## Coverage map

- Definitions, marasmus and kwashiorkor, under 6 months, appetite test: `b-sam-def`, `b-sam-kinds`, `b-sam-under6`, `b-sam-appetite`
- Ten steps, shock, antibiotics, micronutrients: `b-sam-ten` to `b-sam-micro`
- Refeeding syndrome (chapter 63), feeds, change-over: `b-sam-refeed`, `b-sam-feeds`, `b-sam-trans`
- Discharge, NRC, follow-up: `b-sam-exit`, `b-sam-nrc`, `b-sam-mother`
- Left out: food insecurity in high-income countries (chapter 62) and malnutrition of chronic disease (chapter 64): for the note on faltering growth

## Verify

Confirmed while building:
- WHO 2023 guideline read (exit criteria, ReSoMal preferred, RUTF energy); ICMR STW 2019 read (antibiotics, potassium, magnesium, zinc, copper, iron, vitamin A, transfusion limits, MUAC below 11.0 cm under 6 months); IAP STG 2022 read (dextrose, ORS rate, F-75 steps).

Reviewer (25 Dec 2026)

Confirmed:
- F-75 at 130 mL/kg/day, 100 in severe oedema, 12 then 8 then 6 feeds, and the worked volumes; F-100 at 150 to 220 mL/kg/day: MoHFW F-IMNCI Chart Booklet 2023.
- Shock: 15 mL/kg over 1 hour, both fluids, 10% dextrose 5 mL/kg: F-IMNCI 2023, MoHFW NRC guideline, WHO pocket book 2005. Blood after failed fluid and 4 mL/kg/hour: WHO pocket book 2005.
- Change-over signs (pulse 25 with breathing 5, two checks), weight gain bands (below 5, above 10 g/kg/day), 10 mL steps: WHO pocket book 2005.
- Vitamin A on days 1, 2 and 14; folic acid, zinc, copper, iron; wages paid to the mother: MoHFW NRC guideline.
- WHO 2023: exit criteria, RUTF 150 to 185 kcal/kg/day. ICMR STW (dated October 2019): antibiotics, potassium, magnesium, MUAC below 11.0 cm. NFHS-5 7.7%: IAP STG 2022.

Corrected:
- Vitamin A: 100,000 IU for any child from 6 months who weighs under 8 kg (the note gave 200,000 IU to all over 12 months).
- Vitamin A for children without eye signs: one dose unless given in the last month or feeds are fortified (MoHFW).
- Stop IV or oral fluid when pulse rises by 15, not 25 (F-IMNCI 2023, IAP STG 2022).
- Rehydration after 2 hours: 5 to 10 mL/kg in alternate hours (the words "an hour" removed).
- ORS in place of ReSoMal needs 20 mmol/L extra potassium (MoHFW, IAP).
- Shock not better: antibiotic change and adrenaline from 0.1 mcg/kg/min added (F-IMNCI 2023). Ceftriaxone dose added: 100 mg/kg/day in 2 doses (F-IMNCI 2023; the ICMR STW gives 50 mg/kg once daily).
- NRC: guideline still uses 15% weight gain and follow-up to -1 Z; now said, beside the WHO rule.

- RUTF energy "about 5.5" to 5.2 to 5.5 kcal/g (Codex and WHO 520 to 550 kcal/100 g: PMC12685614).

Known differences, note unchanged: oral amoxicillin is 15 mg/kg three times a day for 5 days in F-IMNCI 2023 and IAP, and 50 mg/kg twice a day at home in the ICMR STW. The note keeps 40 to 45 mg/kg twice a day from DOSES.md. ICMR transfuses at Hb 4 to 6.5 with distress; the note keeps 4 to 6 (WHO).

UNCHECKED (standard teaching, source not opened):
- Halving the feed in refeeding syndrome and its onset within 5 days.
- F-100 not given undiluted under 6 months; furosemide 1 mg/kg for feed-related heart failure.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Corrected: F-100 under 6 months. Old: not undiluted. New: breast milk first, then formula or F-75; diluted F-100 only without oedema (WHO 2023, part b); no full strength if unstable, dehydrated, swollen or with diarrhoea (part c). Halving the feed and furosemide 1 mg/kg are still UNCHECKED.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-kwashiorkor-legs | https://pmc-oa-opendata.s3.amazonaws.com/PMC9853421.1/fped-10-1083155-g002.jpg | Oedema and peeling rash of the legs in kwashiorkor (Figure 2) | Photograph: Front Pediatr 2022;10:1083155, CC BY 4.0, via PMC | dbe79d64e6cbc596f68ed5d55d9a9edee4aba82324c2ccf908ae98f8d93395ad | after `b-sam-kinds`: Oedema of both feet plus dermatosis at a glance |
| paed-kwashiorkor-weight-chart | https://pmc-oa-opendata.s3.amazonaws.com/PMC9853421.1/fped-10-1083155-g003.jpg | Weight chart of an infant with kwashiorkor, with albumin values (Figure 3) | Chart: Front Pediatr 2022;10:1083155, CC BY 4.0, via PMC | 27ca1db46a987094733c20307934c203f0c4e938e83270c5764f8895fc6ba0a5 | after `b-sam-def`: Why a normal weight does not exclude SAM when there is oedema |
