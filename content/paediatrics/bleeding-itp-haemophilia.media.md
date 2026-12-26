# Media plan: The child who bruises or bleeds: ITP, haemophilia and von Willebrand disease

- `h-bih-start`: none. Tables and an algorithm.
- `h-bih-itp`: none. Treatment by bleeding is a table.
- `h-bih-hae`: none. Factor levels and prevention are tables.
- `h-bih-rest`: none. Tables and one case.

## Coverage map

- Haemostasis and the bleeding child (524): `b-bih-two` to `b-bih-steps`
- Platelet and vessel disorders (533): `b-bih-itpwhat` to `b-bih-second`; inherited platelet function defects in `b-bih-vwdp`
- Hereditary factor deficiencies (525): `b-bih-haewhat` to `b-bih-other`; factor XIII, XI and VII in `b-bih-screen`
- von Willebrand disease (526): `b-bih-vwd`, `b-bih-vwdp`
- Vitamin K deficiency after the newborn period (529), liver disease (530): `b-bih-acq`, `b-bih-case`
- Acquired inhibitors (531): `b-bih-mix`; inhibitors in haemophilia in `b-bih-other`
- DIC (532): `b-bih-acq`, `b-bih-dictx`
- Left out: IgA vasculitis (gn-haematuria-iga-hsp); newborn alloimmune low platelets (nblood-anaemia-bleeding-polycythaemia); HUS and TTP care (aki-ckd-hus); immune tolerance and gene therapy (specialist)

## Verify

Confirmed while building:
- ASH 2026 ITP guideline covers adults only; its Table 1 keeps the 2019 recommendations for children unchanged (observe with no or minor bleeding, outpatient care, prednisolone 2 to 4 mg/kg, at most 120 mg, 5 to 7 days, second-line order): PMC13696133, read.
- Critical bleeding in ITP (2026): methylprednisolone 30 mg/kg for 3 days (adult 1 g), IVIG 1 g/kg for 1 or 2 days, platelets, tranexamic acid 10 to 15 mg/kg (at most 1 g) 8-hourly, romiplostim 5 to 10 micrograms/kg, splenectomy last: PMC13487680, read. Methylprednisolone at most 1 g in children: PMC12624169.
- IAP STG 2022 ITP (no routine marrow, second line, eltrombopag 25 and 50 mg, splenectomy after 12 months and 5 years, brain bleed under 1%): read as summarised on Medical Dialogues, since the PDF is not on disk. That page prints anti-D as 50 to 75 mg/kg; the true unit is micrograms (75 micrograms/kg in PMC13487680), so anti-D is left out of the note.
- Haemophilia factor levels, frequency, inhibitor rates: IAP STG 2022 hemophilia, read.
- Prophylaxis doses, start before 3 years, low-dose acceptance: WFH 3rd edition, chapter 6 as posted August 2026, read. The WFH site says the guideline has become a living one; no 4th edition was found.
- Emicizumab 3 mg/kg weekly x 4, then 1.5, 3 or 6 mg/kg: PMC12537709. Factor VIIa 90 micrograms/kg every 2 to 3 hours, activated prothrombin complex 50 to 100 units/kg: PMC11650736.
- Tranexamic acid 25 mg/kg 8-hourly in children in an Indian centre: PMC12462548. Desmopressin 0.3 micrograms/kg, at most 30: PMC13835241.
- von Willebrand cut-offs: PMC13508627. DIC thresholds (platelets 50, fibrinogen 1.5 g/L): PMC13356850. Factor XIII and the cord stump: PMC13530902.
- Late vitamin K bleed 1 mg IV, plasma 10 to 15 mL/kg: DOSES.md. Liver vitamin K 5 to 10 mg: hepatitis-alf.
- India: 26,352 diagnosed of about 1.4 lakh, state programmes: PMC13224281.

Reviewer (26 Dec 2026):
- Confirmed: IAP ITP 2022 re-read second-hand (same page); its steroid, IVIG, eltrombopag and splenectomy lines also stand in Indian Pediatrics, September 2020, p 854, read. Eltrombopag at most 75 mg, 2 hours before or 4 hours after calcium (PMC9293212, adult guidance).
- Confirmed: activated prothrombin complex at most 200 units/kg a day (PMC13811150); desmopressin not under 2 years (WFH chapter 5, 2026 posting, read; PMC12887782); factor VIII sum gives 1,000 units at 20 kg and 800 at 16 kg.
- Confirmed: cryoprecipitate 5 mL/kg matches transfusion-spleen-nodes (5 to 10 mL/kg, or 1 unit per 5 to 10 kg; South Africa 2023 1 unit per 10 kg).
- Corrected: oral tranexamic acid maximum 1 g to 1.5 g a dose (RCH Melbourne, Perth Children's Hospital, Glasgow); IV stays 1 g. Desmopressin maximum 30 to 20 micrograms, some units 30 (RCH; PMC12887782; PMC13835241). Paracetamol maximum 1 g added.
- Added: factor VIII in a cryoprecipitate bag, 70 to 80 units in 30 to 40 mL (WFH chapter 5); anaphylaxis with factor IX inhibitors (PMC13134844); inherited low platelets, `b-bih-born` (Wiskott-Aldrich: PMC13173696).
- UNCHECKED: plasma when PT or APTT is over 1.5 times normal; whether every named state funds prevention today; Bernard-Soulier, MYH9 and absent-radii clues (standard teaching).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-itp-shins | https://pmc-oa-opendata.s3.amazonaws.com/PMC13723296.1/cureus-0018-00000117319-i02.webp | Purpura and ecchymosis on both shins in childhood immune thrombocytopenia (Figure 2) | Photo: Cureus 2026;18(10):e117319, CC BY 4.0, via PMC | 08a4fe5215d5f069247a7a9b383ac8215b8f572bb1538f02c87cb8057f9b6163 | after `b-bih-itpwhat`: The skin pattern of a low platelet count in a toddler |
| paed-haemophilia-knee-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC13036204.1/fped-14-1752234-g002.jpg | Ultrasound of a knee effusion with internal echoes in a boy with haemophilia A (Figure 2) | Ultrasound: Front Pediatr 2026;14:1752234, CC BY 4.0, via PMC | b7f76000f9fbcbb9e83115b910ff23151c55b5f3b398b3c75fb1b25a821a030c | after `b-bih-haewhat`: A joint bleed can pose as arthritis |
| paed-late-vkdb-subdural-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC9969226.1/cureus-0015-00000034297-i01.jpg | Head CT in late vitamin K deficiency: subdural haematoma with mass effect (Figure 1) | Scan: Cureus 2023;15(1):e34297, CC BY 3.0, via PMC | 4d7fe47a213e54ac42f054965269c3014e3ae10a7c1b58e14984d23d73bd032d | after `b-bih-case`: What a missed vitamin K dose can do weeks later |
