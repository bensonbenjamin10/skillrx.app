# Media plan: the multiply injured patient

- `h-ptd-first`: image `b-ptd-neckimg` (femoral shaft with a hidden neck fracture); list `b-ptd-tsplint` (traction splint). The survey is a table.
- `h-ptd-bleed`: images `b-ptd-binderimg` (open-book film and binder in place) and `b-ptd-hideimg` (same pelvis before and after a binder); lists `b-ptd-tq` (tourniquet) and `b-ptd-film` (reading the pelvic film); algorithm `b-ptd-pelvalg`.
- `h-ptd-when`: algorithm `b-ptd-eacalg`.
- `h-ptd-how`: image `b-ptd-dcoimg` (femoral external fixator, then nail). The steps are a list.
- `h-ptd-crush`: none. Fluids are a table.

## Coverage map

- xABCDE for the orthopaedic surgeon, splints, linked injuries, scores: `h-ptd-first`
- Blood, tranexamic acid, binder, pelvic bleeding, tourniquet: `h-ptd-bleed`
- Second hit, early appropriate care, patient grades: `h-ptd-when`
- Fixator technique, conversion, head and chest injury, tertiary survey, clots: `h-ptd-how`
- Crush syndrome, triage, India: `h-ptd-crush`
- Left out: airway steps, chest and abdominal operations, pelvic ring classification and fixation (pelvis note), open fractures and compartment syndrome (their own note).

- Added in the second pass: introduction, traction splint, tourniquet steps, reading the pelvic film, why lactate matters, tertiary survey steps.

## Drawings wanted

- After `b-ptd-tq`: a windlass tourniquet on a thigh, with the strap, rod, lock and time label.
- After `b-ptd-tsplint`: a Thomas splint in place, with the ring on the ischial tuberosity and the padded fibular head.
- After `b-ptd-exfix`: femur and tibia with safe pin sites, the 2 cm limit below the knee joint line, and the femoral vessels.

## Verify

Builder, 25 Dec 2026:

- xABCDE, tourniquet 5 to 7 cm and 2 hours, axillary decompression, pressures 80 to 90 and 100 to 110 mmHg, 1:1:1, older adult 110 mmHg: repo (surgery/trauma-primary-survey). Femur up to 1.5 L: repo (surgery/extrem-fractures-open-compartment).
- Tranexamic acid adult and child, hip within 6 hours, lactate, pH, base excess and 36 hours, PREVENT CLOT: FACTS.md. Limits also in PMC13714961, PMC13840229, PMC12695467.
- Binder: film after removal even if CT is normal, removal ideally within 24 hours: BOAST pelvic fractures, Jan 2018, PDF on boa.ac.uk. (The torso trauma note says 24 to 48 hours.)
- Berlin definition: PMC13565737. ISS: repo (surgery/masscas-disaster-conflict-blast).
- Patient grades (pressure, platelets, temperature, PaO2/FiO2): PMC8754164, classification table.
- Pape 2007, borderline patients: PMC13840229.
- Avoid days 2 to 4, window days 5 to 10, pins over 2 weeks: PMC4045290; conversion within 2 weeks: PMC12116692.
- Head injury: ICP 20 mmHg or less, perfusion pressure above 60 to 70 mmHg; chest injury, early fixation if oxygenation is good: PMC13714961, PMC12568869.
- Low-molecular-weight heparin within 24 hours of bleeding control: PMC12534623. With head injury 24 to 72 hours after a stable CT: PMC13504894, PMC11805824, PMC10172441.
- Fixator: two 5 mm pins a fragment, predrill, cool: AO Surgery Reference, modular external fixation. Femoral pins front or front-outer: AO, distal femur, temporary external fixator. Tibial pins at least 2 cm below the plateau: AO, proximal tibia, safe zones.
- Crush fluids, calcium, insulin, START: repo (surgery/masscas-disaster-conflict-blast).
- 1.7 lakh deaths in 2023: MoRTH report as given by Business Standard and The Week (1.72 lakh). Cashless scheme, section 134A: repo (surgery/trauma-primary-survey).
- Standard teaching, from memory: linked injuries, New ISS, traction splint limits, order of damage control surgery, one frame in about an hour, Bone 1989.

### Review

Reviewer (a different agent), 26 Dec 2026:

- Confirmed (source opened): FACTS.md values; Berlin definition PMC13565737; patient grades PMC8754164; days 2 to 4 and 5 to 10 PMC4045290; 2 weeks PMC12116692; 36 hours and resuscitation limits PMC13714961; Pape 2007 PMC13840229; binder off ideally within 24 hours and film after it (BOAST 2018, boa.ac.uk); tibial pins 2 cm below the plateau (AO safe zones); crush, START and heparin timing against the surgery notes; 1.72 lakh deaths in 2023 (press reports of the MoRTH report).
- Corrected: skull pressure limit now 22 mmHg and perfusion pressure 60 to 70 mmHg, as in the head injury note (Brain Trauma Foundation 2016); catheter rule now gives both practices, as in the pelvis note.
- Added: older ATLS classes of blood loss (values from surgery/trauma-primary-survey), lethal diamond.
- Removed: nothing. Pictures: downloaded, looked at, sha256 and CC BY licence match, caption and alt agree with the image.
- UNCHECKED: linked injuries, New ISS, Bone 1989 wording (standard teaching).

### Builder, second pass (26 Dec 2026)

