# Media plan: Antibiotics in children: choose, dose, review, stop, and keep infection from spreading

- `h-abs-start`: none. A decision tree and a table carry it.
- `h-abs-dose`: none. Tables carry it.
- `h-abs-stop`: none. Course lengths are a table.
- `h-abs-spread`: none. Precautions and return times are tables.

## Coverage map

- Principles of antibacterial therapy (225): need, timing, kill pattern, age and dose, allergy: `b-abs-need` to `b-abs-max`
- Antimicrobial stewardship (226): AWaRe, time-out, course lengths, Indian rules: `b-abs-aware`, `b-abs-timeout` to `b-abs-india`
- Infection prevention and control (216): `b-abs-hands`, `b-abs-prec`, `b-abs-lines`
- Childcare and communicable diseases (217): `b-abs-school`, `b-abs-creche`
- Left out: full drug-by-drug doses and resistance enzymes (they sit with each infection)

## Verify

Confirmed while building:
- Exclusion times: UKHSA exclusion table, December 2026 text read (measles 4 days, mumps and chickenpox 5 days, group A strep 24 hours, diarrhoea 2 days, hepatitis A 7 days, impetigo crusted or 2 days). Crusting for chickenpox as in our varicella note.
- Pneumonia 5 days, fast breathing 3 days: PMC13563637, and our pneumonia note. Short courses as good as long: PMC11491012. Meningitis days: IAP STG 2022 chapter 56 read.
- Penicillin label: under 10% allergic (PMC13260553); supervised oral challenge tolerated in 98.6% of selected children (PMC13713809).
- AWaRe target 70% by 2030 (PMC13787726). Septic arthritis, osteomyelitis, otitis, throat, typhoid lengths and cloxacillin match our own notes. Sepsis timing: DOSES.md.

Reviewer (26 Dec 2026):
- Confirmed: Schedule H1 (third- and fourth-generation cephalosporins, carbapenems, newer fluoroquinolones, TB drugs; separate register) PMC10644113, PMC12729576. NAP-AMR 2.0, 2025 to 2029: PMC13170349; launch 18 November 2025: newsonair.gov.in and press.
- Corrected: wording of both in `b-abs-india`; reference of `q-abs-iso` was a hand hygiene guideline, now the CDC isolation precautions guideline (2007).
- Added: `b-abs-resist` (resistance patterns), `b-abs-team` (stewardship team, prevention), card c-abs-15.
- Standard teaching, UNCHECKED: blood culture volumes (published tables differ by weight); hand rub 20 to 30 and hand wash 40 to 60 seconds; infusion over 3 to 4 hours; co-trimoxazole not before 6 weeks (US sources say 2 months); ceftriaxone with calcium; Gram-negative newborn meningitis 21 days or more; ICMR 2024 resistance (no figure given); drug choice for each resistance pattern; amoxicillin limit of 1 g a dose (same as our pneumonia note; some US guides allow 4 g a day).

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Amoxicillin 1 g a dose: Perth Children's Hospital monograph.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-pkpd-curve | https://pmc-oa-opendata.s3.amazonaws.com/PMC10740758.1/antibiotics-12-01747-g001.jpg | Pharmacodynamic targets: time above MIC, peak and AUC (Figure 1) | Diagram: Antibiotics (Basel) 2023;12(12):1747, CC BY 4.0, via PMC | dd7b6775c25a94192461443bad41961a57983a00bf5bfa524cf82470a16cb29a | after `b-abs-kill`: Makes time, peak and exposure visible on one curve |
| paed-handrub-missed-areas | https://pmc-oa-opendata.s3.amazonaws.com/PMC7937362.1/13756_2021_917_Fig2_HTML.jpg | Hand surface missed by volume of alcohol handrub, with an example (Figure 2) | Chart: Antimicrob Resist Infect Control 2021;10:49, CC BY 4.0, via PMC | fcd552039ea7af768d89a72fa01f42714d7634ac0ac685a8d7a612b3ff20327c | after `b-abs-hands`: Use enough rub, and mind the thumbs and fingertips |
