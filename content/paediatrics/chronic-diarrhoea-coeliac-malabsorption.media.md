# Media plan: Diarrhoea that will not stop: persistent, coeliac and malabsorption

- `h-cdia-start`: none. Stool types and ages are a table and a list.
- `h-cdia-persist`: none. The feeding plan is an algorithm.
- `h-cdia-coeliac`: none in this set. A duodenal biopsy with flat villi would teach later.
- `h-cdia-rare`: none. Clue tables.

## Coverage map

- Chronic diarrhoea (388): kinds, osmotic gap, causes by age, tests: `b-cdia-def` to `b-cdia-bottle`, `b-cdia-first`
- Persistent diarrhoea (India): `b-cdia-circle`, `b-cdia-steps`, `b-cdia-supp`
- Lactose intolerance and milk protein allergy: `b-cdia-milk` to `b-cdia-streak`
- Coeliac disease (384): `b-cdia-coelwhat` to `b-cdia-india`, `b-cdia-case`
- Disorders of malabsorption (385): `b-cdia-absorb`, `b-cdia-fail`
- Intestinal failure and transplantation (386): `b-cdia-fail`, `b-cdia-tx`
- Eosinophilic gastroenteritis (383): `b-cdia-eos`
- Left out: cystic fibrosis and pancreatic testing in detail, inflammatory bowel disease, treatment of severe malnutrition, eosinophilic oesophagitis, immediate allergy (their own notes in PLAN.md)

## Verify

Confirmed while building:
- Persistent diarrhoea (shares of episodes and deaths, ages, diets A to C, 100 kcal/kg, zinc, folic acid, vitamins, iron 3 mg/kg, no empirical gut antibiotics): IAP STG 2022 chapter 30. Vitamin A and zinc as in DOSES.md.
- Osmotic gap formula, below 50 and above 100: PMC11397474. Diet and vitamin E 50 to 200 mg/kg/day in abetalipoproteinaemia: PMC11251218.
- Coeliac serology, 10 times rule, second sample EMA, HLA not needed, biopsy numbers: abstract of ESPGHAN 2020. No newer ESPGHAN edition for children was found (Dec 2026).
- Milk allergy: IAP STG 2022 chapter 75; author copy of the ESPGHAN 2024 position paper (diet 2 to 4 weeks, 6 months or to 12 months of age, hydrolysed formula first, amino acid formula for severe cases, a month's watch in mild breastfed proctocolitis).
- Acrodermatitis zinc 3 mg/kg a day (PMC12521432; our note `vitdef-a-b-c-k-zinc`). Giardia dose as in `bact-other-dysentery-cholera`. Faecal elastase as in `cf-bronchiectasis-pcd`.
- Intestinal failure over 60 days (PMC10920018); transplant criteria (PMC11614447). Eosinophil counts for stomach and duodenum (PMC13848612).

Reviewer (26 Dec 2026):
- Confirmed: FSSAI limit of 20 mg gluten per kg (FSSAI news release of 19 June 2019). The exact regulation text was not opened, so the source is now named as the FSSAI gluten-free food standard.
- Confirmed: about 1 in 100 in north India (1.04% of 575 Indian schoolchildren, PMC12942272), 0.1% in the south (PMC11725022). Steroid for a minority in coeliac crisis (PMC13744787), refeeding risk (PMC13030007).
- Confirmed: persistent diarrhoea table and diets (IAP STG 2022 chapter 30); milk allergy outlook, soy and goat's milk (chapter 75).
- Corrected: coeliac follow-up "every 6 to 12 months" to "every 6 months until tTG-IgA is normal, then every 1 to 2 years"; antibody normal by 18 to 24 months; routine thyroid test removed (ESPGHAN 2022 leaves it to the clinician).
- Corrected: length of milk avoidance now shows IAP (at least 1 year, check every 6 months) beside ESPGHAN.
- Added: vitamin K at admission and a warning that diets A to C do not suit babies under 6 months (IAP chapter 30); dermatitis herpetiformis. Three questions no longer cite the IAP persistent diarrhoea chapter for facts it does not hold.
- UNCHECKED: HLA in about a third of healthy people; list of safe and unsafe Indian foods; diet C kept with a specialist; stepwise 5-day review for breastfed babies.

Clash to settle: the Medicine note `malabs-coeliac` says DGP antibodies add sensitivity under 2 years. ESPGHAN 2020 advises against DGP as a first test at any age. This note follows ESPGHAN.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-coeliac-biopsy-endoscopy | https://pmc-oa-opendata.s3.amazonaws.com/PMC13395500.1/ac9-13-e02249-g001.jpg | Duodenal biopsy and endoscopy in a child with coeliac disease, Marsh 3b (Figure 1) | Histology and endoscopy: ACG Case Rep J 2026;13(7):e02249, CC BY 4.0, via PMC | b406a3bb0c378d47d6a75d4a8b4a625aa0089a3521c3f8842ea1e8f08402d79e | after `b-cdia-coel`: What the biopsy and the endoscopist look for |
| paed-lymphangiectasia-scope | https://pmc-oa-opendata.s3.amazonaws.com/PMC8130167.1/12876_2021_1813_Fig2_HTML.jpg | White spots of dilated lacteals in the duodenum in intestinal lymphangiectasia (Figure 2) | Endoscopy: BMC Gastroenterol 2021;21:225, CC BY 4.0, via PMC | 57cc4d6793c7d66bed0190c86a96ffd86eddf33ce4ddf1bcdb3c8c2dbcaf9ac8 | after `b-cdia-absorb`: White-spotted duodenum in a swollen child |
