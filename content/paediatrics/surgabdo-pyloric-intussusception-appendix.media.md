# Media plan: The surgical belly: pyloric stenosis, intussusception, appendicitis and swallowed objects

- `h-sab-vomit`: none. Causes, fluids and limits are tables; no picture in this set.
- `h-sab-older`: none. The enema decision is an algorithm; no picture in this set.
- `h-sab-ingest`: none. A button battery film is already in the surgery note on children; no picture in this set.
- `h-sab-groin`: none. Signs and timing are a table; no picture in this set.

## Coverage map

- 379 Intussusception, closed loops: `b-sab-intus`, `b-sab-lead`, `b-sab-intalgo`. Adhesions, closed loop, ileus: `b-sab-adhes`; detail in the surgery note on bowel obstruction
- 375 Pyloric stenosis: `b-sab-ihps`, `b-sab-fluid`. Gastric duplication: `b-sab-meckel`. Gastric web and volvulus: left out, rare
- 376 Atresia, malrotation: `b-sab-babies`, `b-sab-malrot`, `b-sab-case` (newborn detail in the note `nnec-gut-surgical`)
- 377 Duplications, Meckel's diverticulum, navel remnants: `b-sab-meckel`
- 391 Appendicitis: `b-sab-appx`, `b-sab-pas`, `b-sab-appxrx`, `b-sab-abxonly`
- 392 Anus and rectum, 394 Inguinal hernia: `b-sab-hernia`, `b-sab-incarc`. Anorectal malformation: one line in `b-sab-oesoph`
- 380 Foreign bodies, bezoars: `b-sab-coin`, `b-sab-fb`, `b-sab-bezoar`
- 373 Ingestions: `b-sab-caustic`, `b-sab-causdont`
- 365 Oesophageal anomalies: `b-sab-oesoph`

## Verify

Confirmed while building:
- Chloride 100, bicarbonate 30: PMC13130513. Button battery (2 h; honey 10 mL every 10 min, over 12 months, under 12 h, at most 6 doses), battery in the stomach, magnets, gastric coin film at a month: ESPGHAN 2026, PMC13539702. Sharp objects 2 h and 24 h: PMC12235546. Ceftriaxone 50 mg/kg max 2 g with metronidazole 30 mg/kg max 1.5 g once daily: PMC7591119. High-dose steroid for 3 days in deep circumferential burns: PMC12790899. Enema success about 80%, recurrence 8%: PMC13427986.
- Agrees with content/surgery (paedgen, paedsurg-neonatal-obstruction, intobst, appx, smallbowel): enema 120 mmHg, APPY 34% and 7%, muscle 3 mm and canal 15 mm, hernia, hydrocele and honey.

Reviewer (26 Dec 2026):
- Confirmed: Paediatric Appendicitis Score items and bands (PMC11399572, PMC13044242). Recurrence about 10%, often within 24 to 48 h (PMC13148864). Salt or silver nitrate for umbilical granuloma (PMC13885574). Battery, honey, coin, magnet and sharp-object times (PMC13539702, PMC12235546). Appendicitis antibiotics are the single dose before surgery in PMC7591119. Both question references are real: APSA systematic review, Kelley-Quon, J Pediatr Surg 2021 (PMC7920908); ACR criteria, vomiting in infants, J Am Coll Radiol 2020 (PMID 33153561), year added.
- Corrected: battery question, honey was given to a drooling child -> child now swallows sips and the time of swallowing is known. Hydrocele wait "at least 12 months" -> 12 to 18 months, sooner if large and tense (IAP STG 140). Morphine and paracetamol now carry a maximum.
- Added: `b-sab-adhes` (adhesions, closed loop, ileus); long or wide objects; Meckel figures; name of the pyloric operation.
- UNCHECKED, standard teaching: target about 3 cm; gap before a repeat enema; stricture watch from 3 weeks; morphine 5 mg as the largest first dose; Meckel "2 feet, 2%"; high-dose steroid for deep caustic burns (PMC12790899 as read by the builder, not found again).

Morphine dose lowered, 26 Dec 2026, on Benson's yes (over 1 year, same as the Anaesthesiology note):
- IV morphine over 1 year of age. Old: 0.05 to 0.1 mg/kg, at most 5 mg. New: 25 to 50 microgram/kg, at most 2 mg a dose, every 15 minutes if needed, at most 5 doses in an hour. Perth Children's Hospital monograph: 25 to 50 microgram/kg, 1 to 2 mg above 40 kg, at most 5 doses in 60 minutes. Royal Children's Hospital Melbourne: 2 mg at most, as recorded in the Anaesthesiology note. This replaces any older morphine line above.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-malrotation-contrast | https://pmc-oa-opendata.s3.amazonaws.com/PMC12962794.1/10-1055-a-2803-3478_28078398.jpg | Contrast study in a newborn with malrotation and a swirling duodenum (Figure 2) | X-ray: AJP Rep 2026;16(1):e50-3, CC BY 4.0, via PMC | d76034e4dc9d408bfd90fe9344a754849c7800f7aabf625e7cce45810737b1f7 | after `b-sab-malrot`: Where the duodenum should not be |
| paed-pyloric-stenosis-us | https://pmc-oa-opendata.s3.amazonaws.com/PMC12776224.1/cureus-0017-00000098606-i03.jpg | Longitudinal ultrasound of infantile hypertrophic pyloric stenosis (Figure 3) | Ultrasound: Cureus 2025;17(12):e98606, CC BY 4.0, via PMC | 4004280a53e5736a2568928b5af6c4498a3e6124ed38122efcd37866b37a7b7c | after `b-sab-ihps`: Where to measure the muscle and the canal |
| paed-intussusception-target | https://pmc-oa-opendata.s3.amazonaws.com/PMC6172666.1/bjgpopen-1-629-g002.jpg | Ultrasound target sign of intussusception in an infant (Figure 2) | Ultrasound: BJGP Open 2017;1(1):bjgpopen17X100629, CC BY 4.0, via PMC | df858d86c4b6d0fc4e1cae21d5197ba697783e833c72db3324a05b68924f64aa | after `b-sab-intus`: The target sign on ultrasound |
| paed-button-battery-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13618726.1/3086-3910-rrcp-52-04-e20260312-gf1.webp | Button battery in the oesophagus: double ring and step-off signs (Figure 1) | X-ray: Respir Res Clin Pract 2026;52(4):e20260312, CC BY 4.0, via PMC | b5bcd69f91fd6cb861bb4a8d1ab127d20fdadc83e5e4e53686506ac91f5fb099 | after `b-sab-coin`: Battery or coin: double ring and step |
