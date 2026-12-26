# Media plan: The newborn's belly: necrotising enterocolitis and surgical emergencies

- `h-nnec-nec`: none in this set. A film of gas in the bowel wall would help later.
- `h-nnec-green`: none in this set. A double bubble film would help later.
- `h-nnec-chest`: none. Signs and targets are in text and tables.
- `h-nnec-send`: none. Short table and case.

## Coverage map

- Chapter 136, NEC: `b-nnec-what` to `b-nnec-after`
- Chapter 135, meconium ileus, peritonitis, obstruction, gastroschisis: `b-nnec-volv` to `b-nnec-haec`, `b-nnec-wall`, `b-nnec-wallcare`
- Chapter 131, diaphragmatic hernia: `b-nnec-cdh`, `b-nnec-cdhtb`, `q-nnec-cdhq`
- Chapter 134, digestive system disorders of the newborn: `b-nnec-oa`, `b-nnec-anus`, `b-nnec-minor`
- Left out: operation steps; pyloric stenosis and later malrotation (`surgabdo-pyloric-intussusception-appendix`); jaundice (`njaun-jaundice-exchange`); eventration and foramen of Morgagni hernia: low yield

## Verify

Confirmed while building:
- IAP STG 2022 preterm feeding: X-ray and ultrasound signs, blood markers, spontaneous perforation features, probiotic advice.
- Free air is the only absolute indication: PMC13027178. NEST (69 against 85% in NEC; no difference overall): PMC8439547. Spontaneous perforation, first 1 to 2 weeks: PMC13511486.
- Ampicillin, gentamicin and metronidazole for 10 to 14 days: PMC12376101; 7 to 10 days: PMC13686395. No trial fixes the length, so the note says 7 to 14.
- Atresia with lower fistula 85%, Down syndrome in 25 to 40% of duodenal atresia, suction biopsy: PMC9040549. Malrotation, 75% in week 1: PMC13386252.
- Diaphragmatic hernia: 80 to 95%, pressure 25 or less, carbon dioxide 50 to 70: PMC13875799. Repair criteria: PMC13695672 (it says saturation 85 to 95% on under 50% oxygen).
- WHO 2022 probiotics, donor milk: PMC10518507. Transfer reasons: ICMR transport STW.

Reviewer (26 Dec 2026):
- Confirmed: antibiotics 7 to 14 days is the range in published practice (PMC12376101, PMC13686395, PMC13411546), and no trial fixes it; bowel atresia in 10 to 15% of gastroschisis (PMC13608570); steroid with indomethacin and spontaneous perforation (PMC13114939).
- Corrected: stricture 3 to 8 weeks to 2 to 7 weeks (PMC13592972). Stage III plan "surgery" to surgery for free air or a baby who gets worse, with antibiotics about 14 days. Umbilical hernia "worry if" column.
- Added: ileal atresia in the contrast enema step; vestibular fistula, the commonest anorectal defect in girls (standard teaching, UNCHECKED).
- UNCHECKED: tube stops at about 10 cm; films every 6 to 8 hours; umbilical hernia closes by 4 to 5 years; saline 10 mL/kg for gastroschisis follows the ICMR shock dose.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-nec-pneumatosis-portal-gas | https://pmc-oa-opendata.s3.amazonaws.com/PMC13297617.1/children-13-00787-g001.jpg | Portal venous gas and pneumatosis in NEC, abdominal films (Figure 1) | X-ray: Children (Basel) 2026;13(6):787, CC BY 4.0, via PMC | b902279a810f28bbccea11ecaa5cf0b410fa939b9c6c912755296ce8ca714b14 | after `b-nnec-xray`: The two film signs of definite NEC |
| paed-double-bubble | in library | Abdominal radiograph showing the double bubble sign of duodenal atresia (Figure 5) | X-ray: Cureus 2024;16(9):e68759, CC BY 4.0, via PMC | bf32ee6eff2ce08a6e82becd37246b550047ef9e3451bee747eb94a26dc13a9e | after `b-nnec-block`: Double bubble at a glance |
| paed-oesophageal-atresia-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13167264.1/cureus-0018-00000106915-i01.jpg | Oesophageal atresia: tube held up in the neck, no stomach gas (Figure 1) | X-ray: Cureus 2026;18(4):e106915, CC BY 4.0, via PMC | fe8c7f3cfe42e4265076790469e2057d8ff667994280a61af62dfeb62ce022bb | after `b-nnec-oa`: Two things to read on one film: where the tube stops, and whether there is gas below |
| paed-cdh-xray | in library | Plain radiograph of a newborn with left congenital diaphragmatic hernia (Figure 13) | X-ray: BJS Open 2024;8(3):zrae028, CC BY 4.0, via PMC | abbf95b728a8c5f5d8b2b2e3fa4dd831c5ecc60ab931b4538b4c1b9ac19f2033 | after `b-nnec-cdh`: Recognise bowel in the chest |
