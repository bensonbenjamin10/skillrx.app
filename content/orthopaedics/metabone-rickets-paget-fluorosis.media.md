# Media plan: metabone-rickets-paget-fluorosis

- `h-mbr-rickets`: `b-mbr-wrist-image`, a film or scan that shows the signs named in the text.
- `h-mbr-adult`: none. A Looser zone film is already used in the medicine note; tables do the work.
- `h-mbr-paget`: none. Skull and tibia films are already used in the medicine note.
- `h-mbr-india`: none. The best fluorosis films found (PMC5495117) are not CC BY.

No active lesson: the algorithm carries the decision.

## Coverage map

- `h-mbr-rickets`: `b-mbr-plate`, `b-mbr-signs`, `b-mbr-film`, `b-mbr-labs`, `b-mbr-treat`, `b-mbr-bowalg`, `b-mbr-surgery`
- `h-mbr-adult`: `b-mbr-om`, `b-mbr-compare`, `b-mbr-tio`, `b-mbr-hpt`, `b-mbr-renal`
- `h-mbr-paget`: `b-mbr-pgpath`, `b-mbr-pgfilm`, `b-mbr-pgdrug`, `b-mbr-pgsurg`
- `h-mbr-india`: `b-mbr-fluor`, `b-mbr-flcare`, `b-mbr-nppcf`, `b-mbr-scurvy`, `b-mbr-scurvysigns`, `b-mbr-other`

## Verify

Checked while building, 25 Dec 2026.

- Rickets vitamin D and calcium doses; adult cholecalciferol; zoledronic acid 5 mg, 15 minutes, clearance 35: FACTS.md, repo notes calcium-hypocalcaemia, paget-zoledronate-dysplasias.
- Burosumab 0.4 (EMA) or 0.8 mg/kg (FDA) every 2 weeks, maximum 2 mg/kg or 90 mg: PMC7136170, PMC9407333.
- XLH surgery after at least 12 months of maximal medical treatment: PMC8378329 (citing the 2019 recommendations). Guided growth 2 to 3 years before maturity: PMC12037658. More recurrence under age 10: PMC10329340.
- Healed nutritional rickets under 8 years, observe at least a year: PMC13051127 (EPOS 2026 abstract OP-43; weak evidence).
- Phosphate normal in days to weeks after tumour excision: PMC10990903. Brown tumours regress after parathyroidectomy: PMC11937820.
- Weak evidence for bisphosphonate before pagetic surgery: PMC10840573. Heterotopic bone and hard bone at hip replacement: PMC9828905. Sarcoma under 1%: repo.
- Fluoride 1.0 and 1.5 mg/L: repo bonemin-pth-vitd-fgf23. Forearm membrane: PMC9450208.
- Scurvy, child, 100 to 300 mg a day: PMC13425545.
- Osteopetrosis drilling: PMC13839675, PMC13337027. No antiresorptive in hypophosphatasia: PMC13728559.
- Standard teaching: signs, named film signs, Looser zone sites, renal bone features, pagetic knee and hip technique, fluorosis surgery advice.
- Left out: timing of bisphosphonate before pagetic surgery, asfotase dose, urine fluoride cut-off, a phosphate or alkaline phosphatase target before osteotomy.

## Pictures to import

Licence read from the PMC S3 record: CC BY for each. Looked at: no face, no patient name, no brand.

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| rickets-wrist-cupping-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13811499.1/cureus-0018-00000118677-i03.webp | Lateral wrist radiograph in nutritional rickets: metaphyseal cupping and fraying (Figure 3) | Radiograph: Cureus 2026;18(10):e118677, CC BY 4.0, via PMC | 5ad1428435f03903d466b1cbc241be31d6e9db5519449a0f3fbc21178ad338e0 |

### Review

Reviewed 25 Dec 2026 by a different agent.

- Confirmed (sources opened): burosumab (PMC7136170), surgery after 12 months of best treatment (PMC8378329), guided growth 2 to 3 years before maturity (PMC12037658), recurrence under 10 (PMC10329340), scurvy 100 to 300 mg (PMC13425545), osteopetrosis drilling (PMC13839675), forearm membrane (PMC9450208). Vitamin D, calcium, zoledronic acid match FACTS.md. The advice to watch healed rickets under 8 for a year is the conclusion of one prospective study of 109 knees (PMC13051127, OP-43, read), and the note now says so.
- Corrected: renal slip was worded as if pinning waited for elective control.
- Added: causes of osteomalacia (tenofovir: medicine/bonemin note), reasons for parathyroid surgery (medicine/calcium-hyperparathyroidism), Wimberger corner sign.
- UNCHECKED: Trummerfeld and Pelkan wording.
- Pictures: downloaded, sha256 and CC BY licence match, captions and alt text match what is seen, no face or patient name.
