# Media plan: Child abuse and neglect: recognise, protect, record and report

- `h-abn-see`: none. No picture of an identifiable child, and none of an injured one. Signs are a table.
- `h-abn-do`: none. An algorithm and lists carry it.
- `h-abn-sex`: none, by instruction. Law, care and time limits are tables.
- `h-abn-wide`: none. The Haddon matrix is a table.

## Coverage map

- Abused and neglected children (17): `b-abn-what` to `b-abn-csa`; medical child abuse `b-abn-mca`
- Injury control (14): `b-abn-haddon`, `b-abn-passive`. Counts by cause and each injury left out: injury and poisoning notes in PLAN.md
- Impact of violence exposure (15): `b-abn-witness`
- Trafficking for sex and labour (16): `b-abn-traffic`, `b-q-abn-traf`
- Violent behaviour (156): `b-abn-teen`
- Adolescent sexual assault (162): `b-abn-care`, `b-abn-sti`, `b-abn-follow`
- Law and medico-legal duty in India: `b-abn-law`, `b-abn-refuse`, `b-abn-write`, `b-abn-india`

## Verify

Confirmed while building (26 Dec 2026):
- POCSO sections 19, 21 and 27: section text read on apnilaw.com. The India Code file would not download, so this is a copy, not the official print.
- MoHFW 2014 guideline (official text, WHO document platform), relevant passages read: consent from 12 years, guardian under 12; swabs to 96 hours, sperm to 72, clothes later; no two-finger test; no woman doctor available, male doctor with a female attendant; informed refusal; levonorgestrel 2 x 750 micrograms within 72 hours and up to 5 days, repeat if vomiting within 3 hours; hepatitis B immunoglobulin 0.06 mL/kg; HIV prophylaxis within 72 hours; visits at 2 days, 3 and 6 weeks; free care; azithromycin 1 g.
- TEN-4-FACESp: sites and "4.99 months and younger" (PMC8047759); 96% and 87% (PMC13354394).
- Skeletal survey under 2 years, repeat at 11 to 14 days, CT head under 1 year and case by case at 1 to 2 years (PMC11914366). Hidden fractures in up to a quarter (PMC11049109).
- Normal examination: abnormal findings in 3 to 10% of children in large series (PMC13254020).
- 53% sexual abuse in the 2007 Ministry survey (PMC13401671).
- Ceftriaxone 500 mg IM once, doxycycline and metronidazole for 7 days in adolescents (CDC 2021, PMC8344968).
- Agrees with `surgery/paedtrauma-injured-child` (sections 19, 21, 75, 1098, TEN-4-FACESp, imaging) and `gynaecology/paedgyn-puberty-disorders` (consent, BNSS 184 and 397, NACO test times, ceftriaxone 25 to 50 mg/kg, maximum 250 mg).

Reviewer (26 Dec 2026):
- Confirmed: POCSO sections 19, 21 and 27 (India Code file AA2012-32). BNSS 184, examination without delay and report within 7 days: read in the Bill as introduced (No. 122 of 2023), not the Act as printed. BNSS 397, free treatment and police informed at once (section page, Indian Kanoon). POCSO Rules 2020 rule 6, no requisition first (copy on mphc.gov.in). TEN-4-FACESp 95.6% and 87.1% (PMC8047759). Two in three physical abuse and 53.22% sexual abuse, 2007 survey (Better Care Network page). Child labour Act section 3 (text on FAOLEX).
- Added: rule 6(5), report on the child's condition to the police within 24 hours. Genital look-alikes row (standard teaching). Blood and urine early if drugged.
- Corrected: HIV prophylaxis "tenofovir regimen from 30 kg, below that ask the ART centre" to the three NACO 2021 regimens by age and weight (Table 2.10.7). The scald case, "2-year-old" to "20-month-old", since the survey rule is under 2 years. Injury tests now also follow when sexual abuse is suspected. Child artist exception added.
- UNCHECKED: "over 12,000 children" (the page opened gives about 18,000 with adults). The India Code print of BNSS 184 and 397. Mimics, burn patterns, genital look-alikes and violence-exposure teaching: standard teaching.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-bruise-body-map | https://pmc-oa-opendata.s3.amazonaws.com/PMC4413862.1/archdischild-2014-307120f02.jpg | Where young children bruise in daily life, by stage of movement (Figure 2) | Diagram: Arch Dis Child 2015;100(5):426-31, CC BY 4.0, via PMC | df6ed981e0bfaed04d09cdf88689d97b134f445a55e2fdf6ab7585b5b9a8c9bb | after `b-abn-signs`: Which sites are ordinary and which are not |
| paed-inflicted-fractures | https://pmc-oa-opendata.s3.amazonaws.com/PMC11914366.1/330_2024_11052_Fig4_HTML.jpg | X-rays of inflicted fractures: ribs, wrist corners and femur, in three infants (Figure 4) | Radiographs: Eur Radiol 2024;35(4):1868-80, CC BY 4.0, via PMC | 660ec8625f09a8121b90cde917b2ffb7ad1b1b806651ecd2eaf6614040604371 | after `b-abn-tests`: The fractures that carry weight |
| paed-abusive-head-trauma | https://pmc-oa-opendata.s3.amazonaws.com/PMC11914366.1/330_2024_11052_Fig2_HTML.jpg | CT and MRI of abusive head trauma in an 8-month-old (Figure 2) | CT and MRI: Eur Radiol 2024;35(4):1868-80, CC BY 4.0, via PMC | bba3d0db7910a1d52d1be4c85fd325fa7ca2f7c2aa2f3871383180fef68b5b56 | after `b-abn-aht`: CT first, then MRI of brain and spine |
| paed-retinal-haemorrhage-aht | https://pmc-oa-opendata.s3.amazonaws.com/PMC13172391.1/cureus-0018-00000108702-i01.jpg | Widespread retinal haemorrhages in abusive head trauma, age 9 months (Figure 1) | Photo: Cureus 2026;18(5):e108702, CC BY 4.0, via PMC | c4e383566a4f592cd656592a1f56e95f613cdb3e01554907b39ecfa95c84f9a0 | after `b-abn-mimic`: What the eye doctor is asked to find, and the look-alikes to exclude |
