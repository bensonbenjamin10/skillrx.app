# Media plan: back-spinal-tuberculosis-discitis

- `h-pts-path`: none. Patterns are a table; the kyphosis formula is text.
- `h-pts-dx`: image `b-pts-mri`, thoracic tuberculosis with a prevertebral abscess (reused from the surgery note).
- `h-pts-rx`: none. Drugs and follow-up are lists.
- `h-pts-para`: algorithm `b-pts-op`.
- `h-pts-pyo`: none. Text is enough.

No active lesson: the algorithm carries the decision.

## Coverage map

- Spread, patterns, abscess tracks, growth of the kyphosis, formula -> `h-pts-path`
- Signs, tests, biopsy, differential diagnosis -> `h-pts-dx`
- Regimen, middle path, follow-up, resistance, India -> `h-pts-rx`
- Paraplegia, Tuli grades, at-risk signs, operation -> `h-pts-para`
- Pyogenic discitis, epidural abscess, child -> `h-pts-pyo`
- Left out: steroids for cord involvement (no guideline read that settles it), drug-resistant regimens (per NTEP), osteotomy technique in healed kyphosis, cervical and craniovertebral disease in detail.

## Verify

Checked 25 Dec 2026:
- 2HRZE and 10HRE, 12 months, up to 18; pyridoxine 10 mg: FACTS.md; ICMR paediatric workflow PDF (icmr.gov.in, March 2022, read).
- Pain over 6 weeks, 3 and 4 month rule, four drugs up to 4 months, contrast MRI before stopping, culture in saline, surgical indications: ICMR adult and paediatric workflow PDFs (read).
- 6 months accepted by the 2025 consensus; at-risk signs, two or more: PMC13535057.
- 4 to 6 weeks without improvement: repo note (PMC13535057).
- Formula 5.5 + 30.5X, 60 degrees, 3 to 5%: PMC6295815, PMC2852082. Buckling under 10, over 100 degrees: PMC10510092.
- Skip lesions up to 20%: PMC13323291. Xpert 77% (66 to 86) and over 99%, composite standard: PMC13785065.
- Tuli grades: PMC12973029, PMC10251269.
- Epidural abscess, 24 to 36 hours: PMC7595828. Disc narrowing at 2 to 4 weeks in a child: PMC10693843.
- Pyogenic doses: FACTS.md. 6 weeks, biopsy rules, fever absent in half: medicine note osteomyelitis-bone-infection (IDSA 2015).
- Standard teaching: abscess tracks, coin test, knuckle and gibbus, approaches and structures at risk, two levels of screws.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| spinedis-tb-prevertebral-abscess-mri (reused, same wording) | https://pmc-oa-opendata.s3.amazonaws.com/PMC12507386.1/cureus-0017-00000091815-i02.jpg | Sagittal MRI: thoracic spinal tuberculosis with a prevertebral cold abscess (Figure 2) | MRI: Cureus 2025;17(9):e91815, CC BY 4.0, via PMC | a763d6e9d2571fa9a2b29eb8241436539902a6d5c6d4c2cf751c27f7f49bf92e |

### Review

Independent review, 25 Dec 2026 (claude-opus-5-6). Whole note, every question, card and table read.

- Confirmed in the source: 2HRZE and 10HRE, 12 to 18 months (PMC13553976); 6 months in the 2025 consensus (PMC13535057); formula, 60 degrees, 3 to 5% (PMC6295815); buckling under 10 years (PMC10510092); skip lesions 20% (PMC13323291); Tuli grades (PMC12973029); epidural abscess 24 to 36 hours (PMC7595828). FACTS.md values match.
- Corrected: Xpert accuracy (note said 81% and 99%; the source gives 77% and over 99%), in the table and the card.
- Added: first antibiotics in epidural abscess, vancomycin with ceftriaxone (PMC7595828, PMC13535036), no dose; the classic 2 year line between early and late paraplegia.
- Picture: sha256 match, reused wording, CC BY 4.0.
- Removed: nothing.
- UNCHECKED: abscess tracks, coin test, gibbus terms, 2 year line, approaches (standard teaching).
- Not opened again by the reviewer: ICMR workflow PDFs (3 and 4 month rule, 4 to 6 weeks; both agree with the reviewed surgery note).
