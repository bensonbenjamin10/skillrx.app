# Media plan: The small baby: feeding, kangaroo care and safe transfer

- `h-nlbw-who`: none. Definitions and risks are tables; no picture needed.
- `h-nlbw-warm`: none. A drawing of the KMC position would help later (no identifiable child).
- `h-nlbw-feed`: none. Feeding plans are tables and an algorithm.
- `h-nlbw-home`: none. Transfer and eye checks are tables.

## Coverage map

- Chapter 119, the high-risk infant: `b-nlbw-defs` to `b-nlbw-risk`, `b-nlbw-kmc` to `b-nlbw-resid`, `b-nlbw-rop`, `b-nlbw-disch`
- Chapter 114, morbidity and mortality: `b-nlbw-deaths`
- Chapter 116, high-risk pregnancies: `b-nlbw-mother`, `b-nlbw-antenatal`
- Chapter 120, transport: `b-nlbw-send`, `b-nlbw-stable`, `b-nlbw-road`
- Left out: respiratory distress syndrome (`nresp-rds-ttn-mas-pphn`), brain bleeds (`nbrain-hie-ivh-seizures`), NEC (`nnec-gut-surgical`), glucose (`nmet-idm-hypoglycaemia`), recipes for IV nutrition, ROP staging (`eye-rop-orbit-injury`)

## Verify

Confirmed while building:
- ICMR feeds and fluids STW read: start and step volumes, fluid table, route by weeks, stop drip at 120 mL/kg, supplements, 10 to 20 g/kg/day. The first 24 hours without feeds under 1,000 g is ICMR; IAP and WHO start on day 1, and the note says so.
- ICMR transport, thermal care and hypoglycaemia STWs read: transfer criteria, checks every 30 minutes, temperature bands, recheck glucose after 1 hour.
- IAP STG 2022 preterm feeding (flowchart looked at) and ROP: residue steps, screening criteria and dates, laser and anti-VEGF.
- WHO 2022: KMC 8 to 24 h from birth, caffeine, iron 2 to 4 mg/kg, zinc 1 to 3 mg/kg, vitamin D 400 to 800 IU: PMC10518507. Immediate KMC trial 12.0 against 15.7%: PMC12258096. Caffeine up to 10 mg/kg/day: PMC13602543.
- MoHFW KMC slides: position, going-home rules, weight loss 10 to 15%. FBNC guidelines 2025: newborn death rate 18 (SRS 2024), main causes. SSBSK guidelines 2026: 9 visits, days 1 to 42, early deaths 72%.
- Dexamethasone 6 mg, 4 doses, 24 to 34 weeks: same as the obstetrics note on preterm birth.

Reviewer (26 Dec 2026):
- Confirmed: ICMR feeds, fluids, transport and thermal tables re-read; immediate KMC trial weights 1.0 to 1.799 kg (PMC10091907); sums in the day 1 order question.
- Corrected: retinopathy treatment "within 2 to 3 days" to "within 48 hours" (RBSK ROP guidelines; the Canadian Paediatric Society says 48 to 72 hours), aggressive disease as soon as possible. The 6-hour wait before feeds (ICMR): it applies to weight under the 3rd centile OR absent cord flow under 35 weeks, and to any baby with long resuscitation, encephalopathy or 5-minute Apgar below 7; the note had joined them as one group.
- Added: multivitamin until 6 months, and iron with vitamin D for babies of 35 to 36 weeks (ICMR); eye checks a week or less apart for stage 3 or any stage in zone I (IAP).
- UNCHECKED: KMC sessions of at least 1 hour; no apnoea for 5 to 7 days before going home; table of the mother's illnesses; free care under JSSK.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-kmc-components | https://pmc-oa-opendata.s3.amazonaws.com/PMC13864624.1/fmed-13-2008774-g001.webp | Core parts of kangaroo mother care and its benefits (Figure 1) | Diagram: Front Med (Lausanne) 2026;13:2008774, CC BY 4.0, via PMC | ac7cc43d95267ae62f547f03f1a8d35fd8e332f98d0f253238c1f887807506ba | after `b-nlbw-kmc`: The three parts of KMC in one picture |
| paed-rop-smartphone-fundus | https://pmc-oa-opendata.s3.amazonaws.com/PMC10214799.1/PJMS-39-638-g001.jpg | Retinopathy of prematurity seen with a smartphone and 28D lens (Figure 1) | Photo: Pak J Med Sci 2023;39(3):638-43, CC BY 3.0, via PMC | 992b62262234f267d0de1dab033a24ac0f108c0148cbb40f47a6229d9e2778c3 | after `b-nlbw-rop`: The steps of retinopathy that screening looks for |
