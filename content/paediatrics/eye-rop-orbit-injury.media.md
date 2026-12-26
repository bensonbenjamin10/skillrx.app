# Media plan: Eyes at risk: retinopathy of prematurity, glaucoma, the swollen orbit and eye injury

- `h-ero-ropsec`: none. Screening dates and treatment groups are tables; no pictures in this set.
- `h-ero-press`: none. Glaucoma cut-offs and disc findings are tables.
- `h-ero-orbit`: none. Preseptal against orbital is a table.
- `h-ero-injury`: none. First steps are an algorithm and a list.

## Coverage map

- Orbital infections (674): `b-ero-cell`, `b-ero-orbrx`, `b-ero-lidx`
- Optic nerve (671): `b-ero-nerve`, `b-ero-nervep`
- Childhood glaucoma (672): `b-ero-glau`, `b-ero-glaudx`, `b-ero-glaurx`
- Orbital abnormalities (673): `b-ero-prop`
- Injuries (675): `b-ero-steps`, `b-ero-wash`, `b-ero-kinds`, `b-ero-pad`
- Retinopathy of prematurity (part of 670, taught here): `b-ero-what` to `b-ero-lost`
- Left to other notes: oxygen targets (nresp-rds-ttn-mas-pphn, nlbw-preterm-feeding-kmc); sinusitis and cavernous sinus thrombosis (uri-otitis-tonsil-sinus); shaking injury (abuse-pocso-violence); orbital tumours in detail (solid-wilms-neuroblastoma-rb)
- Left out: craniosynostosis and other causes of shallow orbits; laser and vitrectomy technique
- Added at review: ROP prevention `b-ero-prevent`; Chandler groups (674) `b-ero-chand`

## Verify

Confirmed while building:
- ROP: who, when, intervals, type 1 and 2, drops, sucrose dose, 40 to 44 weeks, 65 weeks after an injection (IAP STG 2022, read; same table in the AIOS ROP guideline, arc.aios.org, read). Treatment within 48 hours (PMC7001189, AIOS). Agrees with `b-nlbw-rop`.
- Injection doses, ranibizumab approved by DCGI for ROP, bevacizumab off-label, return at 7 to 8 and 12 to 13 weeks (AIOS). IAP 2022 advised bevacizumab only, for zone 1; AIOS is newer and lists both.
- Glaucoma criteria (CGRN, on aao.org). Brimonidine avoided under 6 years or 15 kg; combined surgery in India (PMC13002012).
- Orbital abscess: signs for drainage, age 9, 48 hours (PMC9504785, PMC11507393). Steroid with antibiotics gave no clear gain (PMC13136254). Antibiotic doses follow DOSES.md and `b-uri-orbit`.
- Optic neuritis: Indian practice is 15 or 30 mg/kg for 3 to 5 days (PMC13485076).
- Trapped muscle: surgery within 24 hours best (PMC13290039). Chuna 32% of children's burns (PMC10491055). Carbide guns (PMC13674927). Up to 15% of SNCU preterms (PMC7001189).

Reviewer (26 Dec 2026):
- Confirmed: screening table, drops, sucrose and treatment groups re-read in IAP STG 2022. Methylprednisolone at most 1 g a day (PMC12210090). Wash with at least 1 litre for at least 30 minutes (PMC13315853). Rebleeding most at days 3 to 5 (PMC12904851). CYP1B1 and cousin marriage (PMC13667852, PMC13002012). Metronidazole 10 mg/kg 8-hourly at most 500 mg, and ceftriaxone 50 mg/kg 12-hourly at most 2 g (Vanderbilt children's orbital cellulitis guideline, July 2026, read).
- Corrected: orbital cellulitis total 2 to 3 weeks, to 10 to 14 days, longer if complicated (Vanderbilt 2026; Royal Children's Hospital Melbourne: at least 10 days).
- Corrected: immature retina "every 2 to 3 weeks", to 1 to 2 weeks when vessels end in zone 1 (IAP STG 2022).
- Corrected: co-amoxiclav at most 875 mg a dose added (RCH); cefalexin in 3 or 4 doses.
- Corrected: AIOS guideline "(2026)" to "(posted March 2026)". The PDF prints no year; it cites 2024 work and an approval running to 28 February 2025. It gives laser "ideally within 2 to 3 days"; the note keeps the stricter 48 hours of the Indian operational guidelines (PMC7001189).
- Added: prevention of ROP (saturation 91 to 95%, agrees with `nlbw-preterm-feeding-kmc`) and the Chandler groups.
- UNCHECKED: pH recheck at 10 to 30 minutes; open globe repair within 24 hours (standard teaching; PMC12877705 describes the practice).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-ero-zones | https://pmc-oa-opendata.s3.amazonaws.com/PMC10504188.1/40348_2023_163_Fig2_HTML.jpg | Zones and stages 1 to 3 of retinopathy of prematurity (Figure 2) | Diagram: Mol Cell Pediatr 2023;10:12, CC BY 4.0, via PMC | 9e8dbd4fa4f77ae91b90e73599ec69f8199a37b539cea4fa1d3b629bb15ac325 | after `b-ero-class`: Read zone and stage on an ROP report |
| paed-ero-arop | https://pmc-oa-opendata.s3.amazonaws.com/PMC11852721.1/biomedicines-13-00400-g003.jpg | Aggressive retinopathy of prematurity with plus disease (Figure 3) | Fundus photograph: Biomedicines 2025;13(2):400, CC BY 4.0, via PMC | ebae49439fe96ecaa56a713b2e8e0d4a0f131d238a0d2e8437aed5b49ef5b963 | after `b-ero-treat`: Recognise aggressive ROP |
| paed-ero-haab | https://pmc-oa-opendata.s3.amazonaws.com/PMC11817387.1/diagnostics-15-00308-g002.jpg | Haab striae of the cornea on slit lamp (Figure 2) | Slit-lamp photograph: Diagnostics (Basel) 2025;15(3):308, CC BY 4.0, via PMC | 47d1c70385bbd09cae8830ce51a84e0e8b4d2b2694b391ccb774416e1c55bd24 | after `b-ero-glaudx`: Recognise Haab striae |
| paed-ero-cellulitis | https://pmc-oa-opendata.s3.amazonaws.com/PMC12021302.1/cureus-0017-00000081179-i01.jpg | CT and MRI of orbital cellulitis from sinusitis (Figure 1) | CT and MRI: Cureus 2025;17(3):e81179, CC BY 4.0, via PMC | 87d99f9d0e96af13eda7c657a25f99e90790e3154613606c4ffc8642333aec9b | after `b-ero-cell`: Tell orbital from preseptal disease on CT |
