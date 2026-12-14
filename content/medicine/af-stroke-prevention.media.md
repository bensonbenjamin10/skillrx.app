# Media plan: af-stroke-prevention (topic 2 of 2: AF, preventing the stroke)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture placed
(open licence, CC BY), no video, no active lesson (the chapter's lesson is in `af-mechanisms-rhythm`).

- `h-afs-who`: none. The score is a table; a picture would repeat it.
- `h-afs-bleed`: none. HAS-BLED and reversal are tables.
- `h-afs-drugs`: one picture. `b-afs-laa-thrombus-image`, after `b-afs-vka-needed`: transoesophageal echo of a
  left atrial appendage thrombus in a young woman with rheumatic mitral stenosis and AF. Why: it shows where AF clots
  form, and ties the VKA rule for mitral stenosis to a real Indian-pattern patient.
- `h-afs-laao`: none placed. A fluoroscopy or TOE picture of an appendage occluder would teach the device; none was
  sourced within the chapter's time cap. Candidate for the content head.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| af-laa-thrombus-tee | https://pmc-oa-opendata.s3.amazonaws.com/PMC13806313.1/cureus-0018-00000118613-i03.webp | Transoesophageal echo: left atrial appendage thrombus in rheumatic mitral stenosis with atrial fibrillation (Figure 3) | Echo: Cureus 2026;18(10):e118613, CC BY 4.0, via PMC | 523802a545f490fa48ce720173a4362c5db19f2e6ee9c65e88504009fb1ba5b3 |

Licence checked on the PMC open-data JSON: `license_code` "CC BY". Size 1600 x 1290. No names or faces visible.

## Drafting notes (author, 14 Dec 2026)

- Source: Harrison's 21e, chapter 251 (pages 1903 to 1909). Own words; guidelines ESC 2024 AF and 2023
  ACC/AHA/ACCP/HRS AF. Scope: stroke and bleeding risk, DOAC vs VKA, VKA-only groups, AF with PCI, LAAO, AF in India.
- Tuning: 4 sections, 40 blocks, 10 questions (3, 2, 3, 2), 17 cards (5, 4, 5, 3). Warm-up: `q-afs-score`,
  `q-afs-ms`.

## Verify

1. CHA2DS2-VA thresholds (ESC 2024: 2 or more class I, 1 class IIa); ACC/AHA 2023: 2 or more men / 3 or more women
   recommended, 1 men / 2 women reasonable.
2. "About two thirds" stroke reduction with warfarin; AVERROES bleeding with aspirin similar to apixaban.
3. ESC 2024: anticoagulation regardless of score in HCM and cardiac amyloidosis.
4. ARTESIA / NOAH-AFNET 6 results and ESC 2024 class IIb wording for device-detected subclinical AF.
5. HAS-BLED item definitions (systolic above 160; labile INR as TTR below 60%; elderly over 65); ESC 2024 class III
   against using bleeding scores to decide on starting or withdrawing anticoagulation.
6. "About 300 falls a year" (Man-Son-Hing, Arch Intern Med 1999: 295).
7. DOAC dose-reduction criteria as tabled (dabigatran 110 mg rules differ between ESC and US labels; dabigatran
   75 mg US dose not mentioned). Edoxaban P-gp inhibitor list left general.
8. INVICTUS (2022): more deaths and more strokes with rivaroxaban; no significant difference in major bleeding.
   RE-ALIGN result as written.
9. INR target for mechanical aortic valve with risk factors 2.5 to 3.5 (ESC/EACTS 2021 uses 3.0 for some; check).
10. ESC 2024 AF with ACS/PCI: triple up to 1 week, up to 30 days if high ischaemic risk; DOAC plus clopidogrel to
    12 months; AFIRE for stable CAD beyond a year.
11. LAAO: ESC 2024 class IIb; ACC/AHA 2023 class 2a (contraindication to long-term OAC from a non-reversible cause);
    PRAGUE-17 non-inferiority to DOACs. LAAOS III about one third lower stroke; ESC 2024 class I for surgical
    occlusion as an adjunct.
12. India: REMEDY "about a fifth" with AF; INVICTUS's share of Indian patients; generic DOAC availability and price
    stated generally; KERALA-AF citation details; acenocoumarol use in India.

## Review (reviewer agent, 14 Dec 2026)

Checked against ESC 2024 AF (with EACTS) and 2023 ACC/AHA/ACCP/HRS AF. Verify items:

1. Confirmed: CHA2DS2-VA 2 or more class I, 1 IIa (ESC 2024); ACC/AHA 2023 thresholds as written.
2. Confirmed: about two thirds stroke reduction with warfarin (Hart, meta-analysis); AVERROES bleeding similar.
3. Confirmed: ESC 2024 OAC regardless of score in HCM and cardiac amyloidosis (class I).
4. Confirmed: ARTESIA (stroke down, bleeding up), NOAH-AFNET 6 (no benefit); ESC 2024 "may be considered" (IIb).
5. HAS-BLED definitions confirmed; ESC 2024 class III against bleeding scores to start or withdraw OAC.
6. Falls: 295 a year (Man-Son-Hing 1999): kept as "about 300".
7. DOAC dose table matches ESC/label criteria in general form; left as written.
8. Confirmed: INVICTUS (Connolly, NEJM 2022) higher death and stroke with rivaroxaban, no difference in major
   bleeding; RE-ALIGN stopped early (more thromboembolism and bleeding).
9. FIXED: mechanical valve INR now "set by valve type, position and risk factors, usually 2.5 to 3.5" (ESC/EACTS 2021,
   ACC/AHA 2020); AF INR 2 to 3 and TTR 70% or more confirmed (ESC 2024; switch to DOAC if low).
10. Confirmed: ESC 2024 AF with ACS/PCI: triple up to 1 week, up to 30 days if high ischaemic risk; OAC plus
    clopidogrel to 12 months; no antiplatelet beyond 12 months in chronic coronary disease (AFIRE).
11. Confirmed: percutaneous LAAO ESC 2024 IIb, ACC/AHA 2023 2a; PRAGUE-17 non-inferior to DOACs; LAAOS III about a
    third lower stroke; surgical occlusion class I adjunct. FIXED: PREVAIL did not meet all non-inferiority
    endpoints; text now says similar protection in long-term pooled PROTECT AF/PREVAIL data.
12. REMEDY (Zuhlke, Eur Heart J 2015;36:1115-22): AF about 22%; INVICTUS enrolled many Indian patients. FIXED:
    KERALA-AF cited as Gopalan BC et al., BMJ Open 2019;9:e025901 (OAC 38.6% at baseline supports under-use).
    Acenocoumarol use and generic DOAC cost stated generally.
Also FIXED: andexanet is licensed for apixaban and rivaroxaban (edoxaban off-label); reversal table says so.