- Corrected: the survey table said "log-roll once". It now says to wait for imaging to clear the pelvis after a blunt injury, as in the repo note surgery/trauma-primary-survey.
- Tourniquet steps (bare skin, strap tight before the rod, twist until bleeding and pulse stop, time): PMC13150883. 5 to 7 cm, second one above, 2 hours: repo (surgery/trauma-primary-survey), PMC9915853, PMC7095955.
- Traction splint: contraindications (pelvis, knee, ankle), PMC7095955, PMC13659714; ring on the ischial tuberosity, pad the fibular head, PMC7515792, PMC8553298. Same steps as the note on the femoral shaft.
- Femoral neck fracture missed in up to 30%: PMC3666926. New ISS: PMC13776208. Other partner injuries: calcaneum with spine PMC11445687; the rest standard teaching.
- Binder: knees together, feet turned in, PMC11099580, PMC11799122; pass under the legs and shuffle up, PMC11730525. CT with the binder on hid the posterior injury, gap 60 to 16 mm, front-only fixation failed: PMC12986503.
- Pelvic film: gap over 2.5 cm, L5 transverse process, height of the half pelvis: repo (pelvisinj-ring-haemorrhage); 2.5 cm also PMC13088484. Three rings, rotation check: standard teaching.
- Second hit, days 2 to 4, Bone 1989: PMC4045290. Pins, 5 mm and positions: unchanged (AO, first pass). Cooling, frame clearance, rotation check: standard teaching.
- ECG signs of high potassium, creatine kinase as a marker of dead muscle, citrate binding calcium: standard teaching.
- Dose, limit, answer keys and ids unchanged.

### Review, second pass

Reviewer (a different agent), 26 Dec 2026:

- Corrected: femoral pins now go "from the front round to the outer side", with the great vessels on the inner side and the sciatic nerve behind, and stop at the far cortex. AO Surgery Reference calls the anterolateral and direct lateral zones safest on the shaft (femoral shaft, locations for pin placement), and the anterior to direct lateral region safe (distal femur, safe zones, with the sciatic nerve warning).
- Added: the log-roll rule in full (scoop stretcher, tilt no more than about 20 degrees until imaging clears the pelvis; roll early after a penetrating injury): repo surgery/trauma-primary-survey.
- Confirmed (source opened): tibial pins 2 cm below the plateau and front-inner surface (AO, proximal tibia); tourniquet steps PMC13150883; neck fracture missed in up to 30% PMC3666926; days 2 to 4, 5 to 10 and 2 weeks PMC4045290, PMC12116692; bedsheet passed under the legs and worked up PMC11730525; binder 60 to 16 mm PMC12986503. Tranexamic acid, lactate, pH, base excess: FACTS.md, unchanged.
- Trimmed: repetition, from 3,817 words to about 3,600. No dose, limit, answer key or id changed.
- Pictures: all four looked at, sha256 and size match, CC BY 4.0 (the three new ones read in the article XML), no face or name.
- Concepts (4): each fact is in its block, all under 200 characters.
- UNCHECKED: linked injuries other than calcaneum with spine, one frame in about an hour (standard teaching).

## Pictures to import

| Library id | S3 URL | sha256 | WxH | Title | Credit | Licence | From | retrievedAt |
|---|---|---|---|---|---|---|---|---|
| pelvic-binder-open-book | https://pmc-oa-opendata.s3.amazonaws.com/PMC13552638.1/cureus-0018-00000114194-i01.webp | 3031627fc9796adc3990a3d47e7131d89a189aba58575dfacabfdca9c443240a | 1600x854 | Open-book pelvic injury and pelvic binder in place (Figure 1) | X-ray and photo: Cureus 2026;18(8):e114194, CC BY 4.0, via PMC | cc-by-4.0 | https://pmc.ncbi.nlm.nih.gov/articles/PMC13552638/ | 2026-12-25 |
| femurinj-shaft-hidden-neck-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC12637190.1/gr1.jpg | a716b4cdacefa2f9de0ca4a84249c25a2aaa61ba10e930d5265eba4b102416b6 | 771x321 | Femoral shaft fracture with an undisplaced neck fracture on the same side (Figure 1) | Radiographs: Int J Surg Case Rep 2025;137:112093, CC BY 4.0, via PMC | cc-by-4.0 | https://pmc.ncbi.nlm.nih.gov/articles/PMC12637190/ | 2026-12-26 |
| pelvis-open-book-before-after-binder | https://pmc-oa-opendata.s3.amazonaws.com/PMC12986503.1/jcm-15-01729-g002.jpg | 840f6900983503cc73f0bfa89101699810dce93a084fc306413bce6e3fbe094a | 705x300 | Open-book pelvis before (X-ray) and after (CT) a pelvic binder (Figure 2) | X-ray and CT: J Clin Med 2026;15(5):1729, CC BY 4.0, via PMC | cc-by-4.0 | https://pmc.ncbi.nlm.nih.gov/articles/PMC12986503/ | 2026-12-26 |
| femur-damage-control-fixator-then-nail | https://pmc-oa-opendata.s3.amazonaws.com/PMC13586100.1/10195_2026_967_Fig1_HTML.webp | f6a94f2c73b19eb4d4219ef5abc8a4d17d35769963a91bdfde0d1ba89a63dbea | 1600x1106 | Femoral shaft fracture: temporary external fixator, then nail and pelvic screws (Figure 1) | CT and X-rays: J Orthop Traumatol 2026;27:50, CC BY 4.0, via PMC | cc-by-4.0 | https://pmc.ncbi.nlm.nih.gov/articles/PMC13586100/ | 2026-12-26 |
