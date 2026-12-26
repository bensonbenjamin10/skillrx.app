# Media plan: The baby with pale stools: cholestasis, biliary atresia and metabolic liver disease

- `h-cle-see`: none. Causes and clues are tables, the first days an algorithm; no picture in this set.
- `h-cle-ba`: none. Follow-up and cyst types are tables; no picture in this set.
- `h-cle-met`: none. Metabolic, inherited and drug facts are tables; no picture in this set.
- `h-cle-care`: none. Vitamins and itch drugs are tables; no picture in this set.

## Coverage map

- 404 Cholestasis: `b-cle-def` to `b-cle-hida`, `b-cle-kasai`, `b-cle-after`, `b-cle-gene`, `b-cle-vit` to `b-cle-itch`
- 405 Metabolic diseases of the liver: `b-cle-inborn`, `b-cle-wilson`, `b-cle-wrx`
- 413 Cystic diseases of the biliary tract and liver: `b-cle-cyst`, `b-cle-cystrx`; Caroli and hepatic fibrosis in `b-cle-dev`
- 414 Gallbladder: `b-cle-gb`
- 402 Morphogenesis: `b-cle-dev`
- 408 Systemic disorders: `b-cle-sys`
- 409 Mitochondrial hepatopathies: `b-cle-mito` (with Reye syndrome)
- Left out: urea cycle and storage diseases in detail (metabolic notes); acute liver failure care (`hepatitis-alf`); varices, ascites and transplant (`portal-htn-ascites-transplant`)

## Verify

Confirmed while building:
- IAP STG 2022 chapter 103 read: definition, Indian causes in 1,008 babies, stop milk until galactosaemia is excluded, HIDA only in special cases, vitamin A, D, E, K, calcium and MCT doses, doses of ursodeoxycholic acid, rifampicin and cholestyramine, tests and treatment for tyrosinaemia, alloimmune disease, PFIC and Alagille.
- IAP 2014 consensus read (indianpediatrics.net, mar2014/203.pdf): under 60 days, transplant referral over 90 days with ascites or over 120 days, bilirubin above 6 mg/dL at 3 months, nitisinone 1 mg/kg/day, yellow alert and stool card, average age over 3 months at the centre, excision of choledochal cysts at diagnosis.
- Biliary atresia guideline 2025 (PMC13449986): scan signs, cholangitis care, steroids. Pale stools in 77% by day 30, best Kasai before 30 to 45 days: PMC12993355.
- Choledochal types and 10.7% cancer in pooled, mostly adult series: PMC13871183. PFIC and Alagille features: PMC10984671.
- Odevixibat 40 up to 120 microgram/kg, at most 7.2 mg (EU; 6 mg in the US): PMC8550539, PMC12746362. IV immunoglobulin 1 g/kg in alloimmune disease: PMC12620785. Nitisinone 0.8 to 1.5 mg/kg/day in practice: PMC12445258.
- Penicillamine 20 mg/kg/day, 1,000 to 1,500 mg ceiling: PMC11234817, PMC12645139. Zinc by age: PMC10921804. South Indian series, Wilson 36.7% and biliary atresia 28.6%: PMC13741526. Valproate and POLG: PMC13061853.
- Agrees with DOSES.md and `vitdef-a-b-c-k-zinc`: vitamin K 1 mg IV and plasma 10 to 15 mL/kg for a bleed.

Reviewer (26 Dec 2026):
- Confirmed: every IAP 2022 dose (chapter 103); odevixibat (PMC12746362, PMC13487663); immunoglobulin 1 g/kg (PMC12620785).
- Corrected: age branch "under 90 days" left 90 to 120 days without ascites unanswered; now "up to 120 days, and no ascites" (IAP 2014 algorithm). Odevixibat: Alagille dose is 120 microgram/kg, not 40.
- Added: `b-cle-bili`, inherited bilirubin disorders (PMC12875353, PMC12180819, PMC12872385); citrin deficiency (PMC13510412, PMC13391237); Indian childhood cirrhosis (PMC7120643, PMC6960211); urine copper cut-offs.
- UNCHECKED: cholestyramine limit of 8 g a day (no paediatric source opened; adults 4 to 16 g, PMC11505983); rifampicin 600 mg a day; urine copper above 100 and, in a child, 40 microgram; 1 in 10 syndromic biliary atresia; referral above 2 mg/dL; 125% energy; odevixibat supply in India; ALT after shock.
- FISPGHAN 2025 read as an abstract; NASPGHAN and ESPGHAN 2017 not reopened.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Rifampicin 10 mg/kg/day, at most 600 mg, for itch: Perth Children's Hospital monograph. Cholestyramine 0.25 to 0.5 g/kg/day: IAP STG 2022; Kinderformularium (Dutch paediatric formulary) allows 16 g a day under 6 years, so 8 g is a cautious limit.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-triangular-cord-us | https://pmc-oa-opendata.s3.amazonaws.com/PMC10136369.1/cureus-0015-00000037911-i02.jpg | Triangular cord sign in biliary atresia, and its absence in neonatal hepatitis (Figure 2) | Ultrasound: Cureus 2023;15(4):e37911, CC BY 3.0, via PMC | 0cdfbbbaa1d470d79774bd14391f18eb3232a01042339248ca4f68fc19abe978 | after `b-cle-clue`: Where to look for the cord |
| paed-todani-types | https://pmc-oa-opendata.s3.amazonaws.com/PMC7540385.1/LIV-40-2469-g001.jpg | Todani classification of choledochal malformations (Figure 1) | Diagram: Liver Int 2020;40(10):2469-75, CC BY 4.0, via PMC | 8cb261ff43cadd830ebda82ecb830d8f29a3b7d8801938949f590cc00a8b9dcc | after `b-cle-cyst`: Fixes the five types in memory |
| paed-kayser-fleischer | https://pmc-oa-opendata.s3.amazonaws.com/PMC11363881.1/cureus-0016-00000065847-i02.jpg | Kayser-Fleischer ring in a boy with Wilson disease (Figure 2) | Photograph: Cureus 2024;16(7):e65847, CC BY 4.0, via PMC | 264d114cf3b51762c1d50bff32c51be6255571638b95f2bbfd96b5f8d867a350 | after `b-cle-wilson`: The eye sign to ask for on a slit lamp |
