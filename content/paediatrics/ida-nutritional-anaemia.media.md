# Media plan: The pale child: iron, B12 and folate deficiency, and what mimics them

- `h-nan-pale`: none. Cut-offs and sorting are tables; no pictures in this set.
- `h-nan-iron`: none. Mimics, doses and non-response are tables and an algorithm. A blood film could be added later.
- `h-nan-big`: none. Tests and doses are tables.
- `h-nan-other`: none. Causes and prevention are tables.

## Coverage map

- Iron-deficiency anaemia (chapter 504): `b-nan-why` to `b-nan-iron4all`, `b-nan-prev`, `b-nan-hold`
- Anaemias, approach (496): `b-nan-cut`, `b-nan-old`, `b-nan-mcv`, `b-nan-red`, `b-nan-blood`
- Physiological anaemia of infancy (502): `b-nan-phys`
- Megaloblastic anaemias (503): `b-nan-b12why` to `b-nan-its`
- Chronic disease and renal disease (500): `b-nan-acd`, `b-nan-ckd`
- Other microcytic anaemias (505): `b-nan-lab`, `b-nan-micro`
- Development of the haematopoietic system (495): `b-nan-dev`
- Left out: thiamine-responsive anaemia, orotic aciduria and other rare inborn causes (few patients); erythropoietin doses (aki-ckd-hus); thalassaemia and sickle care (thal-sickle)

## Verify

Confirmed while building:
- Cut-offs and severity by age, treatment doses by weight band for 3 months, repeat Hb at 1, 2 and 3 months, referral, withholding rules, deworming, 7x7x7: Anemia Mukt Bharat Abhiyaan guideline (June 2026), nhm.gov.in PDF read through a fetch tool (last chapters not reached); the same table and doses in PMC13770439. IAP 2022 papers still print 11.0 for 6 to 59 months.
- Iron 2 to 3 mg/kg once daily, 2 to 3 months after normal, response limits, MCV limits, ferritin 12, 15 and 30, iron sucrose 1 to 4 mg/kg (100 and 200 mg limits), ferric carboxymaltose 15 mg/kg, deficit formula, B12 oral and injected schedules, durations, folic acid 1 to 5 mg, B12 and folate levels, 9-month screen, CNNS 41%: IAP joint committee, Indian Pediatr 2022;59:782, read.
- Ferric carboxymaltose limit of 750 mg from 1 year (US label as restated): PMC13813044, PMC12821433.
- Iron 3 mg/kg, preterm 2 to 4 mg/kg (at most 15 mg), NFHS-5 67%: IAP STG 2022. B12 1,000 mcg from the start and folate under 6 months 50 mcg: IAP STG 2022 megaloblastic anaemia. The B12 low start agrees with vitdef-a-b-c-k-zinc.
- Pyridoxine 50 to 200 mg/day in ALAS2 anaemia: PMC13579797.
- Physiological dip: agrees with nblood-anaemia-bleeding-polycythaemia. Transfusion limits and furosemide: DOSES.md.

Reviewer (26 Dec 2026):
- Confirmed: programme doses, repeat Hb at 1, 2 and 3 months, referral, deworming: Anemia Mukt Bharat guideline read again through a fetch tool. B12 25 mcg start, 50 and 100 mcg steps, folic acid 10 to 14 days later, iron sucrose and ferric carboxymaltose, 2.145 in the deficit formula, transfusion limits: IAP, Indian Pediatr 2022;59:782, PDF read. Milk 1 hour before and 2 hours after: IAP STG 2022.
- Confirmed: lead chelation at 45 micrograms/dL or more (WHO limit as restated in PMC13512671).
- Corrected: ferritin with infection, 30 for all ages to 30 with WHO's 70 from 5 years (PMC13466916 restates 70 for adults; the child limit from 5 years is recalled). Folic acid in infants: 50 mcg may be enough (IAP 2022). Lead question cited the IAP anaemia paper; now the WHO lead guideline.
- Added: stages of iron lack and time course of the response (`b-nan-time`), rare B12 causes (`b-nan-b12rare`, causes from IAP STG 2022), SAMPADA 42% at 12 to 59 months (All India Radio News, November 2026; the ICMR report itself was not opened).
- UNCHECKED (standard teaching): times of yolk sac, liver and marrow blood formation; HbF share at birth; Hb below 9 at term needs a cause; days of the early response to iron; transcobalamin deficiency with a normal B12 level; lead sources in India; packed cells over 3 hours in place of IAP's 4.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-ida-film | in library | Peripheral smear with pencil cells in microcytic hypochromic anaemia (Figure 1) | Smear: Cureus 2024;16(10):e71595, CC BY 4.0, via PMC | 8bbea0e2b01af312d0ef2f7661b2b33972fe31ecea8a5630b97b22dd1cb7b062 | after `b-nan-lab`: Small, pale, uneven cells and a pencil cell |
| paed-b12-film | https://pmc-oa-opendata.s3.amazonaws.com/PMC13508813.1/fnut-13-1898533-g002.webp | Blood film in vitamin B12 deficiency: hypersegmented neutrophil, macrocytes (Figure 2) | Blood film: Front Nutr 2026;13:1898533, CC BY 4.0, via PMC | acc6a3e14d46e1e5a9c31f5e7a1ce8c0a3c19906489ff1d6dee3cda97959f49d | after `b-nan-b12see`: The film that points to B12 or folate |
