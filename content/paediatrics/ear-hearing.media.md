# Media plan: The deaf child and the injured ear: screen by 1 month, treat by 6

- `h-hea-find`: none. The 1-3-6 path is an algorithm; no pictures in this set.
- `h-hea-what`: none. Conductive against sensorineural, syndromes and help are tables.
- `h-hea-look`: none. Malformations and foreign bodies are tables.
- `h-hea-inner`: none. Vertigo and trauma are tables, with one case.

## Coverage map

- General evaluation of the ear (676): `b-hea-exam`, `b-hea-fb`, `b-hea-type`
- Hearing loss (677): `b-hea-why` to `b-hea-india`
- Malformations (678): `b-hea-malf`
- Inner ear and bony labyrinth (682): `b-hea-vert`, `b-hea-mening`, `b-hea-sudden`
- Trauma (683): `b-hea-trauma`, `b-hea-case`
- Tumours (684): `b-hea-tum`
- Left to other notes: otitis media, otitis externa, mastoiditis, grommets (uri-otitis-tonsil-sinus); tests by age in a late talker (autism-adhd-learning); CMV treatment (torch-congenital-infections)
- Left out: otosclerosis and osteopetrosis (rare in children); surgical detail
- Added at review: hearing milestones (676) `b-hea-mile`

## Verify

Confirmed while building:
- 1-3-6 and the risk table: follow-up by 9 months, or 3 months for CMV, ECMO, meningitis and head injury (JCIH 2019 Table 1, Minnesota health department copy, read).
- OAE before discharge, repeat at one and a half months (IAP STG 2022, high-risk neonate). BERA for NICU babies agrees with `b-nbx-screen`.
- Cochlear implant cover to 6 years, screening of newborns before discharge (RBSK 2.0, 2026, nhm.gov.in, read). ADIP: Rs 7 lakh at 1 to 5 years, Rs 6 lakh at 5 to 18 years for acquired loss, income limits, 3 to 6 months of aid trial (ADIP guidelines and AYJNISHD leaflet, read).
- WHO grades 20, 35, 50, 65 dB (PMC13600491). CMV test before 21 days (PMC13797396). Pneumococcal vaccine at least 2 weeks before an implant (PMC9484809); PPSV23 8 weeks after PCV agrees with `nephrotic`.
- Traumatic holes: up to 80% heal (PMC11455639). Knocks and wide aqueduct (PMC10961693). Long QT (PMC12590302). m.1555A>G (PMC13752603).
- OTOF gene therapy approved by the FDA, April 2026 (fda.gov press announcement, found by search, page not opened).
- Sudden deafness dose agrees with the medicine note smelltaste-hearing-ssnhl; 1 mg/kg, at most 60 mg (PMC13757513).

Reviewer (26 Dec 2026):
- Confirmed: birth prevalence, India 0.3 to 5.6 and elsewhere up to 6 per 1,000 (PMC13297380, PMC13636402). Implanted bone conduction aid from 5 years (PMC11008936). Rib cartilage ear reconstruction from 6 years (PMC13324161). Moulding best within 3 to 6 weeks (PMC13253182, PMC12662013). Torn drum: 80% heal, chronic after 3 months (PMC12843450). Cochlea turns to bone within weeks (PMC13643011, PMC11983006). CSF leak mostly stops in about a week (PMC10618031). Delayed facial palsy does better (PMC13863330). OTOF gene therapy approved in the USA, April 2026 (PMC13818111).
- Corrected: the algorithm asked for CMV PCR "if under 21 days old" only after a failed test at 6 weeks, which is too late. It is now sent at the first failed test.
- Corrected: "a full test by 9 months" for every risk, to 3 months for the risks marked so (CMV, ECMO, meningitis). Oil or lignocaine for an insect only if the drum is whole.
- Added: what a hearing child does by age, visual reinforcement audiometry, Mondini and Michel ears, positional vertigo.
- UNCHECKED: profound 80 to 94 dB (WHO grades). Conductive loss at most about 60 dB. Reconstruction as late as 10 years. Audiogram 6 to 8 weeks after a torn drum. Haematoma drained within a day or two. Hearing milestones by age. All standard teaching.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-hea-eva | https://pmc-oa-opendata.s3.amazonaws.com/PMC8542699.1/fneur-12-717035-g0001.jpg | Enlarged vestibular aqueducts on CT and MRI (Figure 1) | CT and MRI: Front Neurol 2021;12:717035, CC BY 4.0, via PMC | 8c0acdd5a748b4585837e74e0c33f78b52df1e87f46b2b40993cd11c47c28e72 | after `b-hea-synd`: Recognise enlarged vestibular aqueducts |
| paed-hea-microtia | https://pmc-oa-opendata.s3.amazonaws.com/PMC13250337.1/rjag448f4.jpg | Microtia with an open ear canal in an infant (Figure 4) | Photograph: J Surg Case Rep 2026;2026(6):rjag448, CC BY 4.0, via PMC | a9a8a28f92c4759895f65a4ab76d943291d7501bf4db8752d78c507997c2d9e9 | after `b-hea-malf`: Recognise microtia and check the canal |
| paed-hea-clay | https://pmc-oa-opendata.s3.amazonaws.com/PMC11207020.1/pediatrrep-16-00042-g001.jpg | Modelling clay in the ear canal on otoscopy (Figure 1) | Otoscopy photograph: Pediatr Rep 2024;16(2):504-518, CC BY 4.0, via PMC | c199d029ebcbefa20370df88e61f0410cdbfb12c488ece76ac342b12543b06ae | after `b-hea-fb`: Recognise a foreign body and avoid washing |
| paed-hea-cholesteatoma | https://pmc-oa-opendata.s3.amazonaws.com/PMC12439742.1/cureus-0017-00000090298-i02.jpg | Congenital cholesteatoma behind an intact eardrum (Figure 2) | Otoscopy photograph: Cureus 2025;17(8):e90298, CC BY 4.0, via PMC | 063a767bd421f2013ea27b5905fa38e588de3cb681e1bfb1c016b8b3145f32f4 | after `b-hea-tum`: Recognise a white mass behind the drum |
