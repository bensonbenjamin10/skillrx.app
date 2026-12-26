# Media plan: rheumatoid arthritis, ankylosing spondylitis and juvenile arthritis for the surgeon

- `h-ras-come`: none. Assessment and order are lists.
- `h-ras-drugs`: none. A timing table.
- `h-ras-neck`: image `b-ras-neckimg` (reused, already in the library) and algorithm `b-ras-neckalg`.
- `h-ras-limbs`: none. Tables by problem and joint. No open hand picture was looked for beyond the time limit.
- `h-ras-spa`: none found clear enough in the time.

## Coverage map

- Assessment, X-ray grade, order of operations: `h-ras-come`
- Methotrexate, steroid, biologics, JAK inhibitors, infection: `h-ras-drugs`
- C1 to C2, vertical settling, subaxial slip, classes, fusion: `h-ras-neck`
- Hand, wrist, elbow, shoulder, hip, knee, hindfoot, forefoot: `h-ras-limbs`
- Ankylosing spondylitis (fracture, hip, stoop), juvenile arthritis: `h-ras-spa`
- Left out: choosing and dosing the drugs for the disease itself; psoriatic arthritis; detail of each replacement (regional notes).

## Verify

Checked 25 Dec 2026:

- All drug timings, 3 days for JAK inhibitors, restart at about 14 days, usual steroid dose and its exceptions: ACR/AAHKS 2022 summary, aahks.org "Periop Management of Antirheumatic Drugs" PDF.
- Replacement infection about 4 times osteoarthritis (hazard ratio 4.08, Mayo cohort); prednisolone above 10 mg a day: PMC13380023. Cefazolin and 3 months after injection: FACTS.md.
- Neck: AADI 3 mm, PADI 14 mm, Ranawat 13 mm, McGregor 4.5 mm, Redlund-Johnell 34 and 29 mm, canal 14 mm, cord space 13 mm, angle 135 degrees, classes: emedicine.com/orthoped/topic551.htm. Subaxial 3.5 mm: PMC12594712.
- Elbow limits 5 kg and 1 kg (one centre): PMC13103257. Forefoot fusion with head resection: PMC12071480, PMC10730808.
- Pedicle subtraction up to 45 degrees: PMC13220003. Hip or spine first, and cup opening falling after osteotomy: PMC13199752.
- Heterotopic bone: indomethacin 25 mg three times daily, 6 weeks in a trial: PMC12134758; 7 to 8 Gy within 4 h before or 72 h after: PMC11979413.
- Fractures mostly low in the neck, epidural haematoma: PMC13135419.
- Uveitis every 3 months, high-risk group: PMC13637271, PMC13749398.

Standard teaching (not opened in a source): Larsen grades, order of operations, Nalebuff types, Vaughan-Jackson and Mannerfelt, protrusio technique, pelvic roll and anterior dislocation, ILAR groups, hexacetonide lasting longest, half of neck rotation at C1 to C2.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| ra-atlantoaxial-flexion-xray (already in the library) | https://pmc-oa-opendata.s3.amazonaws.com/PMC13083769.1/ar-41-2-100_f001.jpg | Lateral cervical spine X-ray in flexion: anterior atlantoaxial subluxation, atlanto-dens interval 4.0 mm (Figure 1) | X-ray: Arch Rheumatol 2026;41(2):100-7, CC BY 4.0, via PMC | dd68d424c14095ef09ba6e9b3b51d221678b7f4270735488b7845e50512aed3b |

777 x 485 px, CC BY in the PMC open-data JSON, viewed. Title and credit copied from the ra-diagnosis note.

### Review

Independent review, 25 Dec 2026.

- Confirmed by opening the source: every drug timing, 3 days, 14 days, steroid rule and exceptions (AAHKS summary PDF); all neck numbers (emedicine topic551); subaxial 3.5 mm (PMC12594712); infection hazard 4.08 and 10 mg prednisolone (PMC13380023); elbow limits (PMC13103257); 45 degrees (PMC13220003); cup opening (PMC13199752); indomethacin (PMC12134758) and radiation (PMC11979413); uveitis every 3 months and its risk group (PMC6777949).
- Added: X-ray signs of ankylosing spondylitis, Andersson lesion, psoriatic and reactive arthritis in `b-ras-asfilm`; surgery advised by authors from a front gap of 8 to 10 mm (emedicine topic551).
- Corrected: none. Removed: none.
- Picture downloaded, viewed, sha256 and CC BY match.
- UNCHECKED: Larsen and Nalebuff wording, order of operations (standard teaching).
