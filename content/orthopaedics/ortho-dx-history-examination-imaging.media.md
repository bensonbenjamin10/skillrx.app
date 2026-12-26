# Media plan: reaching an orthopaedic diagnosis

- `h-odx-history`: none. Pain patterns are a table; nothing here must be seen.
- `h-odx-exam`: drawing `b-odx-lenimg` (true and apparent length), after `b-odx-length`. Trendelenburg and Thomas: see Drawings wanted.
- `h-odx-image`: pictures `b-odx-hipimg` (normal film, T1 and STIR of one hip) and `b-odx-scanimg` (three-phase bone scan with CT); algorithm `b-odx-alg`.
- `h-odx-tissue`: picture `b-odx-lipoimg` (fat-fluid level), after the aspiration steps.

## Coverage map

- History, pain pattern, red flags: `h-odx-history`
- Look, feel, move; deformity terms; range; gait; limb length; Thomas; power; Beighton: `h-odx-exam`
- X-ray, views and lines, CT, MRI, bone scan, DXA: `h-odx-image`
- Bloods, joint fluid, aspiration, biopsy, arthroscopy, India: `h-odx-tissue`
- Left out: osteoporosis treatment (note on osteoporosis and fragility fracture), named tests of each joint (regional notes), tumour staging (note on approach to bone tumours).

## Verify

Checked 25 Dec 2026:

- Aspiration on warfarin, 871 procedures, bleeding 1.5%: PMC9898419.
- Beighton 6 or more before puberty, 5 or more to age 50, 4 or more after: PMC13739981.
- Trendelenburg held for 30 seconds (Hardcastle and Nade): PMC13198614.
- Bone scan late images at 2 to 4 hours: PMC10889833.
- Core needle biopsy yield 91.4%, accuracy 92.7%: PMC13640154.
- BMJ Rapid Recommendation 2017, strongly against arthroscopy in degenerative knee disease: PMC5426368 (title and strength from search result and APTA summary).
- T-score and Z-score use: repo, content/medicine/osteo-diagnosis. Joint fluid ranges: repo, content/medicine/septicarthritis-joint-infection.
- Biopsy rules: repo, content/surgery/bonetum-musculoskeletal-tumours. TB tissue first: repo, content/surgery/boneinf-osteomyelitis-septic-arthritis (ICMR workflow 2022).
- Partly treated septic hips with normal bloods (Lucknow): PMC13552155.
- MRI, or CT, for a suspected hip fracture with normal films: NICE CG124 section 1.1 (read direct; CT if MRI cannot be had within 24 hours).
- Standard teaching: deformity terms, normal ranges, gait types, limb length lines, MRC grades, views and lines (Bohler angle 20 to 40 degrees), MRI signal, CRP peak 2 to 3 days after surgery, portal nerves.


### Review

Independent review, 25 Dec 2026.

- Confirmed by opening the source: warfarin 871 procedures and 1.5% (PMC9898419); Beighton cut-offs (PMC13739981); 30-second Trendelenburg (PMC13198614); late bone scan 2 to 4 hours (PMC10889833); core biopsy 91.4% (PMC13640154). Joint fluid ranges match the medicine note.
- Added: nerve conduction and EMG (can look normal in the first 2 to 3 weeks, PMC13869240) and diagnostic local anaesthetic injection.
- Corrected: none. Removed: none.
- UNCHECKED: portal nerves, ranges of movement, line names, MRI signal table (standard teaching, no treatment depends on them).

### Second pass, builder A, 26 Dec 2026

Points a beginner needs, added: introduction; why each pain pattern hurts; bulge and tap tests; goniometer; five-nerve check; capillary refill; how to do Trendelenburg and Thomas as steps; true and apparent length with a drawing; reading a film in six steps; views explained; T1 and STIR on a real hip; bone scan phases on a real scan; aspirating a knee (position, landmark, steps, success, dry tap, when to stop); abbreviations spelled out.

Sources opened for this pass:
- Knee aspiration, suprapatellar route: supine, knee flexed 15 to 20 degrees, 1 cm above and 1 cm lateral to the superolateral patella, 18 to 20 gauge, 20 to 50 mL syringe, tilt the patella, aim behind it: PMC11554445 (teaching guide, Figures 5 to 8). Superolateral route accuracy, directed behind the patella: PMC8365196, PMC10481686. Lignocaine 3 mg/kg up to 200 mg: FACTS.md. "Stop after a second dry try" is advice, not a sourced number.
- Nerve tests (OK sign, thumb extension, finger abduction, refill under 2 seconds): PMC12699280, PMC4703190, PMC13356031. Deep peroneal, first web space and big toe: PMC13861327.
- MRC grades: PMC13863443, PMC13637972. Bohler angle 20 to 40 degrees: PMC12307035, PMC13317463 (some papers use 25 to 40: PMC13198512).
- CRP peak on day 2 after joint replacement: PMC13644098.
- Galeazzi and tape measurement: PMC11022167. Thomas test, flex the other hip until the lordosis has gone: PMC8310997. Nelaton line and Bryant triangle: PMC4836251, PMC5908576.
- Portal nerves: shoulder PMC13241291, PMC13628179; ankle PMC13894006, PMC13788040; hip PMC13320055, PMC13636762; knee PMC9705394, PMC8477214; elbow, radial PMC9789568, PMC11393436 (posterior interosseous: same nerve, standard teaching).
- Still standard teaching, no treatment depends on it: ranges of movement, gait causes, 60% stance, Shoemaker line, MRI signal.
- No reviewed dose, limit or answer key was changed. Shortened out: the sentence on metal and MRI (kept in the note on operations and implants).

