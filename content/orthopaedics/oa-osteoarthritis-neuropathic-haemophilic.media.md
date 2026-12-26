# Media plan: osteoarthritis, Charcot joint, haemophilic arthropathy

- `h-oan-what`: none. Grades are tables; the example films found were model outputs or multi-panel research figures.
- `h-oan-treat`: algorithm `b-oan-alg`.
- `h-oan-charcot`: image `b-oan-charcot-image`.
- `h-oan-haem`: image `b-oan-haem-image`.

## Coverage map

- Cartilage, ageing and OA, secondary causes, diagnosis, Kellgren-Lawrence, Outerbridge: `h-oan-what`
- Core care, drugs, injections, arthroscopy, choice of operation, osteotomy, fusion, India: `h-oan-treat`
- Neuropathic joint: causes by joint, Six Ds, Eichenholtz, Brodsky, infection, surgery: `h-oan-charcot`
- Haemophilic arthropathy: films, stages, acute bleed, synovectomy, factor cover, replacement, pseudotumour: `h-oan-haem`
- Left to other notes: hip and knee replacement technique and complications, thumb base OA, diabetic foot detail, factor pharmacology.

## Verify

Checked 25 Dec 2026:

- Age 45, stiffness 30 minutes, weight loss 10% better than 5%, topical then oral NSAID with a proton pump inhibitor, paracetamol and weak opioids not routine, strong opioids, steroid relief 2 to 10 weeks, no lavage or debridement: nice.org.uk/guidance/ng226/chapter/recommendations. Hyaluronan "do not offer", ESCEO differs: PMC12806583, PMC13601406.
- STEP 9 (2.4 mg weekly, 68 weeks, 13.7 v 3.2%, WOMAC pain 41.7 v 27.5): PMC13466628, PMC13852985.
- Triamcinolone 40 mg every 3 months for 2 years, more cartilage loss: PMC12711363, PMC12089009. No replacement within 3 months: FACTS.md; PMC13589641.
- Diclofenac 1% gel 4 g to the knee four times a day, blood levels about 17 times lower: PMC12513045.
- Fujisawa point 62 to 62.5%: PMC13825408, PMC13435420.
- India, 28.7%: PMC13882257 (cites the 2016 study).
- Charcot shoulder, 76 to 81% from syringomyelia: PMC13656534. Charcot knee replacement, complications 30.56%, revision 11.11%: PMC13818356. More than 2 degrees C warmer, non-removable knee-high cast: repo (footank note, IWGDF 2023).
- Joint bleed 40 to 60%: repo (coag-haemophilia). Factor levels for major surgery, A and B: PMC8791143 table 1 (adapted from WFH 2020); A also PMC13587490.
- Thromboprophylaxis not routine, case by case: PMC13720666. Infection 6 v 1.2%, bleeding 25 v 3%, survival: PMC13499158. Isotopes: PMC9299781, PMC9788214.
- Standard teaching, from knowledge: cartilage layers and ageing table, Kellgren-Lawrence, Outerbridge, Eichenholtz, Brodsky, Arnold-Hilgartner (partly PMC6125749), Pettersson 0 to 13, ankle fusion position (no angles given), Rosenberg view, review after about 3 months, McAlindon and Arnold-Hilgartner paper names.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| oan-charcot-shoulder | https://pmc-oa-opendata.s3.amazonaws.com/PMC13463264.1/cureus-0018-00000112565-i01.jpg | Charcot shoulder with humeral head deformity and loose bodies, in syringomyelia (Figure 1) | Radiograph: Cureus 2026;18(7):e112565, CC BY 4.0, via PMC | 772738ee5098f993c4c37bdf5c347bf5f9c200daa9d101d77a4eed1d06ecbff9 |
| oan-haemophilic-knee | https://pmc-oa-opendata.s3.amazonaws.com/PMC9276882.1/10195_2022_648_Fig5_HTML.jpg | Haemophilic arthropathy of the knee before and after total knee arthroplasty (Fig. 5) | Radiographs: J Orthop Traumatol 2022;23(1):31, CC BY 4.0, via PMC | d0ed812e2705fd0ed8c26888af46baeace347ce1567c6b94d76d1b14c339476c |

### Review

Reviewed 25 Dec 2026 by a different agent.

- Confirmed (sources opened): factor levels A and B (PMC8791143 table), STEP 9 (PMC13466628), diclofenac gel 4 g four times a day (PMC12513045), triamcinolone trial (PMC13513164, PMC12711363), Charcot shoulder 76 to 81% (PMC13656534), Charcot knee series (PMC13818356), Fujisawa (PMC13825408), non-removable knee-high cast, total contact cast first, no bisphosphonate or denosumab (IWGDF 2023 PDF), clot drugs case by case (PMC13720666), infection 6 v 1.2% (PMC13499158), no injection within 3 months (FACTS.md, PMC13589641). NICE recommendations page did not open for the reviewer; the rationale page shows no locked-knee exception.
- Corrected: "unless locked" was given as NICE's exception; it is not. Haemophilia bleeding "25% against 3%" removed (the same paper gives 32% for knees). Blood precautions now for every patient.
- Added: total contact cast by name, drugs not to use in active Charcot, partial knee replacement.
- UNCHECKED: Pettersson 0 to 13; six Ds; layers of cartilage.
- Pictures: downloaded, sha256 and CC BY licence match, captions and alt text match what is seen, no face or patient name.
