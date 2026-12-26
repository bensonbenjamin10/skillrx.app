# Media plan: Colds, ears, throats and sinuses: who needs an antibiotic?

- `h-uri-nose`: none. No pictures in this set.
- `h-uri-ear`: none. An eardrum photograph set (normal, bulging, effusion) would help later.
- `h-uri-throat`: none. Score and doses are tables.
- `h-uri-sinus`: none. No picture of an identifiable child.

## Coverage map

- Common cold (428): `b-uri-cold` to `b-uri-syrup`
- Influenza (305) and adenovirus (309): `b-uri-flu`, `b-uri-osel`. Brief: vaccine in `b-uri-tubes`
- Congenital and acquired nose disorders, polyps (425, 426, 427): `b-uri-noses`. Brief
- Otitis media (680): `b-uri-aom` to `b-uri-tubes`; chronic suppurative form in `b-uri-ears` only
- Otitis externa (679): `b-uri-oe`. Mastoiditis (681): `b-uri-mast`, `b-uri-aomcomp`, `b-uri-mastc`
- Tonsils and adenoids (431): `b-uri-throatwhy` to `b-uri-tonsilp`
- Sinusitis (429): `b-uri-sinusdx` to `b-uri-chronic`
- Left out: diphtheria, epiglottitis, croup, Kawasaki disease and rheumatic fever beyond a line (their own notes); middle-ear surgery (ENT)

## Verify

Confirmed while building:
- Otitis media age rules, drugs, maximum doses, tubes: IAP STG 2022 read, flowchart included. IAP prints amoxicillin 40 to 50 mg/kg/day; AAP prints 80 to 90, 2 g a dose, and the durations (AAP EQIPP flowchart 2021 read). Both are shown.
- IAP prints cefdinir "114 mg/kg" and clavulanate "3.2 mg/kg" for a 14:1 ratio: misprints or a mismatch, not used. Clavulanate 6.4 mg/kg/day is from AAP.
- Sinusitis patterns, 45 and 90 mg/kg/day, 10 days, no X-ray, 90 days for chronic: IAP STG 2022.
- McIsaac score, drug table, benzathine 27 kg line, virus share: IAP STG 2022. Tonsillectomy thresholds: PMC10597714 (IAP prints "more than six" and five in two years).
- Oseltamivir: IAP STG 2022 influenza; 3 mg/kg and weight bands PMC11608092.
- Glue ear: 3 months, no steroid, antibiotic or antihistamine: PMC13201238; RCH Melbourne page. Mastoiditis signs: RCH; ceftriaxone with clindamycin or metronidazole: PMC9443014.
- Otitis externa: HSE Ireland 2026; ciprofloxacin with dexamethasone 4 drops twice a day, Nationwide Children's sheet.
- Cough syrup advice, not under 2 years and generally not recommended under 5: MoHFW advisory as reported by Akashvani, 4 October 2025.

Reviewer (26 Dec 2026):
- Confirmed: IAP otitis media, throat and sinusitis tables and flowcharts read again, pictures included. Throat drugs, doses, 27 kg line and courses agree with `rhd-arf-endocarditis`.
- Confirmed: penicillin within 9 days (PMC12868392). Penicillin V 500 mg twice a day for teenagers is an IAP option.
- Corrected: mastoiditis ceftriaxone "100 mg/kg/day, at most 4 g" to "50 mg/kg every 12 hours, at most 2 g a dose" (CHOP pathway, spread into the skull; same daily total). PMC13471676 gives 50 to 100 mg/kg/day for mastoiditis.
- Corrected: otitis media ceftriaxone maximum "IAP 1 g, AAP 2 g" to "1 g a day (IAP)"; no AAP maximum of 2 g was found. The answer to the otitis question no longer suggests that IAP advises the high dose.
- Confirmed: ceftriaxone with clindamycin or vancomycin in orbital infection (PMC12296823); vancomycin, a third-generation cephalosporin, with or without metronidazole (PMC11349143). Metronidazole line added.
- Added: complications of otitis media (`b-uri-aomcomp`); bleeding and pain relief after tonsillectomy (`b-uri-tonsilop`; 24-hour split, no codeine, no routine antibiotics: AAO-HNS 2019 summary in AFP).
- UNCHECKED (standard teaching): paracetamol maximum 1 g a dose; honey dose; ages when the sinuses form; secondary tonsil bleeding around days 5 to 10; Gradenigo triad.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Paracetamol at most 1 g a dose: Perth Children's Hospital monograph.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-eardrums-aom-ome-normal | in library | Tympanic membrane images: acute otitis media, otitis media with effusion and a normal drum (Figure 1) | Survey images: Eur J Gen Pract 2026;32(1):2726138, CC BY 4.0, via PMC | 64b29393b8835d63a8034a4d056c5c09b3473eb11a366bcce5f3e373d5bdbce9 | after `b-uri-aom`: Bulging is the sign that decides |
| paed-orbital-subperiosteal-abscess-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13793451.1/12348_2026_639_Fig1_HTML.webp | CT: large orbital subperiosteal abscess from sinusitis in a child (Fig. 1) | CT: J Ophthalmic Inflamm Infect 2026;16(1):73, CC BY 4.0, via PMC | b623ca0408d4d3aba5f5f174e07688b323fd26781859957f3bcb7c4ef11808dc | after `b-uri-orbit`: Pus between sinus and eye: the abscess that threatens sight |
