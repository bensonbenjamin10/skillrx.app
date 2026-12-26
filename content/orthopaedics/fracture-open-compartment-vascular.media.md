# Media plan: open fractures, arterial injury and compartment syndrome

- `h-foc-open`: image `b-foc-openimg` (open tibia, wounds on both sides, films). Grades and drugs are a table.
- `h-foc-theatre`: none. Debridement is a list, flaps a table.
- `h-foc-artery`: list `b-foc-abi` (ankle-brachial index), algorithm `b-foc-artalg`, image `b-foc-ctaimg` (CT angiogram, popliteal artery stops).
- `h-foc-cs`: lists `b-foc-split` (cast release) and `b-foc-measure` (pressure measurement), algorithm `b-foc-csalg`, image `b-foc-fascimg` (outer cut of a leg fasciotomy).
- `h-foc-late`: image `b-foc-petimg` (petechiae, day 3 and day 8).

## Coverage map

- First hour, Gustilo, antibiotics, tetanus: `h-foc-open`
- Timing, debridement, fixation, cover, limb salvage: `h-foc-theatre`
- Vascular injury, shunt, sequence: `h-foc-artery`
- Compartment syndrome, pressures, fasciotomy: `h-foc-cs`
- Volkmann, fat embolism, gas gangrene, Ganga score: `h-foc-late`
- Left out: fracture-related infection and bone transport (bone infection and operations notes), amputation technique, crush syndrome (polytrauma note).

- Added in the second pass: introduction, ankle-brachial index, cast release, pressure measurement, fasciotomy landmarks.

## Drawings wanted

- After `b-foc-legfasc`: cross-section of the leg at mid-calf with the four compartments, their nerves, and arrows for the outer and inner cuts.
- After `b-foc-measure`: needle, line, three-way tap and transducer level with the needle in a leg lying flat.
- After `b-foc-volk`: the same hand twice, clawed with the wrist straight and open with the wrist bent. The open pictures found show other causes or a fixed deformity.

## Verify

Builder, 25 Dec 2026:

- Antibiotics, stop times, theatre times, cover, delta pressure: FACTS.md and repo (surgery/extrem-fractures-open-compartment).
- Tetanus and 250 IU: repo (medicine/tetanus-toxin-wound-care).
- WOLLF 7.1 against 8.1% deep infection, no disability gain: PMC13688273, PMC13263131. FLOW: repo.
- Arterial injury: no safe ischaemic time, start within one hour of arrival, shunt, then skeletal stabilisation, then repair, fasciotomy considered, two consultants for amputation: BOA Standard, June 2026, PDF on boa.ac.uk (opened).
- Compartment syndrome: release, 30 minutes, hourly checks, immediate surgery, two cuts, plastic surgeon within 24 hours, second look within 72 hours, late cases, foot: BOAST revised July 2025, PDF on boa.ac.uk (opened). BOAST says "elevated"; limb level with the heart is kept as in the repo notes. BOAST gives under 30 mmHg as increased risk, with a consultant deciding.
- Three As: PMC4338393. Forearm cut and carpal tunnel: PMC9716814. Ten hand compartments: PMC10977498.
- MESS 7, LEAP, Ganga 14, 15 to 16, 17: repo. Ganga general risks 2 points each: PMC12009658.
- Tsuge grades, muscle slide, free muscle: PMC10887438, PMC13378874. Timing, Seddon 3 and Tsuge 6 months: PMC8582494.
- Gurd and Schonfeld: PMC13886318, PMC13311676. Early fixation in 3,475 patients: PMC13046669.
- Gas gangrene doses and timing: repo (medicine/clostrid-gas-gangrene).
- Standard teaching, from memory: special type III wounds, tug test, flap by level, hard and soft signs, stretch tests, nerve of each compartment, muscles in each Volkmann grade.

### Review

Reviewer (a different agent), 26 Dec 2026:

- Confirmed (source opened): FACTS.md values; BOA arterial standard, June 2026 (no safe ischaemic time, start within 1 hour of arrival, shunt, stabilise, repair, consider fasciotomy, two consultants for amputation); BOAST compartment syndrome, July 2025 (30 minutes, hourly, two cuts, 24 and 72 hours, foot, late cases); WOLLF PMC13688273; early fixation PMC13046669; Volkmann timing PMC8582494; Ganga 2 points PMC12009658; tetanus and gas gangrene against the medicine notes.
- Corrected: limb position now says that BOAST asks for elevation and why many keep it at heart level.
- Added: BOAST absolute pressure above 40 mmHg; what MESS counts.
- Removed: nothing. Pictures: downloaded, looked at, sha256 and CC BY licence match, caption and alt agree with the image.
- UNCHECKED: stretch test and nerve for each compartment, special type III wounds, MESS items (standard teaching).

### Builder, second pass (26 Dec 2026)

