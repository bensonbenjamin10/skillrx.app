# Media plan: Genetics at the bedside: the family tree, the unusual face, the right test

- `h-gbd-family`: none. The inheritance patterns are a table; no picture needed.
- `h-gbd-look`: none. Faces of children are not used; the signs are described in words.
- `h-gbd-path`: none. The syndromes are tables of findings and checks; no faces.
- `h-gbd-test`: none. Tests are a table and the choice is an algorithm.

## Coverage map

- Genetics in paediatric medicine (95): `b-gbd-why`, `b-gbd-treat`, `b-gbd-dying`
- Principles of human genetics (96): `b-gbd-odd`, `b-gbd-tests`, `b-gbd-vus`
- Patterns of transmission (97): `b-gbd-patterns`, `b-gbd-twothirds`, `b-gbd-odd`, `b-gbd-nohistory`, `b-gbd-cousins`
- Integration into practice (98): `b-gbd-steps`, `b-gbd-counsel`, `b-gbd-vus`, `b-gbd-india`
- Dysmorphology, sequences (100): `b-gbd-terms` to `b-gbd-case`
- Signalling pathway disorders (101): `b-gbd-pathwhy`, `b-gbd-signal`, `b-gbd-achon`
- Chromatin regulatory disorders (102): `b-gbd-chrom`
- Genetics of common disorders (103): `b-gbd-common`, `b-gbd-poly`
- Left out: trisomies, Turner, Klinefelter, fragile X detail (gdd-id-down-syndrome); enzyme defects (iem notes); neurofibromatosis and tuberous sclerosis detail (neurocut-movement-demyel in PLAN.md); vosoritide and other named gene therapies (cost and Indian approval not checked)

## Verify

Confirmed while building:
- Three or more minor anomalies: major defect in 19.6% (PubMed 3559800) and 10.1% (PubMed 10229046).
- Exome or genome strongly recommended as first or second test: ACMG 2021 abstract (PubMed 34211152). Exome yield 20 to 40% (PMC13545448). Microarray 15 to 20% against 3% for a karyotype (PMC13624882).
- PTPN11 in 40 to 50% of Noonan syndrome (PMC13666271); bleeding disorders and heart disease (PMC13630433).
- Achondroplasia: about 80% new changes, FGFR3 G380R (PMC13511201); sleep study and imaging at diagnosis, no unsupported sitting (AAP 2020 text read).
- Most major defects recur in 1 in 20 to 1 in 30 (PMC5282823). Cleft lip and palate, siblings 4%, after two affected 10% (Handbook of Genetic Counseling).
- Beckwith-Wiedemann ultrasound every 3 months to 7 years (PMC10969059; agrees with solid-wilms-neuroblastoma-rb).
- First cousins 2 to 3 points above 3%: same as the obstetrics notes. Rs 50 lakh: same as iem-approach-aminoacid.

Reviewer (26 Dec 2026):
- Confirmed: 1% after a new change is the usual quote (PMC11430005, PMC13781132; 1 to 2% in PMC13474967). About 10% of 22q11 deletions inherited (PMC10542185). NIPBL, NSD1 and CREBBP links (PMC6778823, PMC7705408).
- Corrected: neural tube defect in the next child, "a few in 100" to about 4%, 10% if two are affected (PMC13288591). Mosaic row now says Duchenne is higher, about 7% for a son (PMC11735244). "Trio-style testing" of a couple to exome testing of both parents.
- Added: `b-gbd-hardy` (carrier rate from disease rate; sum re-worked: 2/3 x 1/50 x 1/4 = 1/300). `b-gbd-prenatal` (CVS from 11 weeks, amniocentesis from 15: PMC13408827, PMC13704424).
- UNCHECKED (standard teaching): the other gene to syndrome pairs; blood tube types and 2 to 3 mL of blood; NIPT from 10 weeks; CVS upper limit of 14 weeks.
- Folic acid 5 mg a day agrees with preconc-preconception-care and fetus-growth-intervention.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-gbd-xlinked | https://pmc-oa-opendata.s3.amazonaws.com/PMC12266215.1/gr2.jpg | X-linked dominant and X-linked recessive inheritance (Figure 2) | Diagram: Indian Pacing Electrophysiol J 2025;25(3):177-184, CC BY 4.0, via PMC | a5b31cbd9b053093319f115d500fc864310cd3ece4986f2ba5fcc751e89412e4 | after `b-gbd-patterns`: Tell X-linked patterns apart from the family tree |
| paed-gbd-autosomal | https://pmc-oa-opendata.s3.amazonaws.com/PMC12266215.1/gr1.jpg | Autosomal dominant and autosomal recessive inheritance (Figure 1) | Diagram: Indian Pacing Electrophysiol J 2025;25(3):177-184, CC BY 4.0, via PMC | fff428e6646476ca45a211ce88fdbfdfd1c4b25fde4fa8b085c904343b71f1d5 | after `b-gbd-cousins`: Explain 1 in 2 and 1 in 4 risks to a couple |
| paed-gbd-mito | https://pmc-oa-opendata.s3.amazonaws.com/PMC12266215.1/gr3.jpg | Mitochondrial inheritance through the maternal line (Figure 3) | Diagram: Indian Pacing Electrophysiol J 2025;25(3):177-184, CC BY 4.0, via PMC | 89cd1ce7dec75b6831fddd0b7eeeb6a1dfd3d9849c1ea165b5df27375c746632 | after `b-gbd-odd`: Recognise maternal inheritance on a tree |
