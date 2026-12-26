# Media plan: Haemolysis in a child: G6PD deficiency, spherocytosis and immune haemolysis

- `h-hgs-find`: none. The film findings are a table and the steps an algorithm; no picture in this set.
- `h-hgs-g6pd`: none. Triggers are a table.
- `h-hgs-mem`: none. Severity and splenectomy are tables.
- `h-hgs-imm`: none. Warm and cold types are a table.

## Coverage map

- Definitions and classification of haemolytic anaemias (506): `b-hgs-what` to `b-hgs-before`
- Enzymatic defects (512): `b-hgs-g6why` to `b-hgs-case`; pyruvate kinase deficiency in `b-hgs-rare`
- Hereditary spherocytosis (507): `b-hgs-hswhy` to `b-hgs-spleen`
- Elliptocytosis and pyropoikilocytosis (508), stomatocytosis (509), PNH and acanthocytosis (510): one row each in `b-hgs-rare`
- Immune haemolysis (513): `b-hgs-aiha`, `b-hgs-wait`; other extracellular causes (514): `b-hgs-frag`
- Left out: rare glycolytic and nucleotide enzyme defects by name (gene panel mentioned); HUS care (aki-ckd-hus); haemolytic disease of the newborn (njaun-jaundice-exchange); sickle cell disease and thalassaemia (thal-sickle)

## Verify

Confirmed while building:
- G6PD: false normal in the attack and after transfusion, up to five times more enzyme in young cells, repeat at 2 to 3 months, Hb below 7 g/dL, 48 hours of watching without haemoglobinuria, testing before antimalarials in tribal males: IAP STG 2022 G6PD, read.
- Drug risk groups: CPIC 2022 author manuscript, read through a fetch tool. IAP 2022 lists co-trimoxazole and quinolones as definite risk; the note shows both.
- Class A of the new WHO classification means chronic haemolysis: PMC13845152.
- Indian frequency 6 to 8% in the north-west and 7.7% in pan-India tribal groups: PMC8215310.
- Weekly primaquine 0.75 mg/kg for 8 weeks: CPIC 2022, and the note malaria-kalaazar.
- Spherocytosis: EMA test, osmotic fragility not routine, folate in moderate and severe, splenectomy after 6 years, stones, exclude stomatocytosis: BSH 2011 update, read. Not before 5 years: EHA 2017, read. Grades of Hb and reticulocytes: PMC11869149, PMC13751884 (which gives above 9% in severe).
- Ultrasound for stones from 5 years: PMC13751884. Splenectomy avoided in stomatocytosis: PMC13751884, PMC12841313.
- Prednisolone 2 mg/kg a day as the usual starting dose in children: PMC13631569. Taper over 4 to 6 months in adults: PMC11452171.
- Folic acid 2.5 and 5 mg, ceftriaxone 50 to 100 mg/kg (2 g), transfusion below 5 g/dL in aplastic crisis: same as the note thal-sickle. Penicillin for at least 5 years after splenectomy: IAP STG 2022 ITP, as summarised on Medical Dialogues.

Reviewer (26 Dec 2026):
- Confirmed: transfuse below 7 g/dL, or below 9 g/dL while haemoglobinuria goes on, and watch 48 hours at 7 to 9 with clear urine (PMC4153881). Tafenoquine needs activity above 70% (PMC13869475). Vitamin C and transfusion for methaemoglobinaemia in G6PD deficiency (PMC12888067). Penicillin V 125 mg, then 250 mg from 5 years (PMC10618434; US 3 years).
- Confirmed: prednisolone 2 mg/kg a day in children (BSH 2017 primary AIHA guideline, read; PMC13631569); taper over about 6 months (Italian paediatric consensus, Blood Transfusion 2018). The least incompatible unit, slowly, for a failing child (PMC8628237); some experts dislike the term (PMC10165002).
- Corrected: transfusion step now says faster in shock and 5 mL/kg in heart failure (as in ida-nutritional-anaemia). Stable children with immune haemolysis and Hb above 5 g/dL seldom need blood (BSH 2017).
- Added: Evans syndrome and immune tests before treatment (BSH 2017), `b-hgs-evans`; warning on large doses of vitamin C (IAP 2022 lists it as a rare risk).
- UNCHECKED: prednisolone maximum 60 mg a day in immune haemolysis (no paediatric source found; usual ceiling); the first 5 mL/kg of blood slowly; autoimmune lymphoproliferative syndrome line (standard teaching).

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Prednisolone 2 mg/kg/day: Kinderformularium (Dutch paediatric formulary), with no limit printed. 60 mg stays the usual limit, UNCHECKED.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-g6pd-bite-blister-film | in library | Peripheral blood smear in G6PD deficiency with bite and blister cells (Figure 1) | Smear: Cureus 2026;18(11):e119528, CC BY 4.0, via PMC | 802804adadc97617cd76da58ef03434e591ef87794bac739bd3fc88ca521a79d | after `b-hgs-film`: Bite and blister cells point to oxidant haemolysis |
| paed-spherocytosis-family-film | https://pmc-oa-opendata.s3.amazonaws.com/PMC12875594.1/fgene-17-1659838-g002.jpg | Blood films in hereditary spherocytosis: affected child, father and affected mother (Figure 2) | Smear: Front Genet 2026;17:1659838, CC BY 4.0, via PMC | 4fae90aa45f17a4f016edfd241157af7e68bbdb6edb66da749e313fc0292ac1d | after `b-hgs-hsdx`: Spherocytes in a child, with a parent's normal film beside them |
| paed-cold-agglutinin-film | in library | Peripheral blood smear with red cell agglutination in cold agglutinin syndrome (Figure 1) | Smear: Clin Case Rep 2025;13(10):e71061, CC BY 4.0, via PMC | ed52b8715da38e8f0f639adb62c5a1d41667e2afd0efe7abc76529c7d222a317 | after `b-hgs-aiha`: Clumped red cells suggest a cold antibody |
