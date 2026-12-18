# Media plan: asymptomatic bacteriuria, pregnancy, catheters, recurrent UTI and prostatitis (topic 2 of 2, ch. 135)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture (18 Dec picture pass), no
video, no active lesson (the chapter's one lesson is in `uti-cystitis-pyelonephritis`).

- `h-u2-asb`: none. Who to treat is a table; there is nothing to see.
- `h-u2-preg`: none. Drug safety is a table; an ultrasound of physiological hydronephrosis of pregnancy would teach a
  little but was not looked for within the chapter's time cap.
- `h-u2-cauti`: none. A photo of a closed drainage system with the bag below the bladder would teach prevention, but
  stock photos show brand names; a simulated teaching image is a candidate (ADR-0010).
- `h-u2-recur`: `b-u2-abscess-mri` after `b-u2-abp` (kind: scan; 18 Dec picture pass), an axial T2 MRI of a large
  prostatic abscess, the complication the text says to image for. The NIH categories are a table.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| prostatic-abscess-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13789244.1/cureus-0018-00000118432-i02.webp | T2 MRI of a large liquefied prostatic abscess (Figure 2) | MRI: Cureus 2026;18(10):e118432, CC BY 4.0, via PMC | 3e05a1aaceab1445931c050d0bd76e460ffe9255fb227a423a523400627c9d8e |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 135; `source.pages` is the whole chapter, 1070 to 1077. Topic 1 is
  `uti-cystitis-pyelonephritis`; definitions, durations and resistance there are not repeated here, and the two agree
  (IDSA 2025 about 7 days; complicated means beyond the bladder).
- Tuning: 4 sections, 31 blocks, 6 questions (1, 1, 2, 2), 15 cards, 0 pictures, 0 lessons.

## Verify

1. IDSA 2019 ASB: list of groups (pregnancy and urological procedures treated; older adults, diabetes, catheters,
   spinal cord injury, renal transplant over 1 month, non-urological surgery, arthroplasty not treated); delirium
   advice; treatment 4 to 7 days in pregnancy.
2. ASB prevalence figures (a fifth or more of older community women; up to half in nursing homes).
3. Pregnancy: untreated ASB to pyelonephritis 20 to 35%; screening at 12 to 16 weeks; nitrofurantoin avoided from about
   36 to 38 weeks (ACOG wording is "near term"); first trimester only if no alternative.
4. CAUTI: 3 to 7% a day bacteriuria; replace catheter in place over 2 weeks (IDSA 2009); 10^3 CFU/mL; 7 days (IDSA
   2025 replaces 7 vs 10 to 14).
5. Candiduria treatment indications (IDSA candidiasis 2016).
6. EAU 2025 recurrent UTI definition and the order of measures; fluid trial (Hooton 2018, 1.5 L extra); ALTAR
   (Harding 2022); MERIT D-mannose (Hayward 2024); cranberry Cochrane 2023.
7. Acute bacterial prostatitis 2 to 4 weeks (EAU 2025); chronic bacterial prostatitis 4 to 6 weeks of FQ.
8. EAU 2025 recommendation of transperineal biopsy to reduce infection.
9. India blocks: ICMR stewardship (2018) and Indian ASB-in-pregnancy prevalence "roughly 5 to 10%" are general,
   not quoted from a single statement.

## Review (reviewer agent, 15 Dec 2026)

- IDSA 2019 ASB (items 1, 3): groups, delirium advice, 4 to 7 days in pregnancy, 20 to 35% pyelonephritis: confirmed.
  Item 2 corrected: older community women about 10 to 20% (IDSA 2019 range 10.8 to 16%), not "a fifth or more".
- CAUTI (item 4): 7 days kept, but IDSA 2025 notes catheterised patients were excluded from short-course trials;
  `i-dur` now says 10 to 14 days if the response is delayed or the catheter stays. Consistent with topic 1.
- Items 5 to 8 (candiduria, EAU recurrent UTI and prostatitis, transperineal biopsy, ALTAR, MERIT, Hooton): consistent
  with sources named; not changed. Item 9 remains general.
