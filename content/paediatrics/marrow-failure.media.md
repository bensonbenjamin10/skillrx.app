# Media plan: When the marrow fails: aplastic anaemia, Fanconi and Diamond-Blackfan

- `h-mfl-panc`: none. Causes are a table and the steps an algorithm; no picture in this set.
- `h-mfl-aa`: none. Severity and treatment are tables.
- `h-mfl-inh`: none. The syndromes are a table.
- `h-mfl-red`: none. DBA against TEC is a table.

## Coverage map

- Acquired pancytopenias (518): `b-mfl-what` to `b-mfl-atgwait`
- Inherited marrow failure with pancytopenia (517): `b-mfl-look`, `b-mfl-inhtab`, `b-mfl-facare`, `b-mfl-neut`
- Diamond-Blackfan anaemia (497): `b-mfl-dbatec`, `b-mfl-dba`; Pearson syndrome (498): `b-mfl-inhtab`
- Acquired pure red cell anaemia (499): `b-mfl-dbatec`, `b-mfl-other`; congenital dyserythropoietic anaemias (501): `b-mfl-other`
- Polycythaemia (515) and nonclonal polycythaemia (516): `b-mfl-poly`; the newborn is in nblood-anaemia-bleeding-polycythaemia
- Left out: B12 dosing (ida-nutritional-anaemia); kala-azar treatment (malaria-kalaazar); PNH in detail (haemolysis-g6pd-spherocytosis); rare gene names (GATA2, SAMD9)

## Verify

Confirmed while building:
- ASH 2026 aplastic anaemia: PNH and telomere tests, sibling transplant first under 20 years, matched unrelated donor or drugs, drugs before haploidentical transplant, eltrombopag in children, second line by 6 months or earlier if very severe, antibiotic and mould-active prophylaxis below 500, early HLA typing: PMC13546908, recommendations read.
- Horse ATG 40 mg/kg a day for 4 days, ciclosporin 5 mg/kg a day, Indian series (100 children, 15 with Fanconi anaemia, 58.8% response in the prospective group): PMC12517567.
- Eltrombopag by age and half dose in East or South-East Asian ancestry: PMC12400894, PMC12260345.
- Fanconi anaemia at 5 to 10 years, anomalies in about 75%, full dyskeratosis triad under half, neutrophils under 200 in severe congenital neutropenia, affected family donors: PMC13749037. Androgens in about 50%: PMC10955649. G-CSF from 5 micrograms/kg: PMC13461970 (adult guidance), PMC12752848 (infant).
- Diamond-Blackfan: Hb 9 to 10 g/dL or more, steroid from 12 months, 2 mg/kg (at most 80 mg), 4 weeks, 0.3 mg/kg ceiling, ferritin misleading, bowel cancer screening: 2024 consensus (PubMed 38697731), full text read.
- TEC at 6 months to 4 years, normocytic: PMC12876032, PMC9964496. IVIG for parvovirus about 2 g/kg in all: PMC13808428 (2.5 g/kg), PMC13821086 (1 to 2 g/kg); adults.
- Piperacillin-tazobactam 100 mg/kg 8-hourly: IAP STG 2022 febrile neutropenia; 4 g limit as in fever-without-focus-fuo. Severity grades and platelet line of 10,000: note marrow-aplastic-anaemia (medicine).

Reviewer (26 Dec 2026):
- Confirmed: relapse in about a third after immunosuppression (PMC13437481, all ages). TEC recovers in 1 to 2 months (PMC12876032). Interferon alfa in CDA type I (PMC12842439). Mouth check twice a year in Fanconi anaemia (PMC12447561). Phenytoin, valproate, sulfonamides and isoniazid in red cell aplasia (PMC2740176). ASH 2026 transplant and prophylaxis lines re-read (PMC13546908).
- Corrected: steroid cover with ATG was "1 to 2 mg/kg a day, tapered over 2 weeks"; now prednisolone 1 to 2 mg/kg a day, at most 80 mg, for 7 to 14 days, then tapered over 1 to 3 weeks (SickKids 2 mg/kg, max 80 mg/day, 7 days then 3 weeks; NIH trial protocol NCT01623167 1 mg/kg 10 days then 7 to 14 days; Indian series PMC12517567 2 mg/kg to day 14).
- Corrected: bleeding a cyanotic child only after fluid and once iron lack is dealt with, if symptoms stay (PMC12492695; agrees with chd-cyanotic-tof-tga-spells).
- Added: a row on aplastic anaemia that is not severe (standard teaching).
- UNCHECKED: survival about 9 in 10 after sibling transplant; red cells below 7 g/dL in aplastic anaemia (the line used in transfusion-spleen-nodes); care of aplastic anaemia that is not severe.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-aplastic-trephine | in library | Bone marrow trephine with marked hypocellularity and fatty replacement in aplastic anaemia (Figure 1) | Histology: Reports (MDPI) 2026;9(3):287, CC BY 4.0, via PMC | 90bad637009ee0d25b056c4cfa872d3b51dfdc921f1eb90ac8d2b05872113cef | after `b-mfl-aawhat`: Shows why the trephine, not the aspirate, proves an empty marrow |
| paed-fanconi-bifid-thumb | https://pmc-oa-opendata.s3.amazonaws.com/PMC11283913.1/cureus-0016-00000063381-i02.jpg | Bifid right thumb in Fanconi anaemia (Figure 2) | Photo: Cureus 2024;16(6):e63381, CC BY 4.0, via PMC | 55d3052c11aade0862383dfbdcaefcd7671dd144cff413ac401b6bb403725e47 | after `b-mfl-inhtab`: A sign on the hand that leads to the breakage test |
| paed-fanconi-breakage | https://pmc-oa-opendata.s3.amazonaws.com/PMC8363957.1/PAMJ-39-72-g001.jpg | Chromosome breaks and radial figures in Fanconi anaemia (Figure 1) | Cytogenetics: Pan Afr Med J 2021;39:72, CC BY 4.0, via PMC | 4d559e38f9071d6e535796c9f8812db61b5c29694092839d6c6ee446f2c3f19f | after `b-mfl-facare`: What the laboratory sees in the breakage test |
| paed-parvovirus-pronormoblast | in library | Giant pronormoblast in parvovirus B19 pure red cell aplasia (Figure 2) | Smear: Cureus 2026;18(6):e111355, CC BY 4.0, via PMC | e7b5ef5306bda8ef59ebe3c075579efbdf2a2a3abe745b7ee602fa8852f2c4d9 | after `b-mfl-other`: The marrow clue to a parvovirus red cell arrest |