### Review, second pass

Reviewer (not the builder), 26 Dec 2026.

- Confirmed by opening the source: knee aspiration position, entry point, needle, syringe and 45 degree direction (PMC11554445, guide read as images); warfarin 871 procedures, 1.5% (PMC9898419); CRP peak day 2 (PMC13644098); EMG in the first 2 to 3 weeks (PMC13869240); Thomas test end point (PMC8310997); first web space sensation (PMC13861327); Nelaton and Bryant (PMC4836251); Klein line (PMC8025792, PMC4063129); axillary nerve signs (PMC13754499).
- Added: axillary and femoral nerve tests; how to draw the Hilgenreiner, Perkins and Klein lines (Hilgenreiner and Perkins: standard teaching, no treatment depends on it).
- Corrected: two cards (Thomas test, fat globules) pointed to blocks that no longer held the answer; they now point to the step lists. HLA-B27 is "also found", not "common", in healthy people.
- Trimmed for repetition only. No dose, cut-off, answer key or id changed.
- Pictures: all four downloaded and looked at; sha256, size and CC BY 4.0 match; no face or name. Captions checked against the papers' legends.
- UNCHECKED, not care: ranges of movement, gait causes, Shoemaker line, MRI signal table.

## Drawings wanted

- After `b-odx-tren`: back view of a patient standing on one leg, twice: pelvis level (normal), and pelvis dropped on the lifted side (positive). Label the weak gluteus medius on the STANDING side. Open photographs found do not say whether the test is positive.
- After `b-odx-thomashow`: side view of the Thomas test in three steps: arched back hiding the deformity; good hip bent, back flat, other thigh lifted with the angle marked; good hip bent too far with the pelvis tilted. The open photographs show a child, a face or a brand.
- After `b-odx-asphow`: front of the knee with the patella outlined, the entry point 1 cm above and 1 cm lateral to its upper outer corner, the needle direction, and the pouch above the patella.

## Pictures to import

| Library id | S3 file | WxH | Title | Credit | Licence | From | retrievedAt | sha256 |
|---|---|---|---|---|---|---|---|---|
| odx-leg-length-tape-drawing | https://pmc-oa-opendata.s3.amazonaws.com/PMC11022167.1/cureus-0016-00000058443-i06.jpg | 750x482 | Measuring true and apparent leg length with a tape: drawings (Figure 6) | Drawing: Cureus 2024;16(4):e58443, CC BY 4.0, via PMC | cc-by-4.0 | https://pmc.ncbi.nlm.nih.gov/articles/PMC11022167/ | 2026-12-26 | ecad4c694b6281cf7285162f36fd6048d1b4d9384d80496641ca197abc046b52 |
| hipinj-occult-neck-mri (reused: same id as in hipinj-dislocation-neck-trochanteric) | https://pmc-oa-opendata.s3.amazonaws.com/PMC10673107.1/medicina-59-01987-g004.jpg | 701x385 | Occult femoral neck fracture: normal radiograph, T1 and STIR MRI (Figure 4) | Radiograph and MRI: Medicina (Kaunas) 2023;59(11):1987, CC BY 4.0, via PMC | cc-by-4.0 | https://pmc.ncbi.nlm.nih.gov/articles/PMC10673107/ | 2026-12-26 | 2ef20b28220c111981f1a23ec862a35b69cea80fb6087c8c79c0b5f9eecd5dae |
| odx-three-phase-bone-scan | https://pmc-oa-opendata.s3.amazonaws.com/PMC8544734.1/tomography-07-00050-g005.jpg | 729x546 | Three-phase bone scan with SPECT/CT of a distal femoral osteosarcoma (Figure 5) | Bone scan and CT: Tomography 2021;7(4):581-605, CC BY 4.0, via PMC | cc-by-4.0 | https://pmc.ncbi.nlm.nih.gov/articles/PMC8544734/ | 2026-12-26 | e3910ac39a6d6da0507d2791e21543b5f2fc96a62e7b742c0cdc3ba02ccf7e1f |
| kneedis-lipohaemarthrosis-ct (reused, already in the library) | https://pmc-oa-opendata.s3.amazonaws.com/PMC8418818.1/cureus-0013-00000016946-i02.jpg | 750x704 | CT of the knee: fat-fluid level of lipohaemarthrosis (Figure 2) | CT: Cureus 2021;13(8):e16946, CC BY 4.0, via PMC | cc-by-4.0 | https://pmc.ncbi.nlm.nih.gov/articles/PMC8418818/ | 2026-12-25 | 0ad30fa57feba889086b76f11902c84eaf7d7d67dd0308c25e9834714c49eca1 |
