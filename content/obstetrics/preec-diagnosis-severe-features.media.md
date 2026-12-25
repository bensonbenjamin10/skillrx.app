# Media plan: Pre-eclampsia: diagnosis, severe features and delivery (Williams Obstetrics 26e, chapter 41, note 1 of 2)

- `h-pd-define`: none. Definitions compare best in a table.
- `h-pd-severe`: `b-pd-liver-image`, CT of subcapsular liver haematoma in HELLP.
- `h-pd-urgent`: none. Drug doses are a table.
- `h-pd-timing`: none. An algorithm carries the decision.

## Coverage map

- Classification; ACOG and ISSHP criteria; gestational hypertension -> `h-pd-define`
- Severe features, assessment, HELLP and mimics, liver haematoma -> `h-pd-severe`
- Acute and maintenance antihypertensives, targets, fluids -> `h-pd-urgent`
- Timing and mode of birth, expectant care, steroids, third stage -> `h-pd-timing`
- Eclampsia, magnesium, puerperium, long-term outcome -> note "Eclampsia, magnesium sulphate and postpartum hypertension"
- Chronic hypertension in depth -> left out: chapter 53, a later wave; only its definition and timing are here.

The chapter's active lesson is in the second note.

## Verify

- Checked online 25 Dec 2026 (fetched summaries): ISSHP 2021 definition, targets, HELLP steroid advice and timing; FOGSI 2026 definitions, targets, timing and prevalence; NICE timing; ACOG timing and severe hypertension definition (AAFP summary).
- FOGSI 2026 is internally inconsistent on the IV labetalol interval (20 to 30 minutes in the text, 10 in an annexure).
- FOGSI: return of BP to normal by 6 weeks after birth, others 12.

### Review (reviewer agent, 25 Dec 2026)

The shared page-fetch budget was spent for the whole review, and WebSearch returned titles only. No guideline was opened by the reviewer. "Confirmed" below means the builder's fetch on 25 Dec 2026, or the sourced review of `pregmed-medical-disorders` (17 Dec 2026).

- Corrected: recheck interval after a severe BP simplified; oliguria is also off the ACOG list; pulmonary oedema treatment added to `b-pd-fluid-trap` (no dose).
- Kept from the builder's FOGSI fetch: labetalol every 20 to 30 minutes, nifedipine at 30 to 45. The FOGSI annexure says 10 for labetalol.
- Picture: sha256 matches, CC BY 4.0 in the article record, arrows match the original legend.

### Source pass, 25 Dec 2026 (third agent)

Open-access full texts on Europe PMC, NICE pages and the MoHFW 2010 guide on their own sites. Reviews quoting a guideline are secondary sources. This section replaces the UNCHECKED and REMOVED lines above it.

- Restored: labetalol IV 20, 40, 80 mg every 10 minutes, at most 300 mg (PMC10941709; total also PMC6458675, PMC9076812).
- Restored, changed: nifedipine 10 mg, then 10 to 20 mg every 20 to 30 minutes, change drug after the third dose (PMC9949730, Brazilian guideline 2020); 50 mg ceiling (PMC11588921). The old fixed 10-20-20 was not found in an open source. US tables give 180 mg as the ceiling for a whole day.
- Restored, changed: hydralazine 5 mg (or 10), then 5 to 10 mg every 20 to 40 minutes, at most 20 mg (PMC6458675, PMC9076812, PMC10941709).
- Restored: oral labetalol 100 to 200 mg twice daily, 2,400 mg; nifedipine ER 30 mg, 120 mg; methyldopa 250 mg two or three times daily, 3,000 mg (PMC9076812, PMC10941709). Slow-release nifedipine 10 mg twice daily (PMC11881908). FOGSI's own methyldopa ceiling left out.
- Confirmed: fluid 80 mL an hour (NICE NG133 1.8.12); platelets 50,000 caesarean, 20,000 vaginal, 70,000 neuraxial (PMC13117982, PMC13730001); up to half of gestational hypertension progressing (PMC11761212 gives 10 to 50%); about 30% of HELLP after birth (PMC13588326); chronic hypertension 38+0 to 39+6 without drugs, 37+0 to 39+6 with (PMC12013344).
- UNCHECKED: labetalol push over 2 minutes; half of white-coat hypertension progressing; whether Practice Bulletin 222 has been replaced.

- Fact check 25 Dec 2026: confirmed labetalol 20 mg IV over 2 minutes, then 40 and 80 mg at 10-minute intervals (PMC5936619, PMC5074706).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| hellp-subcapsular-liver-haematoma-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12674092.1/cureus-0017-00000096005-i01.jpg | Subcapsular liver haematoma in HELLP syndrome, CT (Figure 1) | CT: Cureus 2025;17(11):e96005, CC BY 4.0, via PMC | 1d52cc0b415114e9dc671c2e75fd22847cca550f04bfe8105a07aec7454b8119 |
