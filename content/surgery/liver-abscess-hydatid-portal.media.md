# Media plan: liver anatomy, liver abscess, hydatid cyst and surgery for portal hypertension (ch. 69, order 1)

- `h-lah-anatomy`: none. A segment diagram would help, but no open-licence one was found; the table names each segment by its veins.
- `h-lah-abscess`: none. No clean scan of an adequate size found; a table and an algorithm carry the choice.
- `h-lah-hydatid`: `b-lah-mri`, daughter cysts on MRI. Also the lesson `b-lah-lesson` (stage to treatment, bile in the aspirate, anaphylaxis); the only lesson in chapter 69.
- `h-lah-portal`: none. Operations compare best in a table.

## Coverage map
- Couinaud segments, Cantlie's line, inflow, arterial variants, Pringle, Budd-Chiari caudate: `h-lah-anatomy`
- Pyogenic and amoebic abscess: `h-lah-abscess`
- Hydatid stage, albendazole, PAIR, surgery, follow-up; alveolar disease in one line: `h-lah-hydatid`
- Portal hypertension: bleeding in outline, TIPS, shunts, devascularisation, EHPVO, NCPF, left-sided disease, Budd-Chiari steps, transplant referral: `h-lah-portal`
- Liver tumours, resection, future liver remnant, simple cysts: the note liver-tumours-resection
- Left out: liver trauma (torso trauma note), acute liver failure, polycystic liver, transplant technique (transplant chapter).

## Verify
Checked by the builder (25 Dec 2026):
- WHO 2025 cystic echinococcosis guideline, PDF opened (iris.who.int): all stage and size recommendations, over 10 cm PAIR, CE2/CE3b 5 cm or less albendazole alone, albendazole dose, continuous use, 1 to 7 days before and 1 to 3 months after, bile rule, praziquantel 40 to 50 mg/kg a day for 2 weeks, albendazole at least 3 months after a spill, follow-up for 5 years.
- NOTE: the medicine note cestode-cysticercosis-hydatid still gives the older WHO-IWGE plan (surgery for all CE2 and CE3b, nothing over 10 cm). It needs updating to WHO 2025.
- Catheter against needle for pyogenic abscess (PMC12440508); drain above 3 to 5 cm (PMC13568774, PMC11686533); amoebic abscess above 10 cm, left lobe, no response (PMC11686533).
- Rex bypass in children (PMC12520217, PMC13885555); splenectomy for bleeding left-sided portal hypertension, observation if silent (PMC13881383, PMC13598455).
- Pre-emptive TIPS within 72 hours, Child-Pugh C 10 to 13 or B with active bleeding (PMC12954652).

Reviewed 25 Dec 2026 (a different agent):
- CONFIRMED: WHO 2025 does change the older advice (WHO text opened again). WHO-IWGE 2010 used surgery for CE2/CE3b and catheterisation above 10 cm (Cochrane review, PMC11240857). A block on what changed was added.
- CORRECTED: Baveno VII replaced by Baveno VIII (March 2026; accepted manuscript opened, flore.unifi.it): pre-emptive TIPS within 72 h, ideally 24, HVPG 20 or more added, late window 2 weeks or 1 week; covered stent preferred to balloon; TIPS preferred after a fundal bleed; Rex bypass preferred in children.
- CORRECTED: ICMR has no workflow titled "amoebic liver abscess" on its list. The one that covers it is "Image guided drainage of intra abdominal abscess" (July 2024), opened: metronidazole 500 mg IV 6 to 8-hourly plus ceftriaxone 2 g for 10 to 14 days; red flags. The medicine note amoeba-amoebiasis still cites the old title.
- CONFIRMED: IV metronidazole 500 to 750 mg three times a day (PMC13286190; ICMR above).
- CORRECTED: portal vein titles are now the APASL consensus on extra-hepatic portal vein obstruction (Liver Int 2006, PMID 16761994) and the INASL consensus statement on portal cavernoma cholangiopathy (2014, PMC4274351). Titles confirmed; neither full text opened.
- REMOVED: short albendazole lead-in for a very large cyst (not in WHO 2025). Added contraception on long courses (WHO 2025).
- CONFIRMED: scolicide contact 15 minutes (PMC13897536). Shunt is the definitive treatment of symptomatic biliopathy (PMC9257886 abstract).
- Picture: sha256 and CC BY confirmed, caption matches, margins clean.
- CORRECTED: blood cultures positive in a quarter to a half (25 to 43%, PMC13205717), not "about half".
- UNCHECKED: arterial variants 1 in 10; portal vein share of flow and oxygen; 4 to 6 weeks of antibiotics.

- Fact check 25 Dec 2026: confirmed 4 to 6 weeks of antibiotics; 3 to 4 may do once drained (PMC13854464).
- Book check 26 Dec 2026 (Bailey & Love 28e ch 69, pp 1191-1210): confirmed segments, Cantlie's line, arterial variants by course, caudate drainage, biliary source commonest, omentoplasty, TIPS over shunts, shunts for non-cirrhotic portal vein obstruction; corrected nothing; added causes by level, balloon tube steps, Sugiura transection, Budd-Chiari features, ascites, operative risk by Child-Pugh class (reviewer: labelled as old series, PMC11345995; elective surgery avoided in C, PMC7102012); book differs on portal flow (80%), arterial variants (25% each; 1 in 10 kept, right 9.7% and left 5.5% replaced plus 4.7% accessory in PMC13119597), abscess with no source (10%), praziquantel before hydatid surgery and saline put in before the cyst is opened, correction of clotting in variceal bleeding.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| hydatid-liver-mri-daughter-cysts | https://pmc-oa-opendata.s3.amazonaws.com/PMC12228956.1/cureus-0017-00000085319-i03.jpg | Axial MRI of the liver showing a hydatid cyst with daughter cysts (Figure 3) | MRI: Cureus 2025;17(6):e85319, CC BY 4.0, via PMC | e298663cedcccc618b38f044e037ac05dde38d8a056957f009e28d831718676a |

`license_code` "CC BY" in the PMC open-data JSON; looked at by eye, margins checked, no text or identifiers.
