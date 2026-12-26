# Media plan: open fractures, arterial injury and compartment syndrome

- `h-foc-open`: none. Grades and drugs are a table.
- `h-foc-theatre`: none. Debridement is a list, flaps a table.
- `h-foc-artery`: algorithm `b-foc-artalg`.
- `h-foc-cs`: algorithm `b-foc-csalg`; image `b-foc-fascimg` (outer cut of a leg fasciotomy).
- `h-foc-late`: image `b-foc-petimg` (petechiae, day 3 and day 8).

## Coverage map

- First hour, Gustilo, antibiotics, tetanus: `h-foc-open`
- Timing, debridement, fixation, cover, limb salvage: `h-foc-theatre`
- Vascular injury, shunt, sequence: `h-foc-artery`
- Compartment syndrome, pressures, fasciotomy: `h-foc-cs`
- Volkmann, fat embolism, gas gangrene, Ganga score: `h-foc-late`
- Left out: fracture-related infection and bone transport (bone infection and operations notes), amputation technique, crush syndrome (polytrauma note).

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

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| leg-fasciotomy-lateral-incision | https://pmc-oa-opendata.s3.amazonaws.com/PMC12995519.1/cureus-0018-00000103660-i01.jpg | Anterolateral leg fasciotomy with the superficial peroneal nerve protected (Figure 1) | Photo: Cureus 2026;18(2):e103660, CC BY 4.0, via PMC | 5ae328b4c991d5f67019bc86086b931432658704aef18ba528a7a961279338bf |
| fat-embolism-petechiae-axilla | https://pmc-oa-opendata.s3.amazonaws.com/PMC13468809.1/fsurg-13-1919622-g004.jpg | Petechiae at the axilla and chest in fat embolism syndrome, day 3 and day 8 (Figure 4) | Photo: Front Surg 2026;13:1919622, CC BY 4.0, via PMC | 693820a71f8909016cda84ea5fa84fb242e7489c182869ea0668c2fece58b994 |
