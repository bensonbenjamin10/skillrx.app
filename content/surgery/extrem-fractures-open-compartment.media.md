# Media plan: fractures, open injury and compartment syndrome

- `h-fx-describe`: picture `b-fx-saltimg` (Salter-Harris types, diagram).
- `h-fx-open`: picture `b-fx-openimg` (Gustilo IIIB tibia with external fixator).
- `h-fx-limb`: algorithm `b-fx-csalg`; picture `b-fx-fascimg` (outer leg cut, reused from orthopaedics/fracture-open-compartment-vascular).
- `h-fx-fix`: picture `b-fx-nuimg` (hypertrophic non-union, before and after a plate). Two children's supracondylar films were viewed: one was oblique with arrows, the other a small photographed film; neither showed the lateral view clearly.

## Coverage map

- Describing a fracture, patterns, healing, growth plate: `h-fx-describe`
- Gustilo, antibiotics, debridement, cover: `h-fx-open`
- Artery, nerve, compartment syndrome, fat embolism, damage control: `h-fx-limb`
- Common traps, casts, fixation, non-union, bonesetters, limb salvage score: `h-fx-fix`
- Fasciotomy incisions: now in `b-fx-fasc`.
- Left out: hip, knee, foot, shoulder and hand fractures in detail (chapters 38 to 41); fracture-related infection (chapter 43); crush syndrome (disaster note); pelvic fracture (torso trauma note).

## Verify

Checked 25 Dec 2026:

- Antibiotic within 1 hour, debridement at once, 12 or 24 hours, cover within 72 hours, no casualty washout: BOAST Open fractures 2017 PDF (bssh.ac.uk).
- Type III cover (cephalosporin and aminoglycoside, or ceftriaxone) and 24-hour limits: PMC11149135 (AAST 2024). 72 hours or 24 hours after closure, whichever first: PMC13668955.
- Lactate, pH and base excess limits within 36 hours: PMC13840229. Ankle-brachial index 0.9: PMC13596754.
- 48-hour watch after a tibial fracture; pink pulseless hand: NICE NG37 page.
- Fat embolism 24 to 72 hours, triad: PMC13886318, PMC13468809. FDA non-union wording: PMC9903120.
- Ganga score 14 or less, 15 to 16, 17 or more: PMC11843965. Bonesetter complications: PMC13248186.
- FLOW, pressure no different and saline better than soap: PMC10293784, PMC11064778.

Review, 25 Dec 2026 (second agent):

- Corrected: fasciotomy "within 1 hour of the decision" was the older BOAST. The July 2025 revision (boa.ac.uk PDF) says immediate decompression, two incisions and four compartments in the leg, re-exploration within 72 hours, and a senior decision when the difference is under 30 mmHg.
- Confirmed: gentamicin 5 mg/kg once a day (PMC13425918; PMC13240633 gives 3 to 5). Cefazolin 2 g (3 g over 120 kg), ceftriaxone 2 g every 24 hours, clindamycin 900 mg every 8 hours (University of Nebraska open fracture guideline PDF). Ceftriaxone alone is accepted by AAST 2024 (PMC11149135).
- Confirmed: hip reduction within 6 hours (PMC13766645, PMC13223788); radial nerve, act if no recovery by 3 to 4 months (PMC13245818). NICE NG37 on the pink pulseless hand says "consider observation": wording corrected.
- Added: block `b-fx-late`, late complications.
- UNCHECKED: petechiae in under half, union times, femoral blood loss up to 1.5 litres, exchange to a nail within 2 weeks (standard teaching).

- Fact check 25 Dec 2026: confirmed femoral shaft blood loss up to 1.5 litres (Merck Manual, femoral shaft fractures); exchange from fixator to nail within 2 weeks (PMC12116692, PMC6723720).
- Book check 26 Dec 2026 (Bailey & Love 28e ch 32, pp 416-445): confirmed Gustilo and Seddon types, delta pressure 30 mmHg, antibiotic early, scaphoid film at 10 to 14 days, union about 12 weeks for a humeral or femoral shaft, pink pulseless hand; corrected none; added limb out to length before the shunt, vessel injury in 3 in 10 knee dislocations, perilunate, lateral condyle, slipped epiphysis, heel and Lisfranc rows; book differs on antibiotic stop, non-union time, casualty irrigation and raising the limb. Petechiae under half, femoral blood loss and exchange nailing within 2 weeks are not in the chapter. Review: vessel injury in knee dislocation now 1 in 5 to 3 in 10, to agree with the knee note.

Writer, deepening, 26 Dec 2026 (new facts and their source):

- Leg and forearm fasciotomy steps, second look within 72 hours, late cases: as checked in orthopaedics/fracture-open-compartment-vascular (BOAST 2025; PMC9716814).
- Pressure measured close to the fracture, within about 5 cm: PMC6635163, PMC4320895 (PMC11521281 found less difference).
- Cast steps, union on three of four cortices, reduction steps, absolute and relative stability: as in orthopaedics/fracture-healing-classify-fixation.
- New question `q-fx-knee`: index under 0.9, already in the note (PMC13596754).
- A drawing from PMC12628297 was rejected: it labels the epiphysis and metaphysis the wrong way round.
- Deepened 26 Dec 2026: introduction, reasons, signs of union, examining and measuring a tight limb, fasciotomy steps, reduction and cast steps, one question, four pictures. No dose or cut-off changed.

## Drawings wanted

- After `b-fx-fasc`: cross-section of the mid-leg with four compartments, the two cuts, and the superficial peroneal nerve, saphenous vein and tibial vessels.
- After `b-fx-cast`: three-point moulding of a forearm cast, arrows at the three points, hinge of periosteum.
- After `b-fx-pattern`: six small bones, one for each pattern.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| salter-harris-types-diagram | https://pmc-oa-opendata.s3.amazonaws.com/PMC9221780.1/children-09-00914-g001.jpg | Salter-Harris classification of growth plate fractures (Figure 1) | Diagram: Children (Basel) 2022;9(6):914, CC BY 4.0, via PMC | d4f73a75c4dcdf691198914e64c21f6a5a6b83909e50dc4209acbab9181b430b |
| open-tibia-gustilo-3b-fixator | https://pmc-oa-opendata.s3.amazonaws.com/PMC7788851.1/12891_2020_3894_Fig2_HTML.jpg | Gustilo IIIB open tibial fracture: external fixation, debridement and cover (Figure 2) | Photo: BMC Musculoskelet Disord 2021;22:34, CC BY 4.0, via PMC | d48bbc1840e84202a636a518df4c433514aab85665f95beccb4da842a20208e8 |
| leg-fasciotomy-lateral-incision | https://pmc-oa-opendata.s3.amazonaws.com/PMC12995519.1/cureus-0018-00000103660-i01.jpg | Anterolateral leg fasciotomy with the superficial peroneal nerve protected (Figure 1) | Photo: Cureus 2026;18(2):e103660, CC BY 4.0, via PMC | 5ae328b4c991d5f67019bc86086b931432658704aef18ba528a7a961279338bf |
| femur-hypertrophic-nonunion-plate-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13503584.1/fmed-13-1877644-g0001.webp | Hypertrophic femoral non-union before and after added plating (Figure 1) | X-rays: Front Med (Lausanne) 2026;13:1877644, CC BY 4.0, via PMC | 8fcb2059e0919864bfba53db48868738a68cd93177a063a87ebe9afc9d4d649f |

- Orthopaedics cross-check 26 Dec 2026: ischaemic time and 1 hour target from BOAST arterial injuries (June 2026); nerve tests at 3 to 4 weeks, then 12 weeks (AO Foundation, 2023).
