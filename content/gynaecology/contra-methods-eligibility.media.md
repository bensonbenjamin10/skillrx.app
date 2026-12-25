# Media plan: contraceptive methods (Williams Gynecology, chapter 5)

- `h-con-choose`: active lesson `b-con-lesson` (sorting histories by eligibility); no picture, the rest is tables.
- `h-con-hormones`: none. Doses and missed-pill rules are tables.
- `h-con-iud`: `b-con-xray`, pelvic X-ray of a migrated IUD, beside the missing-threads algorithm `b-con-threads`.
- `h-con-ec`: none. A comparison table.
- `h-con-perm`: none. A photograph of an operation adds little to the steps.

## Coverage map

Written from knowledge of the subject, not from the book's text.

| Teaching point | Where |
| --- | --- |
| Failure rates, tiers, counselling | `b-con-tiers`, `b-con-failure`, `b-con-larc` |
| WHO eligibility, common conditions, postpartum | `b-con-mec`, `b-con-conditions`, `b-con-postpartum`, `b-con-lesson` |
| Quick start | `b-con-start` |
| Combined and progestogen-only pills, missed pills, drug clashes | `b-con-how`, `b-con-missed`, `b-con-missed-who`, `b-con-enzyme` |
| DMPA, implant, Antara, Chhaya | `b-con-dmpa`, `b-con-implant`, `b-con-india` |
| IUD types, timing, insertion, complications | `b-con-iudtypes` to `b-con-threads` |
| Emergency contraception | `h-con-ec` |
| Tubal surgery, vasectomy, failure, regret, Indian rules | `h-con-perm` |
| Diaphragm, sponge, spermicide, fertility awareness in detail | left out: low use, high failure; condom and withdrawal rates are in `b-con-failure` |
| Hysteroscopic sterilisation | left out: device withdrawn |
| Adolescent consent and POCSO reporting | left out: a legal question for a reviewer with current text |

## Verify

Read by the builder on 25 Dec 2026:
- WHO MEC 6th edition (2025), full PDF from iris.who.int: failure table 1.1; summary of changes (DMPA under 6 weeks breastfeeding is now 2); smoking, hypertension, migraine, clots, lupus, breast cancer, cirrhosis, rifampicin, fibroids, PID, trophoblastic disease, tuberculosis, postpartum rows.
- FOGSI Sampoorna contraception module (fogsisampoorna.org PDF): missed-pill table (US SPR 2024), POP limits, late DMPA limits (4, 2 and 1 weeks), 104 mg SC, implant site, Chhaya and Antara schedules, IUD durations and complication rates, emergency contraception windows and rates, LNG IUD trial 1 of 317 against 0 of 321, MoHFW eligibility, CREST figures, regret 20.3% and 5.9%, NFHS-5 method mix, implant roll-out from 2023.
- Implant: US label extended to 5 years, January 2026 (search results from FDA, Contemporary OB/GYN).
- BMI and weight limits for oral emergency contraception: PMC13268839, PMC11630492.

Not opened, from memory:
1. About a third of CREST failures ectopic (the module gives 7.3 per 1,000 ectopic of 18.5 per 1,000, about 40%).
2. LNG 13.5 mg for 3 years and 19.5 mg for 5; LNG 52 mg for 5 years in heavy bleeding.
3. Combined pill and clots, 2 to 3 times background; lamotrigine roughly halved.
4. Vomiting within 3 hours (FSRH) for the pill and for emergency pills; WHO uses 2 hours for the pill.
5. Centchroman avoided with polycystic ovaries (Indian teaching; agrees with the abnormal bleeding note).
6. That the husband's consent is not required in the MoHFW standard.
7. WHO MEC: LNG IUD 2 with migraine with aura.

### Review, 25 Dec 2026 (second agent)

- Confirmed: WHO MEC 6th edition summary tables (failure rates, all condition rows, LNG IUD 2 with aura); US implant label up to 5 years (openFDA, effective May 2026); implant site PMC13584329; lamotrigine falls by 50% or more PMC12853207; LNG 13.5 mg 3 years and 19.5 mg 5 years PMC13763720; a third of CREST failures ectopic PMC7040276.
- Husband's consent not required: confirmed second-hand (Indian Journal of Medical Ethics, 2007, citing the MoHFW standards). The MoHFW PDF would not open.
- Corrected: aura row now says 3 if it begins on a progestogen method; clot risk 2 to 3 times applies to levonorgestrel pills (PMC13061722).
- Added: stroke and heart disease, diabetes with complications, HIV rows (WHO MEC 6th edition); patch and ring.
- UNCHECKED: the 3-hour vomiting rule (FSRH); centchroman avoided with polycystic ovaries; LNG 52 mg for 5 years in heavy bleeding.
- Picture: sha256, licence and margins checked.

Fact check 25 Dec 2026: confirmed the 3-hour vomiting rule for the pill (FSRH 2023, NHS); centchroman not for polycystic ovarian disease (MoHFW Reference Manual for Oral Contraceptive Pills, nhm.gov.in). Could not confirm the 3 hours for emergency pills (source not opened; standard, left).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| contra-iud-migrated-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC12904335.1/cureus-0018-00000101538-i01.jpg | Pelvic X-ray showing a migrated intrauterine device (Figure 1) | X-ray: Cureus 2026;18(1):e101538, CC BY 4.0, via PMC | 9f59e2f83ab4045ae77bfdf6ad8b835413220d2107df7d1e54e90c4ad8a34d04 |