- Ankle-brachial index: ratio of ankle to uninjured arm systolic, supine, cuff and Doppler, 0.9: PMC12282563, PMC6504268, PMC13240633. Normal index with an arteriovenous fistula, and hard and soft signs: PMC12404584, PMC13877201, PMC12743286.
- Cast release: univalve and spread takes off about 65% of the pressure, padding a further 10 to 20%, in a dog study quoted in PMC13189577. Order of the steps, saw technique: standard teaching.
- Pressure measurement: within 5 cm of the fracture, PMC4320895, PMC8610431, PMC6635163; not into the fracture, PMC6848051; supine, 18-gauge needle, 45 degrees behind the tibial border for the deep posterior compartment, transducer level with the needle, zero, 0.5 mL saline, 20 to 30 seconds, PMC5434345. Resting pressure about 10 mmHg: PMC8610431. Light press as a test of the line: standard teaching.
- Leg fasciotomy landmarks: midway crest to fibula, 5 cm below the fibular head to 5 cm above the lateral malleolus, superficial peroneal nerve 10 to 12 cm above it: PMC4320895, PMC2704180. Inner cut 2 cm behind the tibia: PMC2704180.
- Nerve of each leg compartment: PMC11624925, PMC5584350. Stretch, anterior and lateral: PMC12995519, PMC10359743. Other stretch tests, forearm, hand and thigh: standard teaching.
- Tug test, tourniquet not used by routine: PMC12414457. Flaps by thirds (gastrocnemius, soleus, free or local flap): PMC2740344, PMC4878245.
- MESS items, including doubling after 6 hours: PMC13695095 and repo (surgery/masscas-disaster-conflict-blast).
- Volkmann timing now reads 3 to 6 months without the two surgeons' names (same facts, PMC8582494).
- Special type III wounds: standard teaching, no open source opened that lists them.
- Dose, limit, answer keys and ids unchanged.

### Review, second pass

Reviewer (a different agent), 26 Dec 2026:

- Confirmed (source opened): BOAST Open fractures (bssh.ac.uk copy): antibiotic within 1 hour, at once / 12 / 24 hours, saline gauze and film, no washout in casualty, internal fixation only with cover at once, 72 hours. Leg fasciotomy distances and nerve level PMC4320895, inner cut 2 cm PMC2704180 and PMC4320895. Pressure measurement PMC5434345 (18-gauge, 45 degrees, level transducer, 0.5 mL, 20 to 30 seconds, within 5 cm), resting 10 mmHg PMC8610431. Cast release in dogs, 65% then 10 to 20%, PMC13189577. Ankle-brachial index 0.9 PMC6504268, PMC12282563. Antibiotic doses and delta pressure 30 mmHg or less: FACTS.md, unchanged.
- "Not into the fracture" (needle): PMC6848051 does not state it. Kept as standard teaching: a needle in the haematoma reads the haematoma and not the muscle.
- Corrected: introduction no longer calls fat embolism a threat to the limb; the animal study is named as plaster casts on dogs; "external fixator" explained at first use.
- Trimmed: repetition, from 3,787 words to about 3,600. Late timing series for Volkmann surgery left out. No dose, limit, answer key or id changed.
- Pictures: all four looked at, sha256 and size match, CC BY 4.0 (the two new ones read in the article XML), no face or name.
- Concepts (4): each fact is in its block, all under 200 characters.
- UNCHECKED: stretch tests outside the anterior and lateral leg, special type III wounds (standard teaching).

## Pictures to import

| Library id | S3 URL | sha256 | WxH | Title | Credit | Licence | From | retrievedAt |
|---|---|---|---|---|---|---|---|---|
| leg-fasciotomy-lateral-incision | https://pmc-oa-opendata.s3.amazonaws.com/PMC12995519.1/cureus-0018-00000103660-i01.jpg | 5ae328b4c991d5f67019bc86086b931432658704aef18ba528a7a961279338bf | 750x566 | Anterolateral leg fasciotomy with the superficial peroneal nerve protected (Figure 1) | Photo: Cureus 2026;18(2):e103660, CC BY 4.0, via PMC | cc-by-4.0 | https://pmc.ncbi.nlm.nih.gov/articles/PMC12995519/ | 2026-12-25 |
| fat-embolism-petechiae-axilla | https://pmc-oa-opendata.s3.amazonaws.com/PMC13468809.1/fsurg-13-1919622-g004.jpg | 693820a71f8909016cda84ea5fa84fb242e7489c182869ea0668c2fece58b994 | 750x400 | Petechiae at the axilla and chest in fat embolism syndrome, day 3 and day 8 (Figure 4) | Photo: Front Surg 2026;13:1919622, CC BY 4.0, via PMC | cc-by-4.0 | https://pmc.ncbi.nlm.nih.gov/articles/PMC13468809/ | 2026-12-25 |
| open-tibia-two-wounds-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC11554629.1/gr1.jpg | 8be0fbba9fd1ad5f459419c3826dbe95146cf92a4794cdef4ee6c3f1d0bd9b26 | 789x354 | Open fracture of the right tibia: wounds on both sides and emergency X-rays (Figure 1) | Photos and X-rays: Int J Surg Case Rep 2024;125:110539, CC BY 4.0, via PMC | cc-by-4.0 | https://pmc.ncbi.nlm.nih.gov/articles/PMC11554629/ | 2026-12-26 |
| popliteal-occlusion-plateau-cta | https://pmc-oa-opendata.s3.amazonaws.com/PMC13240633.1/EOR-2025-0167fig3.jpg | d7b55928d8061f31d6aacbe3a1743f4ac05f7da2eed02e0119561beed9cb2115 | 665x706 | CT angiogram: 4 cm popliteal artery occlusion after a tibial plateau fracture (Figure 3) | CT: EFORT Open Rev 2026;11(6):676-690, CC BY 4.0, via PMC | cc-by-4.0 | https://pmc.ncbi.nlm.nih.gov/articles/PMC13240633/ | 2026-12-26 |
