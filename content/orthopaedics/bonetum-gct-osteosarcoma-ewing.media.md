# Media plan: giant cell tumour, osteosarcoma, Ewing sarcoma, chondrosarcoma, limb salvage

- `h-gos-gct`: picture `b-gos-cementimg`, a curetted and cemented distal femoral giant cell tumour. It shows what to watch for at the cement edge.
- `h-gos-os`: none. The signs are described and types are a table.
- `h-gos-ew`: picture `b-gos-ewimg`, Ewing sarcoma of the femoral shaft.
- `h-gos-limb`: algorithm `b-gos-choice`; methods, steps and failure modes are tables and a list.

## Coverage map

- Giant cell tumour, Campanacci, curettage, denosumab, distal radius, chondroblastoma, mimics: `h-gos-gct`
- Osteosarcoma types, staging, biopsy, MAP, pathological fracture, India: `h-gos-os`
- Ewing sarcoma, chondrosarcoma, matrix: `h-gos-ew`
- Margins, reconstruction, distal femoral and proximal tibial steps, pelvic zones, Henderson, follow-up: `h-gos-limb`
- Left out: general approach, Enneking table and biopsy rules in full (the note on approach and benign tumours); chordoma; adamantinoma.

## Verify

Checked while building:

- Denosumab 120 mg every 4 weeks, days 8 and 15: FACTS.md. Recurrence 15 to 25%, higher after denosumab then curettage: repo bonetum-musculoskeletal-tumours; PMC13316087, PMC12708206. Teeth, calcium, contraception: PMC11723950.
- Chondroblastoma recurrence 5 to 14%: PMC13782119. H3 K36M: PMC13657339. H3.3 G34W: PMC13743633.
- MAP doses, 90% necrosis: FACTS.md. EURAMOS-1, 60 to 70% cure: repo. Adjuvant chemotherapy within 21 days: PMC11351074. MAP under 40: PMC11723950.
- Suspected primary with fracture: external splintage, internal fixation contraindicated, fracture may heal on chemotherapy: PMC11723950.
- VDC/IE every 2 weeks, indications for added radiotherapy: PMC11723950. Local treatment at week 13: PMC12390909.
- Atypical cartilaginous tumour, observe or curette; axial tumours wide: PMC11723950, PMC10046282.
- Rotationplasty in young children: PMC12731801. Distal femoral plate about 70% of femoral growth: PMC13747371.
- PARITY, one day against five: PMC13509453. Infection commonest at the proximal tibia: PMC11506460.
- Follow-up 2 to 4 months for 3 years, 6-monthly years 4 and 5, then yearly: PMC11723950.
- OGS-12 and failure to complete the protocol: PMC11892611.
- Standard teaching, not opened: Campanacci grades, Henderson types, Enneking pelvic zones, cortical scalloping over two thirds, surgical steps, chondroblastoma histology.

### Review

Reviewer, 25 Dec 2026:

- Confirmed by opening the source: UK 2025 guideline (PMC11723950) for follow-up intervals, no internal fixation of a suspected primary, two-weekly VDC/IE, denosumab use; OGS-12 and protocol completion (PMC11892611); chondroblastoma recurrence (PMC13782119); PARITY colitis counts (PMC13509453); distal femoral growth 70% (PMC13747371); rotationplasty (PMC12731801). MAP and denosumab doses match FACTS.md.
- Corrected: Ewing local treatment "week 12 to 15" is now "about week 13", the only week the source gives (text, summary, card).
- Removed: nothing else.
- Pictures: both downloaded and looked at; sha256, caption, side and CC BY 4.0 match.
- UNCHECKED: Campanacci, Henderson and Enneking pelvic zone tables, histology and mutation names, surgical steps (standard teaching).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| gct-femur-cement-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13382286.1/cureus-0018-00000111051-i04.jpg | Knee radiographs: distal femoral giant cell tumour cavity filled with bone cement (Figure 4) | Radiographs: Cureus 2026;18(6):e111051, CC BY 4.0, via PMC | 815ca593a56df87c210ab453868bb3d13d08fabddc843ab4cb1218f02f02eea2 |
| ewing-femur-permeative-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13369217.1/256_2026_5238_Fig1_HTML.jpg | Femur radiographs: Ewing sarcoma with permeative lysis and layered periosteal reaction (Figure 1) | Radiographs: Skeletal Radiol 2026;55(9):2195-2217, CC BY 4.0, via PMC | 09f6a2ff22cabc8fcba9e4bc386c4a95fca10243a183336b37fe2a976f7c9346 |
