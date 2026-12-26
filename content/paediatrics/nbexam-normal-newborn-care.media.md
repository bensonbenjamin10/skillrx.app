# Media plan: The well newborn: head to toe examination, daily care and the cord

- `h-nbx-first`: none. No pictures in this set; the content is tables and steps.
- `h-nbx-exam`: none. No pictures in this set; the content is tables and steps.
- `h-nbx-sick`: none. No pictures in this set; the content is tables and steps.
- `h-nbx-cord`: none. No pictures in this set; the content is tables and steps.

## Coverage map

- The newborn infant (chapter 115): `b-nbx-care`, `b-nbx-normal`, `b-nbx-order` to `b-nbx-hip`, `b-nbx-screen`
- The newborn (chapter 22), mother and baby, feeding, going home: `b-nbx-care`, `b-nbx-day4`, `b-nbx-danger`, `b-nbx-india`
- Clinical manifestations of disease (chapter 121): `b-nbx-few`, `b-nbx-signs`, `b-nbx-find`, `b-nbx-pox`
- The umbilicus (chapter 144): `b-nbx-cordnl`, `b-nbx-umb`, `b-nbx-omph`
- Left out: resuscitation, cord clamping and Apgar (note `nrp-delivery-room`); jaundice, hypoglycaemia, hip dysplasia and abdominal wall defects in full (their own notes in PLAN.md)

## Verify

Confirmed while building:
- Warm chain, room 25 to 28 C, temperature bands, bath after discharge, skin to skin for 1 hour, no urine or stool by 24 hours as a reason to refer, follow-up 48 to 72 hours after discharge if sent home before 72 hours, heart rate above 160 for an hour: ICMR STW neonatology text on disk; IAP hypothermia STG 2022.
- Vitamin K 1 mg IM after the first hour (WHO): PMC8424792. The 0.5 mg dose under 1 kg follows DOSES.md; WHO gives 1 mg to all newborns.
- Pulse oximetry: 95% or more in both limbs, one retest: AAP 2025 paper (New Jersey health department copy) read.
- Weight loss to 7%, regain by day 10: PMC7683124. Cephalhaematoma and subgaleal planes: PMC11127920. Hip ultrasound at 6 weeks after breech: PMC13356773. Granuloma, common salt twice a day (mean 2.5 days): PMC12350238, PMC12094585. TSH 40 mIU/L or more, treat after the vein sample: PMC5813450. ASHA visit days: PMC13841775, PMC8542379. RBSK newborn check: PMC8832777. Dry cord in facilities: PMC12067492.

Reviewer (26 Dec 2026):
- Confirmed: vitamin K 1 mg, or 0.5 mg under 1,000 g, in the first hour's skin contact, outer thigh (MoHFW operational guidelines 2014, read). WHO gives 1 mg to all.
- Confirmed: oximetry limits. Fail at 89% or less; repeat once after 1 hour at 90 to 94% or a gap of 4 points or more; pass at 95% or more in both with a gap of 3 or less (AAP 2025, and the Texas health department card based on it).
- Confirmed: cord delay beyond 3 weeks, usual fall at 6 to 7 days (PMC12620783).
- Corrected: skull fracture under a cephalhaematoma, "rarely" to "in some" (PMC12210201). Isoniazid added to the mother's drugs, as in the note on bleeding.
- Added: harmless findings, signs of maturity, primitive reflexes (Moro and grasp ages match `devt-milestones-screening`).
- UNCHECKED (standard teaching): normal ranges for head, heart rate and breathing; ten or more pustules; cloxacillin with gentamicin for omphalitis; umbilical hernia closing by 4 to 5 years; hearing screen by 1 month; maturity signs; hydrocele gone by 1 year; Epstein pearls, natal tooth, breast swelling.
- Corrected later on 26 Dec 2026: ASHA visit days. Old: HBNC days 3, 7, 14, 21, 28 and 42 only. New: SSBSK days 3, 7, 14 and 42 (day 1 added after a home birth), nine visits if at risk, with the older list named beside it. Changed on 29 June 2026. Sources: SSBSK operational guidelines 2026, table 3.1 (nhm.gov.in); PIB release 2279075. The older days above (PMC13841775, PMC8542379) are the former schedule. Changed in `b-nbx-india` and its card.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-natal-tooth | https://pmc-oa-opendata.s3.amazonaws.com/PMC9391600.1/cureus-0014-00000027061-i01.jpg | Natal tooth on the lower gum of a newborn (Figure 1) | Photograph: Cureus 2022;14(7):e27061, CC BY 3.0, via PMC | bb3529a8f40d2674bd25b2355dcb3ef559ec72894f56fb090bad0663b6d3401c | after `b-nbx-harmless`: Recognise a natal tooth and check whether it is loose |
| paed-umbilical-granuloma-salt | https://pmc-oa-opendata.s3.amazonaws.com/PMC12350238.1/fped-13-1592198-g001.jpg | Umbilical granuloma before and after common salt treatment (Figure 1) | Photographs: Front Pediatr 2025;13:1592198, CC BY 4.0, via PMC | f0417f69d70848e4a49c8d8cb98da27b5c9dd0161f85af9e0bf066f2622dc357 | after `b-nbx-umb`: The harmless wet umbilicus and its response to salt |
| paed-omphalitis-newborn | https://pmc-oa-opendata.s3.amazonaws.com/PMC12906278.1/cureus-0018-00000101601-i01.jpg | Omphalitis with spreading redness of the belly in a newborn (Figure 1) | Photograph: Cureus 2026;18(1):e101601, CC BY 4.0, via PMC | dfa896121b2ed28c1474b0021fbfc959ab909fdac8a26c7c5ea2661ee7cb7c5c | after `b-nbx-omph`: Spreading redness means IV antibiotics, not ointment |
