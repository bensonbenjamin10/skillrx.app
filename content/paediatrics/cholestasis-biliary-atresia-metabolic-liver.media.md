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
