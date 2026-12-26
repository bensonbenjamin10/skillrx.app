# Media plan: Worms in children: gut worms, filaria, tapeworm cysts and hydatid

- `h-wor-gut`: none. Worms and doses are tables; no picture in this set.
- `h-wor-tissue`: none. The eosinophilia plan is an algorithm.
- `h-wor-ncc`: none. An MRI of a single ring lesion with a scolex would help later.
- `h-wor-hyd`: none. Ultrasound stages are described in a table.

## Coverage map

- Ascariasis, hookworm, whipworm, pinworm, Strongyloides (337 to 341): `b-wor-know` to `b-wor-ndd`
- Lymphatic filariasis (342): `b-wor-lf` to `b-wor-mda`, `b-wor-tpe`
- Other tissue nematodes (343), toxocariasis (344), trichinellosis (345), schistosomiasis (346): `b-wor-tox`, `b-wor-eos`
- Adult tapeworms (348): `b-wor-adult`
- Cysticercosis (349): `b-wor-egg`, `b-wor-stage` to `b-wor-nccfu`
- Echinococcosis (350): `b-wor-hydwhy` to `b-wor-case`
- Left out: Guinea worm (gone from India), gnathostomiasis and alveolar echinococcosis (very rare here)

## Verify

Confirmed while building:
- IAP STG 2022 common worm infestations, neurocysticercosis and tropical pulmonary eosinophilia read: gut worm doses, piperazine 75 mg/kg/day (at most 3.5 g), deworming dates and ages, no worm drug with more than 5 live cysts, dexamethasone 0.6 mg/kg/day (at most 16 mg), scan at 6 months, 2 years without fits if calcified, DEC 6 mg/kg for 21 days.
- WHO 2025 cystic echinococcosis sizes and stages (as restated in PMC13897536). Albendazole 10 to 15 mg/kg/day, at most 400 mg twice a day, agrees with the surgery note on hydatid.
- CDC clinical pages read: Toxocara, Trichinella, Schistosoma. NCVBDC 2024: programme dose then DEC 6 mg/kg for 12 days, film every 6 months for 2 years, who is excluded.
- Kashmir series: 65 of 80 improved without surgery (PMC13471436). Angiostrongylus in India (PMC10304679). Ratnagiri focus (PMC12550412). Albendazole 400 mg twice a day for 7 days for Strongyloides (PMC13138174, PMC12356312).

Reviewer (26 Dec 2026):
- Confirmed: praziquantel 50 mg/kg/day up to 3,600 mg and albendazole up to 1,200 mg a day (Association of Child Neurology 2021, Indian Pediatr; IDSA 2017 PMC5928844 for albendazole); Taenia praziquantel 5 to 10 mg/kg, niclosamide 50 mg/kg (CDC); WHO 2025 sizes and stages, CE2 and CE3b at 5 cm or less albendazole first (PMC13897536); hydatid albendazole limit 800 mg (CDC, IAP); whipworm 28 to 36% and gut worm doses (IAP).
- DEC 300 mg a day in 3 doses is Indian practice (PMC11610835, PMC10662554); no guideline states it as a limit for children. DEC by age agrees with the medicine note.
- Prednisolone limit 60 mg agrees with the TB and heart notes; no cysticercosis guideline states it.
- Added: how long the steroid runs (IAP: at least 2 weeks; dexamethasone 3 to 5 days, then taper), cutaneous larva migrans (CDC doses), albendazole 1 week before PAIR (IAP), family testing (IAP), praziquantel caution if brain cysts are possible (CDC).
- UNCHECKED: prednisolone 60 mg and DEC 300 mg as formal limits; albendazole alone for 3 to 6 months in hydatid (IAP and CDC say 1 to 6); pyrantel for pinworm given once (IAP prints three times in 1 day).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-worm-eggs | https://pmc-oa-opendata.s3.amazonaws.com/PMC11008773.1/pntd.0012041.g005.jpg | Eggs of Ascaris, Trichuris and hookworm in stool (Figure 5) | Smear: PLoS Negl Trop Dis 2024;18(4):e0012041, CC BY 4.0, via PMC | e95bc2a3199ca170f2bc3fa2ca415df615ac89424f23cc201e95c48918298714 | after `b-wor-know`: Name the worm from its egg |
| paed-ascaris-obstruction-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC11361875.1/gr1.jpg | Abdominal X-ray: intestinal obstruction by Ascaris in childhood (Figure 1) | X-ray: J Pediatr (Rio J) 2024;100(5):460-467, CC BY 4.0, via PMC | 440e47f768870100e67d2aef987e9efd591a35a814be99badf9edeaef58a1ab4 | after `b-wor-asccomp`: The worm bundle on a plain film |
| paed-ncc-massive-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13545700.1/cureus-0018-00000114048-i02.webp | Brain CT of massive neurocysticercosis in a child, over time (Figure 2) | CT: Cureus 2026;18(8):e114048, CC BY 4.0, via PMC | e044601ad67a78d7795db9b2482a09469053990b47a23cebb3d9c08c4a36f6fb | after `b-wor-nccrx`: Why a brain full of cysts is not given a worm drug at once |
| paed-hydatid-water-lily | https://pmc-oa-opendata.s3.amazonaws.com/PMC13531692.1/CRPE-2026-5283544-g004.webp | Chest X-ray of a child's burst lung hydatid cyst, water-lily sign (Figure 1) | X-ray: Case Rep Pediatr 2026;2026:5283544, CC BY 4.0, via PMC | 1a41deda25d6acdd8ced08e48228f5b0d903dfb1db0f54dea3c22b7961c1ba9d | after `b-wor-hydwhy`: Recognise a burst lung hydatid before anyone needles it |
