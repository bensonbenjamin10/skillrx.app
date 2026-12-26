# Media plan: kneedis-ligament-meniscus-arthritis

- `h-knee-acute`: image `b-knee-lipo-image`.
- `h-knee-soft`: image `b-knee-segond-image`.
- `h-knee-patella`: none, the Schatzker table teaches it. Line drawings of the six types would help later.
- `h-knee-oa`: none, the algorithm `b-knee-oa-alg` teaches the choice.

## Coverage map
- Haemarthrosis, fat-fluid level, Ottawa knee rule -> `b-knee-swell`, `b-knee-fat-pearl`, `b-knee-ottawa`
- Extensor mechanism, patellar fracture -> `b-knee-ottawa-use`
- Cruciate, collateral and corner injuries, ACL surgery -> `b-knee-ligaments`, `b-knee-acl`, `b-knee-acl-steps`
- Knee dislocation, popliteal artery -> `b-knee-disloc-trap`
- Meniscal tears, locked knee, Baker cyst -> `b-knee-meniscus`, `b-knee-degenerative`
- Patellar instability and pain -> `b-knee-patella`
- Tibial plateau fracture -> `b-knee-schatzker`, `b-knee-plateau`
- Arthritis, osteotomy, partial and total replacement, complications -> `b-knee-oa` to `b-knee-tkr-problems`, `b-knee-india`
- Left out: knee examination and sports rehabilitation (note on orthopaedic examination and sports injuries); septic arthritis (bone and joint infection note); bursitis; osteochondritis dissecans, Osgood-Schlatter and discoid meniscus (space); distal femoral fractures (extremity trauma note).

## Verify
Facts marked 'recalled' were written from memory and not looked up in this build.

- Confirmed while building (Europe PMC): vascular injury about 18% and index 0.9 (PMC13150330); KANON and ACL SNNAP direction of effect (PMC13163805); TT-TG about 17 to 20 mm (PMC13290059); knee implant price cap 2017, renewed, no hip cap (PMC13741027).
- Recalled, check: about half of the KANON rehabilitation arm had later surgery; return to sport at 9 months; FIDELITY 2013; TOPKAT cost and 5-year function; EPCAT II regimen after knee replacement (rivaroxaban 10 mg for 5 days, then aspirin 81 mg for 9 days); 8 in 10 total knees at 25 years; up to 1 in 5 dissatisfied; plateau step 2 to 3 mm; manipulation at 6 to 12 weeks; early infection window about 4 weeks (medicine note uses symptoms under 3 weeks or implant under 30 days).
- Agrees with the medicine osteoarthritis note: age 45, topical NSAID first, no washout, no steroid injection within 3 months, no refusal on age or weight.

### Review (25 Dec 2026, separate reviewer)
- Confirmed: KANON at 5 years (PMC3553934), about half operated by then (PMC11234700); EPCAT II doses and days (PMID 29466159) and its exclusion of high-risk patients (PMC13301266); TOPKAT (PMC6727069); 25-year survival 82% total, 70% partial (PMC6381229); 9 months before pivoting sport (PMC13877527); up to 20% dissatisfied (PMC13823138); plateau step over 2 mm commonly used but debated (PMC13737696, PMC12698747).
- Added: EPCAT III, 2026 (PMID 42437501); COMPARE, 2021 (PMC10797880); high-risk patients need an anticoagulant; dial test at 30 and 90 degrees.
- Pictures: both sha256, licences and captions checked; no names or numbers in the margins.
- UNCHECKED: manipulation at 6 to 12 weeks; FIDELITY not reopened; the current NPPA ceiling. The 4-week infection window is close to the bone infection note (implant under 30 days).

- Book check 26 Dec 2026 (Bailey & Love 28e ch 40, pp 562-567): confirmed Lachman and pivot shift, rehabilitate first and reconstruct for instability, outer-third repair, osteotomy for young one-compartment disease, femoral tunnel too far forward, total knee survival (82% beyond 20 years), partial knees revised more; corrected nothing; added fixed deformity under 15 degrees for a partial knee, protection after meniscal repair, cartilage defect options, implant constraint, tunnel error limits bending; book differs on arthroscopy for a degenerative tear (considered if conservative care fails) and full sport after ACL surgery (up to a year), note kept. Still open: manipulation at 6 to 12 weeks, FIDELITY, current NPPA ceiling (not in the book).

## Pictures to import
| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| kneedis-lipohaemarthrosis-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC8418818.1/cureus-0013-00000016946-i02.jpg | CT of the knee: fat-fluid level of lipohaemarthrosis (Figure 2) | CT: Cureus 2021;13(8):e16946, CC BY 4.0, via PMC | 0ad30fa57feba889086b76f11902c84eaf7d7d67dd0308c25e9834714c49eca1 |
| kneedis-segond-fracture | https://pmc-oa-opendata.s3.amazonaws.com/PMC12007960.1/cureus-0017-00000080849-i01.jpg | Segond fracture on AP radiograph of the right knee (Figure 1) | Radiograph: Cureus 2025;17(3):e80849, CC BY 4.0, via PMC | a4fa27d2e02d2a95f85ed2aa335fc16d29878a0d376f35283346ec68f08b23b7 |

