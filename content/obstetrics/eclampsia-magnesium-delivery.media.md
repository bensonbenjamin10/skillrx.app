# Media plan: Eclampsia, magnesium sulphate and postpartum hypertension (Williams Obstetrics 26e, chapter 41, note 2 of 2)

- `h-em-fit`: `b-em-pres-image`, MRI of PRES in late postpartum eclampsia.
- `h-em-mag`: none. Regimens, levels and the check before each dose are tables and an algorithm.
- `h-em-periphery`: no picture. The chapter's one active lesson, `b-em-lesson`, sits here.
- `h-em-post`: none. Drug table.
- `h-em-long`: none. Counselling.

## Coverage map

- Eclampsia: course, immediate care, imaging, PRES -> `h-em-fit`
- Magnesium: indications, regimens, toxicity, renal dosing, refractory fits -> `h-em-mag`
- Delivery, anaesthesia, periphery, referral -> `h-em-periphery`
- Postpartum hypertension and late pre-eclampsia -> `h-em-post`
- Recurrence, cardiovascular risk, contraception -> `h-em-long` (recurrence of pre-eclampsia by gestation is in the chapter 40 note)
- Left out: offspring outcomes and neurocognitive follow-up; small effect on care.

## Verify

- Checked online 25 Dec 2026 (fetched summaries): FOGSI 2026 regimens, checks, toxicity levels, halved dose for low urine, referral checklist, postpartum drugs; NICE magnesium dose and postnatal drugs; ISSHP duration and NSAIDs; NHM SBA poster (5 g deep IM in each buttock, then refer to FRU); a 2026 UT Southwestern teaching handout (4 to 6 g load, 1 to 2 g/h, 2 g for recurrence, BP peak days 3 to 6).
- The low-dose paragraph rests on small Indian trials (one, 70 women a group, comparable control of fits); no doses are given on purpose.

### Review (reviewer agent, 25 Dec 2026)

The shared page-fetch budget was spent for the whole review, and WebSearch returned titles only. No guideline was opened by the reviewer. "Confirmed" below means the builder's fetch on 25 Dec 2026, or the sourced review of `pregmed-medical-disorders` (17 Dec 2026).

- Confirmed: Pritchard load and maintenance, respiratory rate above 16, urine 100 mL in 4 hours, calcium gluconate 1 g (10 mL of 10%) over 10 minutes (pregmed review and FOGSI 2026); Zuspan 4 g then 1 g/h (NICE, FOGSI); 4 to 6 g and 1 to 2 g/h, 2 g for recurrence (UT Southwestern handout); toxicity levels in mEq/L and halved dose for low urine (FOGSI 2026); ANM dose (NHM poster).
- Corrected: mg/dL column recalculated (mEq/L x 1.215); one respiratory threshold throughout; the algorithm no longer sends a well woman with a slightly low rate straight to calcium; calcium rate the same in the card and algorithm (none stated for arrest); restart after lost jerks is "a lower dose" in both places; Pritchard IV load over 5 minutes (was 3 to 5), to stay under 1 g a minute.
- Kept as FOGSI's referral checklist (builder's fetch): nifedipine 20 mg slow release or labetalol 200 mg by mouth.
- Picture: sha256 matches, CC BY 4.0 in the article record, findings match the original legend.

### Source pass, 25 Dec 2026 (third agent)

Open-access full texts on Europe PMC, NICE pages and the MoHFW 2010 guide on their own sites. Reviews quoting a guideline are secondary sources. This section replaces the UNCHECKED and REMOVED lines above it.

- Restored, changed: creatinine above 1.1 mg/dL, at most 1 g an hour (PMC10941709), levels every 4 to 6 hours; above 1.5, a 4 g load and no infusion (PMC13344299, one US hospital's protocol). The old 2.5 cut-off was not found; 1.5 is the more cautious figure.
- Restored: recurrent fit 2 to 4 g over 5 to 15 minutes (NICE NG133 1.8.4); US load 4 to 6 g over 20 to 30 minutes (PMC11856135, PMC10608338). The "above 70 kg" rule was not found and stays out.
- Restored: after birth, nifedipine ER 30 mg daily and labetalol 200 mg twice daily to start (PMC13344415), ceilings 120 and 2,400 mg (PMC10941709); amlodipine ceiling 10 mg (PMC11881908, PMC10898726); enalapril 5, 10, then 20 mg (PMC11667308, trial schedule); furosemide 20 mg for 5 days (PMC13139380). Lesson: nifedipine 10 mg, repeat at 20 minutes.
- Corrected: furosemide row now says trials disagree and that NICE avoids diuretics in breastfeeding where possible (NG133 1.9.8); the table caption no longer calls every drug compatible.
- Confirmed: Collaborative Eclampsia Trial 52% and 67% (PMC4455821); Magpie 0.8% v 1.9% (PMC11655109); Wu 2017 risks 4.19, 2.5, 1.81 (PMC12477522); 72 hours and 7 to 10 days (PMC9493139, PMC12888967); ANM dose of 5 g in each buttock (MoHFW 2010); enalapril first and methyldopa stopped within 2 days (NICE NG133).
- UNCHECKED: a full load in renal failure is principle plus the 4 g protocol above, and toxicity after a full Pritchard regimen with kidney injury is reported (PMC12905730); amlodipine 5 mg start as postnatal guideline advice; eclampsia recurrence 1 to 2%; WHO 2011 wording; contraception wording; what a PHC doctor may give.

- Fact check 25 Dec 2026: confirmed 4 g IV load whatever the creatinine or urine output (Royal Hospital for Women, Sydney, seslhd.health.nsw.gov.au); SOMANZ says halve the dose in renal impairment without saying which part; amlodipine 5 mg start after birth (ACC review 2026, acc.org); PHC doctor gives 4 g IV plus 10 g IM, then refers (MoHFW trainees' handbook for medical officers, nhm.gov.in). Corrected: kidney failure now means the 4 g IV load alone, with no routine IM doses (question q-em-renal, option B, now says 4 g IV to match, second reviewer); the reported toxicity followed 34 g in 24 hours, not the load alone (PMC12905730).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| eclampsia-pres-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13770247.1/cureus-0018-00000118000-i01.webp | PRES in late postpartum eclampsia, MRI (Figure 1) | MRI: Cureus 2026;18(10):e118000, CC BY 4.0, via PMC | 191f22e69768c69a629ad3cda20e6ede816f31f0606ee5de13d73c89ed81f287 |
