# Media plan: seizures and epilepsy, classify, find the cause, work up a first seizure (topic 1 of 3, Harrison's 21e ch. 425)

One line per level-1 section: the media it carries, or none and why. 3 pictures placed, no video, no active lesson
(the chapter's one lesson is in `epilepsy-status-epilepticus`).

- `h-epcd-define`: one picture. `b-epcd-absence-eeg` after `b-epcd-syndrome-table`: typical absence seizure, generalized
  3 Hz spike-and-wave in two montages (EEG). Teaches what "generalized, 3 per second, abrupt on and off" looks like.
- `h-epcd-causes`: one picture. `b-epcd-ncc-mri` after `b-epcd-ncc-trap`: solitary ring-enhancing neurocysticercosis lesion
  with oedema and a scolex-like dot (MRI, four sequences). Teaches the single small enhancing lesion of Indian practice.
- `h-epcd-mimic`: none. Seizure versus syncope is a table of history features; a photo of a tongue bite would add little.
- `h-epcd-first`: one picture. `b-epcd-hs-mri` after `b-epcd-mri`: right hippocampal sclerosis on FLAIR, axial and coronal
  (MRI). Teaches why an epilepsy-protocol MRI matters. The first-seizure algorithm is a block.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| epilepsy-absence-3hz-eeg | https://pmc-oa-opendata.s3.amazonaws.com/PMC12574496.1/EPD2-27-803-g013.jpg | Typical absence seizure with generalized 3 Hz spike-and-wave on EEG (Figure 29) | EEG: Epileptic Disord 2025;27(5):803-66, CC BY 4.0, via PMC | d0c917d4c968a79342989bb84521a6fe321a93a3e9d69f7dc6cb9667df133e36 |
| epilepsy-ncc-ring-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13000661.1/cureus-0018-00000103755-i02.jpg | Solitary ring-enhancing neurocysticercosis lesion with perilesional oedema on MRI (Figure 2) | MRI: Cureus 2026;18(2):e103755, CC BY 4.0, via PMC | a65fb7120b975b479ae15d35ceb9f86018a1a4e8ed1fb2574e2bd25bc74efe74 |
| epilepsy-hippocampal-sclerosis-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13097552.1/PCN5-5-e70321-g004.jpg | Right hippocampal sclerosis on FLAIR MRI (Figure 3) | MRI: PCN Rep 2026;5(1):e70321, CC BY 4.0, via PMC | ef26c069f5b9bbcb37e01813ccab51e0af46449a2142fe2a503c160923842c55 |

All three licences read from the PMC open-data JSON: `license_code` "CC BY". Sizes: EEG 709 x 729, NCC MRI 750 x 945,
hippocampal MRI 666 x 334 px (JPEG). No faces, no brand names. The NCC case is a Nepalese man in Japan (diagnosed by
Del Brutto criteria); the caption does not claim an Indian patient. The hippocampal image has no arrows; the caption
says which side.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 425, pages 3305 to 3323 (whole chapter). Original writing; guidelines by name only.
- Tuning: 4 sections, 42 blocks, 8 questions (2 per section), 16 cards (5, 5, 3, 3), 3 pictures, no lesson.
- Not taught here: drug choice, pregnancy, driving (topic 2); status epilepticus (topic 3).

## Verify

1. ILAE 2025 update wording: four classes (focal, generalized, unknown, unclassified); "preserved or impaired
   consciousness" replacing awareness; "focal to bilateral tonic-clonic" retained (Beniczky et al., Epilepsia 2025;
   Epilepsy Action summary confirms classes and consciousness terms; FBTC retention not confirmed by builder).
2. ILAE 2014 resolution criteria (10 years seizure-free, last 5 off ASMs).
3. Routine EEG yield "a third to a half"; "1 to 2% of healthy people" with non-specific/epileptiform changes.
4. Recurrence after first unprovoked seizure 40 to 50% at 2 years (AAN/AES 2015 cites 21 to 45%); FIRST/MESS halving.
5. NICE NG217 MRI indications wording (first focal seizure, under 2, hard-to-control).
6. NCC: "commonest single cause of acquired epilepsy in India"; ACN (India) 2021 consensus: albendazole 15 mg/kg/day
   max 1,200 mg, 10 to 14 days, praziquantel added for more than two viable cysts (abstract says more than one),
   ASM about 6 months if a single lesion resolves, 24 months if calcified/persistent (checked against the Indian
   Pediatrics page). The task named "IAN/ICMR guidance": no IAN or ICMR NCC guideline was found; the ACN consensus
   and IDSA/ASTMH 2017 are cited instead. Reviewer: search again.
7. India epilepsy burden "10 to 12 million" and the Amudhan 2015 Neurol India citation (title shortened in sources).
8. Prolactin timing (10 to 20 minutes) and PNES share of "drug-resistant" referrals (a fifth to a third).
9. Isoniazid antidote pyridoxine gram for gram, 5 g empirical.

## Reviewer checks (15 Dec 2026, different agent)

- 1 Confirmed: ILAE 2025 (Beniczky, Epilepsia 2025; PMC12747708 practical guide) keeps four classes, uses preserved/impaired consciousness, and retains "focal-to-bilateral tonic-clonic".
- 2, 8, 9 Confirmed (ILAE 2014; AAN prolactin 10 to 20 min; pyridoxine gram for gram, 5 g).
- 3 Fixed: "1 to 2% non-specific changes" replaced by "about 1% epileptiform discharges, more non-specific changes".
- 4 Fixed: recurrence now "about a third (21 to 45%, AAN/AES 2015)" and treatment cuts early recurrence "by about a third", not "halves".
- 5 Fixed: NICE NG217 offers MRI to everyone diagnosed with epilepsy within 6 weeks, except IGE and SeLECTS (nice.org.uk, chapter 1).
- 6 Confirmed from indianpediatrics.net full text: ACN 2021 body says praziquantel for more than two viable cysts (abstract says more than one), ASM 6 months if resolved, at least 24 months if persistent/calcified/multiple. Fundus check and steroids reattributed to IDSA/ASTMH 2017 (ACN text does not mention fundus).
- 7 Fixed source: Amudhan S, Gururaj G, Satishchandra P. Ann Indian Acad Neurol 2015;18:263-77 (not Neurol India).
