# Media plan: Growth charts and the short child: who is normal, who needs tests, who needs growth hormone

- `h-gro-measure`: none. Charts, technique and normal speeds are tables and lists. A redrawn IAP chart could be added later, once its licence is clear.
- `h-gro-sort`: none. The three patterns compare best in a table.
- `h-gro-tests`: none. The order of tests is an algorithm.
- `h-gro-pit`: none. Age patterns and doses are tables.

## Coverage map

- Assessment of growth (chapter 27): `b-gro-why` to `b-gro-parent`, `b-gro-def` to `b-gro-girl`, `b-gro-steps`, `b-gro-first`
- Hypopituitarism (chapter 595): `b-gro-gh` to `b-gro-notest`, `b-gro-hypo`, `b-gro-case`, `b-gro-steroid`
- Growth hormone doses and follow-up: `b-gro-treat`, `b-gro-monitor`
- Weight and head size: `b-gro-weighthead`. Born small, idiopathic, Laron: `b-gro-labels`
- India charts, rare disease policy, dwarfism: `b-gro-india`
- Left out: obesity work-up, thyroid, rickets, puberty disorders, tall stature and diabetes insipidus (their own notes in PLAN.md or one line here)

## Verify

Confirmed while building:
- IAP 2015 charts for 5 to 18 years, WHO under 5, BMI lines 23 and 27: Indian Pediatr 2015;52:47 (indianpediatrics.net/jan2015/47.pdf), read.
- Monitoring ages, referral criteria (two major centile lines, under 5 cm a year at 3 to 9 years), target height range: Indian Pediatr 2007;44:187, read. Its text gives 8 cm either side; its figure legend gives 7.5 cm (boy) and 6 cm (girl) for the 10th to 90th centile.
- Who to investigate, two tests, priming ages, clonidine 5 mcg/kg (max 250 mcg), glucagon 0.03 mg/kg (max 1 mg), insulin test cautions, cut-offs 7 to 10, when no test is needed, prevalence, speed under 4 cm a year: Indian Pediatr 2017;54:955, read. Cut-off 8 in an Indian centre: PMC12831647.
- Growth hormone 0.16 to 0.24 mg/kg/week: Pediatric Endocrine Society 2016 (pocket guide text on guidelinecentral.com; the unit is cut short there). Matches the EU label 25 to 35 mcg/kg/day (PMC5488395). Turner 45 to 50, up to 68 mcg/kg/day, from 2 years, IGF-1 yearly: PMC11759048.
- Segment ratios: PMC12890686, PMC13021058. Length 0.7 cm more than height: PMC12699095. Steroid before thyroxine: PMC12785503.
- Growth hormone for proven deficiency, Prader-Willi, Turner, Noonan in the rare disease list: PIB annexure, August 2024, read.

Reviewer (26 Dec 2026):
- Confirmed: dwarfism 147 cm or less, RPwD Act 2016 schedule, text read. The notification of 18 November 2026 (S.O. 6289(E), full text on depwd.gov.in, section J) says "less than 147 cm" and 4% an inch, 40% at 4 feet. Added.
- Confirmed: growth hormone 0.16 to 0.24 mg/kg/week = 22 to 35 mcg/kg/day, priming ages, two tests, no routine use in idiopathic short stature, brain pressure, slipped hip, glucose: Pediatric Endocrine Society 2016 (Horm Res Paediatr 2016;86:361), full text read. Prader-Willi and sleep apnoea: PMC4674592, PMC3789886.
- Corrected: stop point about 2 cm a year to 2 to 2.5 cm a year, then retest after at least 1 month off (same guideline).
- Corrected: "no fixed maximum dose" removed. Now: lower the dose if IGF-1 is above normal for age or puberty (same guideline).
- Added: priming dose, recheck of thyroid and cortisol after starting, one low newborn level is not proof (same guideline). Penis under 2.5 cm in a term boy: PMC8255866. An Indian series has a neonatal range of 1.7 to 2.7 cm (PMC6844165), so 1.6 cm in the case is low on both.
- Added: weight medians (WHO tables, both sexes) and head medians (WHO table, girls), read. Laron syndrome and mecasermin: PMC12819849.
- UNCHECKED (standard teaching): height gain by age, peak speeds in puberty (a South Indian series has lower means, 7.2 and 5.8 cm, PMC10799202), boys' heads about 1 cm larger, 1 in 10 small babies staying short.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-who-iap-growth-chart | https://pmc-oa-opendata.s3.amazonaws.com/PMC11162538.1/cureus-0016-00000060018-i03.jpg | Height and weight of a boy of 4 years on a WHO and IAP chart (Figure 3) | Chart: Cureus 2024;16(5):e60018, CC BY 4.0, via PMC | 51cf0bfac3225e2a9ba8e2232da7e1fda97a6c0ba8a470f0889360c56abc64ea | after `b-gro-charts`: How to plot and read the chart used in India |
| paed-turner-fourth-metacarpal | https://pmc-oa-opendata.s3.amazonaws.com/PMC13265703.1/gr3.jpg | Short fourth metacarpal in Turner syndrome, left hand film (Figure 3) | X-ray: J Pediatr Clin Pract 2026;21:200215, CC BY 4.0, via PMC | 596daa4eb7785d1ab0d4dac5899a4e99a851c4e593a9578db6fde11b174afd4d | after `b-gro-girl`: A small sign that should lead to a karyotype |
| paed-bone-age-methods | https://pmc-oa-opendata.s3.amazonaws.com/PMC13107765.1/12880_2026_2350_Fig1_HTML.jpg | Bone age from a left hand film, read by two methods (Figure 1) | X-ray: BMC Med Imaging 2026;26:210, CC BY 4.0, via PMC | 40c14078946a132b1e8854c183947968c6e37d9e97ddddc3023a419faa0e65e9 | after `b-gro-first`: What a bone age film is and how it is read |
| paed-pituitary-stalk-interruption-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC11728660.1/gr1.jpg | Ectopic posterior pituitary with no visible stalk, MRI (Figure 1) | MRI: Radiol Case Rep 2025;20(3):1422-4, CC BY 4.0, via PMC | 4c3cf086a64e239e0e96f954415b84c4c97b90685ed001e353b5eb0f0df40f9d | after `b-gro-hypo`: The MRI finding behind many cases of hypopituitarism in childhood |
