# Media plan: Uncommon bacteria in children: when to think of them and what to give

- `h-brr-water`: none. Clues and drugs are tables.
- `h-brr-body`: none. Clues and drugs are tables.
- `h-brr-skin`: none. No picture of a child's skin or genitalia in this set.

## Coverage map

- Pseudomonas, Burkholderia, Stenotrophomonas (251), Aeromonas and Plesiomonas (250): `b-brr-gneg`, `b-brr-doses`
- Listeria (234), Actinomyces (235), Nocardia (236): `b-brr-pos`, `b-brr-acid`, `b-brr-lung`
- Moraxella (242), tularaemia (252), Legionella (254), Bartonella (255), other anaerobes (259): `b-brr-chest`
- Gonococcus (238), chancroid (241): `b-brr-sti`, `b-brr-india`
- Hansen disease (262): `b-brr-lep`, `b-brr-mdt`, `b-brr-react`
- Left out: Pseudomonas in cystic fibrosis (its own note); leprosy reactions in full; tetanus, botulism and C. difficile (other notes)

## Verify

Confirmed while building:
- Leprosy classes, three drugs for all from 1 April 2025, child doses, notifiable: DGHS NLEP page read (dghs.mohfw.gov.in/nlep.php).
- Melioidosis doses, maxima and lengths: PMC9863960; ceftazidime and meropenem in India: PMC7991756.
- Gonococcus doses in children up to 45 kg and above: CDC 2021 page read. Newborn dose matches our medicine note. Chancroid without sexual contact: CDC page read.
- Azithromycin in cat scratch: PMC13850887. Nocardia trimethoprim 10 to 15 mg/kg/day: PMC13885963. Actinomyces 2 to 6 weeks then 6 to 12 months: PMC11899630. Lemierre 3 to 6 weeks: PMC13219549. Tularaemia gentamicin: PMC13024352, PMC12499366 (CDC 2025).
- Pseudomonas doses match our cystic fibrosis and fever notes. Legionella picture: IAP STG 2022 chapter 49 read.

Reviewer (26 Dec 2026):
- Confirmed: chancroid in a child, azithromycin 20 mg/kg (max 1 g) once or ceftriaxone 50 mg/kg IM (max 250 mg) once (5-Minute Pediatric Consult page read). Listeria 14 days for blood, 21 for meningitis: PMC13414594. POCSO section 19(1): text of the Act read. Azithromycin 10 mg/kg, max 500 mg, is the usual limit for atypical pneumonia (UC Davis guide) and 500 mg is the adult Legionella dose (Bugs and Drugs).
- Corrected: tularaemia gentamicin 5 to 6 to 5 to 7.5 mg/kg once a day, ciprofloxacin added (CDC page, 2025). Chancroid ceftriaxone given its dose. Legionella course length added.
- Added: `b-brr-types` (leprosy reactions; steroid dose as in our medicine leprosy note), over 45 kg gonococcus line, Parinaud syndrome, early newborn listeriosis, card c-brr-12.
- UNCHECKED: no source gives a Legionella-specific azithromycin maximum in children; Aeromonas drug choice (standard teaching); prednisolone limit of 40 mg in a child (adult starting dose). Penicillin dose for Actinomyces stays left out.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Legionella: azithromycin 10 mg/kg, at most 500 mg a dose: Perth Children's Hospital monograph, which lists Legionella. Leprosy reaction: 1 mg/kg/day at most in a child, adult start 40 mg: National Leprosy Eradication Programme DPMR guideline.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-ecthyma-gangrenosum | https://pmc-oa-opendata.s3.amazonaws.com/PMC11814207.1/fped-13-1449357-g001.jpg | Ecthyma gangrenosum on a child's hand in Pseudomonas septicaemia (Figure 1) | Photo: Front Pediatr 2025;13:1449357, CC BY 4.0, via PMC | bbb3920f5ca6e39d7e8db42acdb99cf4f5b1471e5a394d36015963888916c02e | after `b-brr-gneg`: A small black sore that means bloodstream infection |
| paed-melioidosis-liver-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12765033.1/cureus-0017-00000098488-i02.jpg | Contrast CT: multiple liver abscesses in childhood melioidosis (Figure 2) | CT: Cureus 2025;17(12):e98488, CC BY 4.0, via PMC | 1562275370c18efb8598215387aa5b45e06736f04f6f8a8c9ee2a0174ba63e32 | after `b-brr-doses`: Multiple abscesses as the clue to melioidosis |
| paed-nocardia-acid-fast | https://pmc-oa-opendata.s3.amazonaws.com/PMC10896460.1/cureus-0016-00000053035-i04.jpg | Nocardia in sputum, modified acid-fast stain (Figure 4) | Smear: Cureus 2024;16(1):e53035, CC BY 4.0, via PMC | 96524ecf758ef28e78690c48a4f83d924e3683be97ac4d8365e7a6fa5f7189d5 | after `b-brr-acid`: Tells Nocardia from Actinomyces |
| paed-child-leprosy-nerve | https://pmc-oa-opendata.s3.amazonaws.com/PMC13651317.1/ajtmh.26-0211f1.webp | Leprosy in a child: pale numb patch and enlarged radial cutaneous nerve (Figure 1) | Photo: Am J Trop Med Hyg 2026;115(4):655-656, CC BY 4.0, via PMC | 218fb7621f1d6bfc635a203dd92cf4350b7c195ceeba0c7da133d09ac615c941 | after `b-brr-lep`: Patch and thick nerve in one picture |
