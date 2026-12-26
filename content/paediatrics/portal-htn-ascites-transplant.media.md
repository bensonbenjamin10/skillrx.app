# Media plan: The child with a big spleen or a swollen belly: portal hypertension, ascites and liver transplant

- `h-pha-find`: none. Levels of block and EHPVO problems are tables; no picture in this set.
- `h-pha-bleed`: none. First hours and prevention are tables; no picture in this set.
- `h-pha-asc`: none. The tap is an algorithm with tables; no picture in this set.
- `h-pha-tx`: none. Referral and later clinic problems are tables; no picture in this set.

## Coverage map

- 415 Portal hypertension and varices: `b-pha-what` to `b-pha-ehpvo`, `b-pha-acute` to `b-pha-rebleed`
- 418 Ascites: `b-pha-algo`, `b-pha-tap`, `b-pha-saag`, `b-pha-ascrx`, `b-pha-sbpprev`
- 419 Peritonitis: `b-pha-perit`
- 416 Liver transplantation: `b-pha-when`, `b-pha-score`, `b-pha-vax`, `b-pha-late`
- 417 Peritoneal malformations: `b-pha-wall`, and chylous ascites in `b-pha-saag`
- 420 Epigastric hernia: `b-pha-wall`
- Left out: cause-by-cause care of cirrhosis (`cholestasis-biliary-atresia-metabolic-liver`, `hepatitis-alf`); drug-by-drug immunosuppression after transplant (the unit's plan)

## Verify

Confirmed while building:
- APSPGHAN 2026 (PMC12816376): high-risk varices, banding before propranolol from 10 kg, endoscopy times, plasma not routine, 5 to 7 days of antibiotic in cirrhosis, octreotide ceilings, meso-Rex preferred when anatomy allows.
- ISPGHAN ascites synopsis 2021: SAAG, 250 neutrophils, sodium 2 mmol/kg/day, diuretic doses and ceilings, weight targets, drain up to 200 mL/kg with albumin 1 g/kg, cefotaxime for 5 days, norfloxacin 5 to 7.5 mg/kg/day; albumin in SBP is adult data.
- Propranolol 1 mg/kg/day raised to a 25% fall in pulse, trial ceiling 5 mg/kg/day: propranolol review in children with portal hypertension.
- Lactulose 0.3 to 0.4 mL/kg: PMC11278264. Chylous fluid above 200 mg/dL: PMC12078024.
- Live vaccines at least 4 weeks before transplant, MMR and varicella possible from 6 months: PMC13646023. The note keeps varicella from 9 months (the usual label).
- South Indian series, 80.6% decompensated and 62.2% malnourished: PMC13741526 (one tertiary centre).
- Agrees with `ibd-gi-bleed-pancreatitis` and DOSES.md: octreotide, ceftriaxone, haemoglobin 7 to 9, cefotaxime at most 2 g.

Reviewer (26 Dec 2026):
- Confirmed: propranolol 320 mg, 160 mg with ascites (PMC11827405, PMC12035452, adult figures); norfloxacin 400 mg (PMC8725452, adult); lactulose 30 mL a dose (PMC11894390, adult); repeat tap at 48 hours and fluid glucose under 50 mg/dL (University of Washington cirrhosis course); endoscopy at 9 to 12 months after Kasai, banding every 2 to 4 weeks, octreotide limits (PMC12816376); diuretics, albumin and norfloxacin (ISPGHAN 2021).
- Corrected: peritoneal dialysis fluid "half or more" to "more than half" neutrophils (PMC11815527). PELD: creatinine added in the 2023 US version (PMC12922923).
- Added: gradient of 5 and 10 to 12 mmHg (PMC13566686, PMC10546370); `b-pha-fam`, results, reasons not to transplant and lung artery pressure (PMC11612893, PMC13039249).
- UNCHECKED: epigastric hernia and peritoneal bands, Doppler-first rule after transplant, 130 to 150% energy, list of reasons not to transplant other than lung pressure. EASL 2018 and Baveno VI not reopened.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-ascites-abdominal-veins | https://pmc-oa-opendata.s3.amazonaws.com/PMC13490714.1/CCR3-14-e73343-g001.webp | Swollen abdomen with visible veins in a one-year-old with chronic liver disease (Figure 1) | Photograph: Clin Case Rep 2026;14(8):e73343, CC BY 4.0, via PMC | dca1720d69ad2533fc55c27f212035e904f094bd447f776ff2acbae04fd845de | after `b-pha-what`: The belly of late portal hypertension at a glance |
| paed-cavernoma-venography | https://pmc-oa-opendata.s3.amazonaws.com/PMC12119733.1/247_2025_6218_Fig1_HTML.jpg | Venography of a cavernoma in a boy with extrahepatic portal vein obstruction (Figure 1) | Venography: Pediatr Radiol 2025;55(6):1308-12, CC BY 4.0, via PMC | 6eb95dc2976065eec9b2d6340035465302e9bbfb58a551e819e91686ad20a90c | after `b-pha-ehpvo`: What a cavernoma is, and why the branches in the liver matter |
| paed-varices-grade2 | in library | Endoscopy showing grade 2 varices in the lower third of the oesophagus (Figure 1) | Endoscopy: JPGN Rep 2026 (online ahead of print), doi 10.1002/jpr3.70315, CC BY 4.0, via PMC | b1e862c55776218725e076e85ebeecefd36f147b170ab9974cadcb6abaab4412 | after `b-pha-prev`: What is graded before banding is decided |
