# Media plan: donovanosis (topic 1 of 1, Harrison's 21e ch. 173)

Wave 3 light note, kept very short. One line per level-1 section: the media it carries, or none and why. 1 picture
(reused), no video, no active lesson.

- `h-don-what`: none. Genital ulcer photographs were not sought (identifiability, and the smear is the teaching sign).
- `h-don-dx`: one picture after `b-don-smear`: Giemsa smear with Donovan bodies inside a mononuclear cell.
  **Reused** from `sti-pid-ulcers-prevention` (library id `sti-donovan-bodies-giemsa`): same file, title and credit
  copied exactly (BRIEF, reused pictures). Already imported; no new import needed.
- `h-don-rx`: none. Regimens are text.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| sti-donovan-bodies-giemsa (already imported for sti-pid-ulcers-prevention; reuse) | https://pmc-oa-opendata.s3.amazonaws.com/PMC8008893.1/1678-9849-rsbmt-54-e0436-2020-gf1.jpg | Giemsa-stained smear showing Donovan bodies in Klebsiella granulomatis infection (Figure 1) | Micrograph: Rev Soc Bras Med Trop 2021;54:e0436-2020, CC BY 4.0, via PMC | d51ee149841ab537dae866c78fade949e44fefad7ac16f307ea75102f8354408 |

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 173, page 1334. Original writing; guidelines named only.
- Tuning: 3 sections, 18 blocks (15 non-heading), 4 questions (1, 1, 2), 8 cards (3, 2, 3), 1 picture (reused),
  0 lessons. Warm-up: `q-don-ulcer`, `q-don-smear`.
- Cross-reference by title: "STIs: PID, genital ulcers, gonorrhoea resistance and doxy-PEP" (other genital ulcers,
  syndromic kits). Kept consistent with its donovanosis regimen (azithromycin, CDC 2021).

## Verify

1. CDC 2021 regimens: azithromycin 1 g weekly or 500 mg daily for at least 3 weeks and until healed; alternatives
   doxycycline, co-trimoxazole DS, ciprofloxacin 750 mg twice daily, erythromycin base 500 mg four times daily;
   gentamicin added if no improvement within the first days.
2. Donovan 1905, Madras: citation details (Indian Med Gaz 1905;40:411-14) and that he was in the Indian Medical
   Service.
3. NACO 2014 RTI/STI guideline title; that the syndromic genital ulcer kit uses single-dose azithromycin and that
   non-healing ulcers are referred for further tests.
4. Pregnancy: erythromycin or azithromycin (CDC 2021); IUSTI 2016 title.

## Review (reviewer agent, 17 Dec 2026)

Checked against CDC STI Treatment Guidelines 2021 (cdc.gov/std/treatment-guidelines/donovanosis.htm) and NACO
National Technical Guidelines on STI and RTI, 2024 (naco.mohfw.gov.in), which replaces the 2014 RTI/STI guideline.

Fixed:
- 1: CDC 2021 alternatives are doxycycline, erythromycin base and co-trimoxazole DS only. **Ciprofloxacin removed**
  (it was in CDC 2015, not 2021). CDC 2021 says "addition of another antibiotic ... can be considered" and no longer
  names gentamicin: text, summary and cards now say "consider a second antibiotic (gentamicin in older guidance)".
  NACO 2024 lists the same four regimens, until all lesions heal.
- 3: NACO 2014 citation replaced by NACO 2024. NACO 2024 Kit 3 (white) = benzathine penicillin 2.4 MU plus
  azithromycin 1 g; its GUD flowchart treats non-response at 1 week as LGV (doxycycline 21 days), it does not send a
  Donovan smear. India block rewritten to say so (doxycycline 3 weeks also covers donovanosis).
- 4: CDC 2021 pregnancy: a macrolide (erythromycin or azithromycin); avoid doxycycline and sulfonamides late in
  pregnancy. Card c-don-preg corrected (it said "consider adding gentamicin").
- 2: Donovan's paper is cited as Donovan C. Medical cases from Madras General Hospital. Ulcerating granuloma of the
  pudenda. Indian Med Gaz 1905;40:414 (An Bras Dermatol review). The page "411-14" could not be confirmed; changed to
  414. Donovan was commissioned in the Indian Medical Service in 1891 (confirmed).

Picture: looked at the S3 original (sha256 matches, 655 x 435, PMC8008893 licence CC BY). Title and credit match the
first import in sti-pid-ulcers-prevention exactly. The article caption says only "Donovan bodies (black arrow)", and
the arrowed host cell is not clearly mononuclear at this resolution, so this note's caption and alt now say "inside a
cell ... among many neutrophils" instead of "inside a mononuclear cell". (The sti-pid-ulcers-prevention caption has
the same wording; not edited here, flagged to the content head.)
IUSTI 2016 not re-checked (named only as a guideline).
