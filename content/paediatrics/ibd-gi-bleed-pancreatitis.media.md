# Media plan: Blood, bowel inflammation and the pancreas: GI bleeding, IBD, pancreatitis and the gullet

- `h-igp-bleed`: none. Causes and doses are tables, the plan is an algorithm; no picture in this set.
- `h-igp-ibd`: none. The comparison, drugs and severe attack are tables; no picture in this set.
- `h-igp-panc`: none. Steps are a table; no picture in this set.
- `h-igp-oesoph`: none. Treatment is a table; no picture in this set.

## Coverage map

- 382 Inflammatory bowel disease: `b-igp-ibdwhen` to `b-igp-clots`
- 399 Pancreatitis: `b-igp-pdx` to `b-igp-npo`, `b-igp-pchron`, `b-igp-case`
- 400 Pancreatic collections: `b-igp-fluid`
- 401 Pancreatic tumours: `b-igp-pchron`
- 393 Tumours of the digestive tract: `b-igp-polyp`, `b-igp-tumour`
- 370 Eosinophilic, pill and infective oesophagitis: `b-igp-eoe`, `b-igp-eoerx`, `b-igp-other`
- 371 Oesophageal perforation: `b-igp-other`
- 372 Oesophageal varices: `b-igp-spleen`, `b-igp-algo`, `b-igp-varic`; causes of portal hypertension belong to the note on it
- Left out: doses of adalimumab, vedolizumab and later drugs (specialist)

## Verify

Confirmed while building:
- Mesalazine, enema, prednisolone, azathioprine: PMC12408984 (2025, part 1). Methylprednisolone, enoxaparin, PUCAI 45 on day 3 and 65 on day 5, infliximab 10 mg/kg, home below 35: part 2 (2025), accepted text read on biblio.ugent.be.
- Octreotide and pantoprazole: IAP STG 2022 chapter 47 read. Hb below 7, aim 7 to 9, endoscopy within 24 h, banding from 10 kg: PMC12816376 (2026).
- Liquid formula 6 to 8 weeks: PMC13852990. Early feeding and 72 h: PMC6020697. Fluid 1.5 times maintenance, no preventive antibiotic, CT after 72 to 96 h: Vanderbilt guideline (2025).
- Swallowed budesonide by age: PMC11116858. PPI 1 to 2 mg/kg, about 45% healing: PMC13738283. Five polyps: PMC13585806.

Reviewer (26 Dec 2026):
- Confirmed: octreotide 2 to 5 days, Hb 7 to 9, endoscopy within 24 h, banding from 10 kg (PMC12816376). Octreotide and pantoprazole doses (IAP STG 47). Mesalazine, enema, prednisolone, azathioprine (PMC12408984). PUCAI over 45 on day 3 and 65 or more on day 5, methylprednisolone 1 mg/kg max 40 mg or 1.5 max 60 (published summary of ECCO and ESPGHAN part 2). Budesonide by age (PMC11116858). NUDT15 matters in Indian patients (PMC12519631, PMC11343975). Five polyps (PMC13585806).
- Corrected: octreotide had only an hourly limit per kg -> bolus at most 50 micrograms, infusion at most 50 micrograms/h (PMC12816376). Dose table no longer credits ceftriaxone to IAP, which gives no antibiotic dose. Ceftriaxone: 5 to 7 days in cirrhosis; role with a healthy liver unproven (PMC12816376). Omeprazole in EoE at most 40 mg twice a day -> 40 mg a day (40 mg twice a day added nothing, PMC13738283; agrees with DOSES.md). "Most rebleeding stops" -> "most bleeding stops".
- Added: no routine beta-blocker in children (PMC12816376); organ failure watch in pancreatitis; maximum for morphine and paracetamol.
- UNCHECKED: ceftriaxone 50 mg/kg, at most 1 g, in variceal bleeding (cephalosporin class confirmed; adult dose 1 g; no paediatric source gives the mg/kg). Enoxaparin max 40 mg (1 mg/kg once a day: PMC6367252; maximum read only by the builder). Morphine 5 mg as the largest first dose. Portal vein block as a leading cause in India. Drug and infection causes of pancreatitis. Crohn guideline year left out.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Ceftriaxone 50 mg/kg once a day is the usual child dose (Perth Children's Hospital monograph, at most 2 g); 1 g is the adult dose for variceal bleeding. Enoxaparin for prevention: Perth Children's Hospital monograph gives 0.5 mg/kg twice a day, at most 20 mg a dose, the same 40 mg a day. Morphine 0.05 to 0.1 mg/kg IV, at most 5 mg: the IV loading dose in the Perth Children's Hospital monograph.

Morphine dose lowered, 26 Dec 2026, on Benson's yes (over 1 year, same as the Anaesthesiology note):
- IV morphine over 1 year of age. Old: 0.05 to 0.1 mg/kg, at most 5 mg. New: 25 to 50 microgram/kg, at most 2 mg a dose, every 15 minutes if needed, at most 5 doses in an hour. Perth Children's Hospital monograph: 25 to 50 microgram/kg, 1 to 2 mg above 40 kg, at most 5 doses in 60 minutes. Royal Children's Hospital Melbourne: 2 mg at most, as recorded in the Anaesthesiology note. This replaces any older morphine line above.
