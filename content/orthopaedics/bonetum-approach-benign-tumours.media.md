# Media plan: bonetum-approach-benign-tumours

- `h-bap-read`: none. Three tables and algorithm `b-bap-alg`.
- `h-bap-biopsy`: none. Rules are a list.
- `h-bap-boca`: `b-bap-oo-image`, a film or scan that shows the signs named in the text.
- `h-bap-cyst`: `b-bap-abc-image`, a film or scan that shows the signs named in the text.

No active lesson: the algorithm carries the decision.

## Coverage map

- `h-bap-read`: `b-bap-hist`, `b-bap-site`, `b-bap-lod`, `b-bap-stage`, `b-bap-alg`
- `h-bap-biopsy`: `b-bap-when`, `b-bap-rules`, `b-bap-route`, `b-bap-curet`, `b-bap-margin`
- `h-bap-boca`: `b-bap-oo`, `b-bap-oocare`, `b-bap-oc`, `b-bap-ench`, `b-bap-less`
- `h-bap-cyst`: `b-bap-cysts`, `b-bap-sbc`, `b-bap-abc`, `b-bap-nof`, `b-bap-fd`, `b-bap-lch`, `b-bap-india`

## Verify

Checked while building, 25 Dec 2026.

- Referral before biopsy, track planning, staging, margins: repo bonetum-musculoskeletal-tumours; PMC8750807 (track after open biopsy).
- PARITY, 1 day against 5 days: PMC13509453, PMC12811854.
- Osteoid osteoma ablation 84 to 90% primary success: PMC13571910. Osteoblastoma 2 cm or more: PMC13762300.
- Osteochondroma recurrence about 2%, wait for maturity: PMC11845651, PMC10460259.
- Simple cyst, steroid healed 42% (Wright trial): PMC13126734. Fallen fragment: PMC13773860.
- Aneurysmal cyst, USP6, recurrence 10 to 40%, sclerotherapy, embolisation: PMC13047836, PMC13646818. Denosumab rebound calcium: PMC12177257 (fibrous dysplasia).
- Non-ossifying fibroma, risk above half the bone width: PMC12470324. Observation or curettage for single-site histiocytosis: PMC13804179.
- Fibrous dysplasia, nail rather than plate: PMC13773860. Under 1% malignant change, no radiotherapy: repo paget-zoledronate-dysplasias.
- Standard teaching: Lodwick, Enneking, sites, biopsy routes, concave side of the curve, two-thirds cortical scalloping, cancellous graft failure.
- Left out: steroid and sclerosant doses, ablation temperature, time and safe distance, cyst index.

## Pictures to import

Licence read from the PMC S3 record: CC BY for each. Looked at: no face, no patient name, no brand.

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| osteoid-osteoma-ct-nidus | https://pmc-oa-opendata.s3.amazonaws.com/PMC13485783.1/fmed-13-1890873-g004.jpg | CT findings in osteoid osteoma: nidus, sclerosis and central calcification (Figure 4) | CT: Front Med (Lausanne) 2026;13:1890873, CC BY 4.0, via PMC | 49400d8d8b196fcdc4802544b16c8a47a918fe3b60b2e35beb41652b4d4b0a82 |
| abc-proximal-humerus-fracture-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13256405.1/diagnostics-16-01657-g001.jpg | Radiographs of a proximal humeral aneurysmal bone cyst with pathological fracture in a child (Figure 1) | Radiographs: Diagnostics (Basel) 2026;16(11):1657, CC BY 4.0, via PMC | abc1beee0d6e891ce16c076d3e5bbfe67b27d32f9a62cb7e4f10f9e3fcb43f64 |

### Review

Reviewed 25 Dec 2026 by a different agent.

- Confirmed (sources opened): ablation 84 to 90%, over 95% after a repeat (PMC13571910), osteoblastoma 2 cm (PMC13762300), steroid 42%, 16 of 38 (PMC13126734), aneurysmal cyst recurrence (PMC13047836), non-ossifying fibroma half width (PMC12470324), single-site histiocytosis (PMC13804179). PARITY: infection 15.0% with 5 days, 16.7% with 1 day; antibiotic complications 5.1 v 1.6% (ascopost.com report of the trial). No drug dose in this note. Agrees with surgery/bonetum.
- Corrected: none. Removed: none.
- Added: cap over 2 cm in an adult (surgery/bonetum), vertebral haemangioma signs (PMC13633518).
- UNCHECKED: names of the biopsy routes; Lodwick wording.
- Pictures: downloaded, sha256 and CC BY licence match, captions and alt text match what is seen, no face or patient name.
