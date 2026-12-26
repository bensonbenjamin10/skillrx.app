# Media plan: The jaundiced child: viral hepatitis, drug injury and acute liver failure

- `h-hal-jaund`: none. Viruses and mimics are tables; no picture in this set.
- `h-hal-alf`: none. Grades and care are tables, the first hours an algorithm; no picture in this set.
- `h-hal-drug`: none. The antidote regimen is a table; no picture in this set.
- `h-hal-prev`: none. The baby and the phases are tables; no picture in this set.

## Coverage map

- 406 Viral hepatitis: `b-hal-typical` to `b-hal-care`, `b-hal-baby` to `b-hal-hav`
- 412 Acute hepatic failure: `b-hal-def` to `b-hal-progn`
- 411 Drug and toxin injury: `b-hal-para` to `b-hal-dili`
- 410 Autoimmune hepatitis: `b-hal-aih`, `b-hal-case`
- 407 Liver abscess: `b-hal-abscess`
- 403 Manifestations of liver disease: `b-hal-chronic`, `b-hal-he`; ascites, varices and itching belong to the notes on portal hypertension and cholestasis
- Left out: interferon doses, hepatitis G, rare metabolic liver failure in detail

## Verify

Confirmed while building:
- IAP STG 2022 viral hepatitis read: chronic risk by age, HBIG 0.5 mL within 12 h, testing from 9 months, hepatitis C at 18 months, 25 to 50% clearing. IAP STG 2022 paracetamol read: 140 mg/kg, two-stage acetylcysteine, dilution, 110 kg ceiling, stopping rules, poison centre number.
- Indian consensus 2013 read (indianpediatrics.net): definition, vitamin K 5 to 10 mg at most 1 mg/min, plasma 15 to 20 mL/kg, glucose 4 to 6 mg/kg/min, mannitol, acetylcysteine 100 mg/kg/day, INR above 4, Wilson clues, prognosis about 60%. The same group's 2024 update (Hepatol Int 2024;18:1343) exists; only its abstract page could be opened.
- No gain from acetylcysteine in children without paracetamol: PMC7122201, PMC9796044. Ammonia 150: PMC8849201.
- WHO 2024 hepatitis B: PMC11462912 and WHO fact sheet. Entecavir 0.015 mg/kg, at most 0.5 mg: PMC12909504. Sofosbuvir with velpatasvir by weight: PMC10789568. Prednisolone and azathioprine: PMC12421125.
- Liver abscess agrees with `bact-other-dysentery-cholera`; TB drug rules with the medicine note.

Reviewer (26 Dec 2026):
- Confirmed: acetylcysteine 200 mg/kg over 4 h then 100 mg/kg over 16 h, volumes, 110 kg ceiling, stopping rules and helpline (IAP STG 111, read again). Sodium 145 to 150 (PMC7102106, PMC8578785); the 2013 Indian consensus says 145 to 155, and the table now says so. INR above 4 for listing, vitamin K, plasma, glucose, mannitol, 60% recovery (2013 consensus, read again). Immunoglobulin 0.1 mL/kg (PMC8631741). Tenofovir 300 mg from 35 kg, entecavir (PMC13430407). WHO 2024 from 12 years with DNA above 2,000 IU/mL (PMC12402858). Prednisolone and azathioprine (PMC12421125). Wilson index 11 and plasma exchange (PMC11846769).
- Corrected: references dated "2013, updated 2024" -> 2013 only, since every figure comes from 2013; the note tells the reader an update exists. Acetylcysteine reactions: "flushing and wheeze: stop" -> flushing or itch slow the drip, wheeze, swelling or low pressure stop it for an hour (IAP). Weak immunity after hepatitis A contact: immunoglobulin alone -> vaccine and immunoglobulin (PMC8631741). Liver failure definition now carries the 8-week limit.
- Added: no proven benefit of lactulose; paracetamol 1 g maximum a dose; IAP 90 mg/kg a day; nomogram for a single timed dose only.
- UNCHECKED: the 2024 ISPGHAN update (PMID 39212863), abstract only: check sodium, listing and acetylcysteine without paracetamol against its full text. Incubation times; carnitine in valproate injury (dose left out); school after a week; pyogenic abscess 4 to 6 weeks and ceftriaxone 100 mg/kg/day in children. An ISPGHAN autoimmune hepatitis guideline (2025, PMID 41264209) exists and was not read.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-paracetamol-napqi | https://pmc-oa-opendata.s3.amazonaws.com/PMC9879315.1/nihms-1866665-f0001.jpg | How a normal dose and an overdose of paracetamol are handled by the liver (Figure 1) | Diagram: Livers 2023;3(1):33-53, CC BY 4.0, via PMC | f1af3b2c1bada3194c3534f053f1dcd3f50182ce1d5e75960dbaf335699ec9b1 | after `b-hal-para`: Why the liver fails, and why glutathione matters |
| paed-autoimmune-hepatitis-biopsy | https://pmc-oa-opendata.s3.amazonaws.com/PMC10885090.1/pediatrrep-16-00011-g001.jpg | Liver biopsy with interface hepatitis and plasma cells in autoimmune hepatitis (Figure 1) | Histology: Pediatr Rep 2024;16(1):110-3, CC BY 4.0, via PMC | ac9880f5228d36a134bb7fcf060df514262f59251b266c653c1b067526355f53 | after `b-hal-aih`: What the report means by interface hepatitis |
| paed-liver-abscess-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12975233.1/medi-105-e47847-g002.jpg | CT of a multilocular Klebsiella pneumoniae liver abscess in a girl (Figure 2) | CT: Medicine (Baltimore) 2026;105(10):e47847, CC BY 4.0, via PMC | 67a1fc24bb08c49a47e3857eb4eadc879377dc9bec9a665bb6d48a232326392a | after `b-hal-abscess`: A pyogenic abscess is often a cluster of pockets |
