# Media plan: The heavy child: find the cause, screen for harm, treat the family

- `h-obm-dx`: none. Cut-offs and causes are tables; no pictures in this set, and none of an identifiable child.
- `h-obm-harm`: none. Screening lines and complications are tables.
- `h-obm-treat`: none. Lifestyle plan and medicines are tables, steps are an algorithm.
- `h-obm-prev`: none. A short rule and advice.

## Coverage map

- Chapter 65, definition, charts, waist, causes, genetic and hormonal obesity: `b-obm-def` to `b-obm-tsh`
- Complications, screening, metabolic syndrome: `b-obm-who` to `b-obm-case`
- Lifestyle, medicines, surgery, complications: `b-obm-goal` to `b-obm-surg`
- Prevention, counselling, India: `b-obm-early` to `b-obm-india`
- Left out: full care of type 2 diabetes ("t1dm-dka" and later notes), blood pressure doses ("htn-child"), slipped epiphysis surgery ("ortho-hip-foot-spine").

## Verify

Confirmed while building:
- IAP 2023 guideline read in full (Indian Pediatr 2023;60:1013): lines 23 and 27, class 2 and 3, under-5 cut-offs, 70th waist centile, whom to screen, lipid table, IDF criteria, no routine hormone or insulin tests, sleep and screen times, medicine and surgery rules, 5% fall in 12 weeks, NFHS-5 3.4%, pooled 19.3%.
- IAP STG 2022 childhood obesity read: syndromes, glucose and ALT lines, tolerance test dose, not above 1.5 kg a month, surgery only after growth (changed in 2023).
- WHO October 2026: no medicine or surgery under 10 years; at 10 to 19 years only after a supervised lifestyle programme. Read from the PAHO/WHO news page of 8 Oct 2026; the guideline document itself was not opened.
- STEP TEENS -16.1% against +0.6%: PMC13806367. Liraglutide BMI -4.3%: PMC13271900. Semaglutide steps: PMC13398316. Orlistat and liraglutide doses: PMC13672431, PMC13726600.
- AAP 26 hours over 3 to 12 months: PMC12906244. Metformin 500 mg to 2,000 mg, insulin at HbA1c 8.5% or more: ISPAD 2024, PMC11854986.
- Slipped epiphysis, knee pain and frog-leg view: PMC13297840. MASLD in a third of Indian children: "masld-fatty-liver".
- Semaglutide stopped 2 months before pregnancy, MEN2 warning: same as "obesity-evaluation-management".

Reviewer (26 Dec 2026):
- WHO guideline for adolescents (ISBN 9789240123878), executive summary read on iris.who.int: medicine only within a supervised programme; surgery at above +4 SD, or above +3 SD with complications, after at least 6 months, with puberty and final height assessed. Surgery line corrected from "only under strict conditions". The rule for 0 to 9 years is read from the PAHO/WHO page only.
- Confirmed in IAP 2023 text: loss of 0.5 kg a month at 2 to 5 years (added) and 1 kg a week in older children; 5% in 12 weeks; medicine and surgery rules; sleep hours. IAP 2022: not over 1.5 kg a month.
- Added: basal insulin 0.25 to 0.5 units/kg a day, ISPAD 2024, PMC11854986.
- Added: `b-obm-gene`. Setmelanotide from 2 years for POMC, PCSK1, LEPR and Bardet-Biedl: PMC13777360, PMC13736181. Metreleptin and Prader-Willi care: UNCHECKED, standard teaching.
- Corrected: statin line from "LDL 130 or more: ask about a statin" to 190, 160 with other risks, 130 in diabetes. UNCHECKED, standard teaching.
- UNCHECKED: Indian licence of semaglutide 2.4 mg from 12 years above 60 kg (trade press, May 2026, only).
- UNCHECKED, standard teaching: Prader-Willi methylation yield, hip turning out on flexion, ACE inhibitor step, 5 to 10% loss improves glucose and liver.
- The IAP 2023 text prints the IDF signs for HDL and diastolic pressure the wrong way round; corrected here from PMC12942617.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-scfe-klein-line | https://pmc-oa-opendata.s3.amazonaws.com/PMC11437747.1/gr1.jpg | Pelvic X-ray: early slip of the right upper femoral epiphysis with Klein lines (Figure 1) | Radiograph: Int J Surg Case Rep 2024;123:110264, CC BY 4.0, via PMC | 11e8db92e66cf8d180269efaa3118920743b0165b8d63287328486b6b4d762af | after `b-obm-knee`: Klein line on the film you must not misread |
| paed-blount-tibia | https://pmc-oa-opendata.s3.amazonaws.com/PMC9482215.1/PAMJ-42-161-g002.jpg | Standing X-ray of the legs: Blount disease in a boy of 4 (Figure 2) | Radiograph: Pan Afr Med J 2022;42:161, CC BY 4.0, via PMC | 1ebbd8613d65ad6f6e3fd7b52e890caf9497142c1d58c28da39bc0b704ec1f45 | after `b-obm-comp`: Tell Blount disease from bow legs and rickets |
