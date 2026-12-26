# Media plan: bonetum-musculoskeletal-tumours

- `h-btx-approach`: none. Two tables and an algorithm do the work.
- `h-btx-biopsy`: none. Rules in a list.
- `h-btx-sarcoma`: `b-btx-os-image`, Codman triangle and sunburst (same file as the medicine note `sarcoma-bone-mets`).
- `h-btx-benign`: none. One giant cell tumour film (PMC13382286) was looked at and rejected: faint, with a masked label in the corner.
- `h-btx-mets`: none. The Mirels score is a table.

No active lesson: the algorithm carries the decision.

## Coverage map (chapter 42, from general knowledge of the subject)

- Presentation, X-ray reading, age and site, referral -> `h-btx-approach`
- Biopsy, Enneking and AJCC staging, margins, limb salvage -> `h-btx-biopsy`
- Osteosarcoma, Ewing sarcoma, chondrosarcoma -> `h-btx-sarcoma`
- Giant cell tumour, osteochondroma, enchondroma, osteoid osteoma, cysts, fibrous lesions -> `h-btx-benign`
- Metastases, Mirels, fixation, soft tissue sarcoma -> `h-btx-mets`
- Left out: chordoma, myeloma treatment, bone lymphoma, retroperitoneal sarcoma (other notes); radiotherapy technique; details of endoprosthesis design (length).

## Verify

Checked while building (25 Dec 2026):
- Referral before biopsy, MRI first, track excised and marked, over-40 work-up, VDC/IE every 2 weeks as first line, MAP, denosumab with loading doses and higher recurrence if curetted after it, atypical cartilaginous tumour: UK guidelines, PMC11723950.
- Mirels 1989, 15% fracture probability at score 8: PMC11378396.
- Agree with `sarcoma-bone-mets`, `bonemets-evaluation-fracture` (Mirels bands, 30 mm rule, radiation 2 to 4 weeks after fixation), `bonesarc-osteosarcoma-rt` (AJCC, MAP, EURAMOS-1, OGS-12), `bonesarc-chordoma-chondro-gct` (denosumab, 15 to 25% recurrence) and `stsrt-staging-surgery-margins` (AJCC T groups).

Review (different agent, 25 Dec 2026):
- Confirmed: NICE NG12 1.11.1 to 1.11.6 (read direct); cartilage cap over 2 cm in adults (PMC13646454, PMC13840945); most giant cell tumour recurrences within about 2 years (PMC11120402, PMC11723728); OGS-12 comparable outcomes (PMC11959130). Picture licence and match: as reviewed in `sarcoma-bone-mets`.
- Corrected: NICE wording is "consider", for children and young people; adults have a suspected cancer referral. NICE starts a growing soft tissue lump with ultrasound.
- Added: Campanacci grades; denosumab jaw necrosis and low calcium.
- UNCHECKED: treatment choices for the smaller benign lesions; Campanacci and denosumab harm lines (standard teaching, no source opened).

- Book check 26 Dec 2026 (Bailey & Love 28e ch 42, pp 579-594): confirmed imaging before biopsy, longitudinal excisable track, tissue for culture and histology, Enneking stages and margins, Mirels items, soft tissue warning signs, embolising kidney deposits, chondrosarcoma surgery, conservative care of a fractured simple cyst, thermocoagulation of osteoid osteoma, curettage of giant cell tumour; corrected nothing; added tourniquet rule, survival after limb salvage, solitary kidney or breast deposit, osteoblastoma, eosinophilic granuloma, Ollier and Maffucci risk; book differs on metastases near the joint (prefers replacement), note kept with replacement named for a badly destroyed trochanteric region. Still open: Campanacci grades and denosumab harms (not in the book).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| osteosarcoma-codman-sunburst-xray (already in the library) | see `content/medicine/sarcoma-bone-mets.media.md` (PMC11477067, Figure 1) | Osteosarcoma radiographs: Codman triangle and sunburst periosteal reaction (Figure 1) | Radiographs: J Clin Med 2024;13(19):5710, CC BY 4.0, via PMC | 24bb13c41126c2751b06eb2a53559a626f238a28b13e80d329740c1c092e502f |
