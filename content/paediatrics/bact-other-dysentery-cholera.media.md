# Media plan: Dysentery, cholera and other gut germs: Shigella, E. coli, amoeba, Giardia, C. difficile

- `h-dyc-blood`: none. Germ clues and doses are tables, and the first 48 hours is an algorithm.
- `h-dyc-water`: none. Treatment steps are a table.
- `h-dyc-para`: none. A stool micrograph would help later; none was sourced in this set.
- `h-dyc-late`: none. Severity and doses are a table.

## Coverage map

- Shigella (245): `b-dyc-def` to `b-dyc-steps`, `b-dyc-case`
- Escherichia coli (246): `b-dyc-ecoli`, `b-dyc-stec`, `b-dyc-huspearl`
- Cholera (247): `b-dyc-chol`, `b-dyc-cholrx`, `b-dyc-india`
- Campylobacter (248) and Yersinia (249): `b-dyc-who`, `b-dyc-camp`
- Amebiasis (327): `b-dyc-amoeba`, `b-dyc-amrx`, `b-dyc-liver`
- Giardiasis and balantidiasis (328); Cryptosporidium, Cystoisospora, Cyclospora, microsporidia (329): `b-dyc-prot`
- Clostridioides difficile (258): `b-dyc-cdi`, `b-dyc-cdirx`
- Left out: ORS mixing and plans A and B (the diarrhoea note); Salmonella (its own note); full care of HUS (kidney notes)

## Verify

Confirmed while building:
- Dysentery and cholera doses and maxima are the same as in `age-dehydration-ors-zinc`. IAP STG 2022 chapters 118 and 20 read: definition, 1 to 4 years, amoebae 3 to 7%, course, differentials, metronidazole for amoebic colitis.
- ETEC and Campylobacter azithromycin 10 mg/kg, at most 500 mg, 3 days: PMC13700855. HUS in about 15% of STEC infections: PMC13270685, PMC12953460.
- C. difficile: vancomycin and metronidazole doses and maxima PMC12864081, PMC13776908; fidaxomicin from 6 months PMC9514785; no testing at 12 months or under, IDSA 2017 page read.
- Nitazoxanide by age, Giardia doses, co-trimoxazole 5 mg/kg twice daily for 10 days in Cystoisospora: clinicalinfo.hiv.gov paediatric pages read.
- Metronidazole 30 to 50 mg/kg/day in children: PMC6326239. Diloxanide 20 mg/kg/day: PMC13720626. Yersinia and deferoxamine: PMC12114158.
- Cholera vaccine 2 doses for special situations: IAP-ACVIP 2025 figure read.

Reviewer (26 Dec 2026):
- Agrees with `age-dehydration-ors-zinc` line by line for dysentery, cholera, amoebic colitis and zinc. SAM with cholera agrees with our malnutrition note.
- Confirmed: Cyclospora co-trimoxazole, trimethoprim 8 to 10 mg/kg/day in 2 doses for 7 to 10 days (CDC page); 160 mg a dose is the CDC adult dose, used as the ceiling. Paromomycin 25 to 35 mg/kg/day for 7 days: PMC13286190, PMC6055529. Cholera vaccine 2 doses at least 14 days apart from 1 year: PMC9759785. Yersinia third-generation cephalosporin: PMC7044152.
- Corrected: Balantidium metronidazole "as for amoebic colitis" (30 mg/kg/day) to 35 to 50 mg/kg/day in 3 doses for 5 days, with tetracycline from 8 years (CDC page; the 750 mg limit is the adult dose). "First choice for blood" reworded.
- Added: `b-dyc-lab` (stool tests), malnutrition line in `b-dyc-cholrx`, card c-dyc-16.
- Confirmed: fulminant C. difficile, vancomycin 10 mg/kg max 500 mg, IV metronidazole 10 mg/kg max 500 mg (IDSA/SHEA 2017 table read).
- UNCHECKED: Yersinia ceftriaxone dose; when to drain an amoebic abscess; Shigella species order and quinolone resistance in India; oocyst sizes and culture media (standard teaching).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-cholera-toxin | https://pmc-oa-opendata.s3.amazonaws.com/PMC7711912.1/vaccines-08-00606-g001.jpg | Cholera toxin mechanism of action in the gut cell (Figure 1) | Diagram: Vaccines (Basel) 2020;8(4):606, CC BY 4.0, via PMC | 894cda3df325965e5e961af8c32c19db19d1c8cfef8c47f8c3aa5837eb481400 | after `b-dyc-chol`: Explains painless rice-water stool without blood |
| paed-cryptosporidium-oocyst | https://pmc-oa-opendata.s3.amazonaws.com/PMC9293268.1/cureus-0014-00000026927-i05.jpg | Cryptosporidium oocysts on modified Ziehl-Neelsen stain (Figure 5) | Smear: Cureus 2022;14(7):e26927, CC BY 3.0, via PMC | 103e6f6694d4af13433904d7f266e2a52dcc49972ae7fb3741dce8e9b3b03c1f | after `b-dyc-prot`: Ask for the special stain |
| paed-amoebic-liver-abscess-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12554546.1/fped-13-1634486-g002.jpg | CT: amoebic liver abscess in the right lobe in a young child (Figure 2) | CT: Front Pediatr 2025;13:1634486, CC BY 4.0, via PMC | 89d03d784b72743668752b4cff7ad374ef2b6dc2d9a879b9b2f3f3ba5b26fb75 | after `b-dyc-liver`: What a single right-lobe abscess looks like in a child |
| paed-cdiff-pseudomembranes | in library | Colonoscopy: pseudomembranes in C. difficile colitis (Figure 3) | Endoscopy: Cureus 2023;15(1):e34285, CC BY 4.0, via PMC | 55cbf45be7ef74fb30b9c4d95d266e7427991dbebff626822da4d24819f73bad | after `b-dyc-cdi`: What the toxin does to the bowel |
