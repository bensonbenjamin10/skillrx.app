# Media plan: orthex-examination-sports-injuries

- `h-ox-system`: none. A routine and tables; the gait signs need video, and none was looked for.
- `h-ox-tests`: `b-ox-ulnarimg` (interosseous wasting in ulnar palsy).
- `h-ox-soft`: `b-ox-achimg` (MRI of an Achilles rupture and after repair).
- `h-ox-stress`: `b-ox-sfximg` (stress fractures of both anterior tibias, reused from `fracture-child-stress-pathological`). An anterior tibial stress fracture film (PMC13899217) was looked at and rejected: the line is faint, and the patient also had an osteoid osteoma.

No active lesson: the concussion algorithm does that work.

## Coverage map (chapters 35 and 36, from general knowledge of the subject)

- History, look, feel, move, active against passive, gait, referred pain, hot joint -> `h-ox-system`
- Special tests of upper and lower limb, nerve screen, leg length -> `h-ox-tests`
- Sprain and strain grades, first care, Ottawa rules, hamstring, tendon ruptures, Achilles repair -> `h-ox-soft`
- Stress fracture, low energy availability, concussion, collapse, doping rules -> `h-ox-stress`
- Left out: treatment of knee ligament and meniscus injury (knee note), ankle (foot note), shoulder instability (upper limb note), compartment syndrome in full (extremity trauma note), back examination (spine note).

## Verify

Checked while building (Europe PMC, 25 Dec 2026):
- Concussion: 24 to 48 hours relative rest, at least 24 hours a step, back to step 3 if symptoms return in steps 4 to 6: PMC11119671, PMC13564861. Agrees with the medicine note `tbi-head-injury`.
- Nordic programmes roughly halve hamstring injuries (risk ratio 0.49, van Dyk 2019): PMC13797679.
- Achilles re-rupture 6.2% without and 0.6% with surgery, same function at one year: PMC13193568.
- Glucocorticoids by all injected routes and by mouth prohibited in competition since 2022: PMC12983050.
- PEACE and LOVE advises against routine anti-inflammatories: PMC13535159.

Reviewed 25 Dec 2026 (different agent):
- Confirmed: steps 4 to 6 only after all symptoms have gone, with clearance before step 4 (PMC11119671).
- Corrected: if a step 3 drill carries a risk of head impact, clearance comes before step 3 (PMC12317793).
- Confirmed: hamstring avulsion repair within about 4 to 6 weeks counts as acute (PMC13716137, PMC12808587).
- Added: medial tibial stress syndrome, exertional compartment syndrome, loading for tendinopathy (plain teaching, no source checked).
- Still UNCHECKED: X-ray normal for 2 to 3 weeks in stress fracture; low-risk return at 6 to 8 weeks; haemarthrosis within about 2 hours; 12 weeks of tendon loading; National Anti-Doping Act year; AAOS cuff guideline wording.

Book check 26 Dec 2026 (Bailey & Love 28e ch 35, pp 472-499; ch 36, pp 500-507): confirmed active against passive, Lachman, posterior sag, collateral stress, Simmonds (tiptoe can mislead), leg length, painful arc, Froment, gaits, Ottawa sites; corrected nothing; added anterior cruciate pop, MRC power scale, absent pulse before planned surgery, Beighton score, Spurling, moving valgus stress, ankle drawer and calf squeeze; book differs on the Ottawa weight-bearing rule (then or now; note keeps then and now). Not in these chapters, so still UNCHECKED: X-ray delay and return times in stress fracture, haemarthrosis within 2 hours, 12 weeks of tendon loading, Anti-Doping Act year, AAOS wording.

Deepened 26 Dec 2026: introduction, how to do each test, effusion tests, reasons for the cut-offs, Ottawa detail, concussion explained, one new question (`q-ox-ottawa`), three pictures. No limit or old answer key changed.
New facts checked: Lachman more sensitive than most other tests, compared in PMC12777710 and PMC13851328; tenderness over 5 cm or more in medial tibial stress syndrome (PMC13785399, PMC12922045); SCAT6 for the first 72 hours, detects and does not clear (PMC13604428, PMC13564861); orientation questions (PMC13843019); neuromuscular training and ankle injury, risk ratio 0.45 (PMC13437404).
UNCHECKED, plain teaching: Phalen held for a minute; Trendelenburg stance for half a minute; a limp counts as a step in the Ottawa rules; hamstring tears late in the leg swing.
Rejected pictures: Trendelenburg and Thomas photographs in PMC9076795 (branded posters in view); shoulder tests in PMC13566503 (patient's face); Thomas test in PMC8310997 (undressed child).

## Drawings wanted

- After `b-ox-lower`: Trendelenburg from behind, normal and positive. Labels: standing leg, weak gluteus medius, dropped side.
- After `b-ox-lower`: Thomas test. Labels: flat spine, good hip bent fully, angle of the other thigh to the couch.
- After `b-ox-lower`: Lachman hand positions, and posterior sag seen from the side. Labels: knee 20 to 30 degrees, hand on thigh, pull on tibia; sagging tibial edge.
- After `b-ox-ottawa`: ankle and foot with the four bony points to press. Labels: back edge and tip of each malleolus (6 cm), navicular, fifth metatarsal base.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| ulnar-palsy-interosseous-wasting-hand | https://pmc-oa-opendata.s3.amazonaws.com/PMC10476434.1/12893_2023_2173_Fig1_HTML.jpg | Severe ulnar neuropathy: interosseous and first web space wasting (Figure 1) | Photo: BMC Surg 2023;23:268, CC BY 4.0, via PMC | 8ff491ae8e03e82eb2e7eacd58001d44beec0cb8319e6ac3d1773b5b187589b4 |
| achilles-rupture-repair-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13364573.1/fmed-13-1829337-g001.jpg | Sagittal ankle MRI: Achilles tendon rupture before and 3 months after repair (Figure 1) | MRI: Front Med 2026;13:1829337, CC BY 4.0, via PMC | abf2f683fc7dce8a7d0e11bc72814711a188292e0abf3e960f9eb2e45347fa33 |
| tibia-anterior-stress-fracture-black-line-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC9675911.1/cureus-0014-00000030537-i01.jpg | Lateral X-rays: anterior tibial stress fractures of both legs (Figure 1) | X-ray: Cureus 2022;14(10):e30537, CC BY 4.0, via PMC | 3595abf12c0010336e57365bb1d08ba7890c84b738833efd266b84ff7c34c23f |
