# Media plan: the comatose patient (Harrison's 21e ch. 28, topic 1 of 1)

1 picture placed, no video, one active lesson (the chapter's only one).

- `h-coma-what`: none. The look-alike states are a table; photos of patients would be identifiable.
- `h-coma-exam`: none placed. Wanted: a Decode-style labelled diagram of flexor and extensor posturing and of the
  pupils by level; published photos show patients' faces.
- `h-coma-cause`: one picture, placed after `b-coma-herniation`: axial CT and FLAIR MRI of right hemispheric oedema
  with right-to-left midline shift (kind: scan). Teaches what subfalcine shift looks like and links it to the
  herniation table.
- `h-coma-first-hour`: active lesson `b-coma-lesson` (order the first steps, pick naloxone, sort CT triggers,
  reveal subdural with shift). The algorithm `b-coma-algo` is a block.
- `h-coma-outlook`: none. Prognosis is prose; the post-arrest work-up lives in "The brain in the ICU".

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| coma-midline-shift-ct-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC11662338.2/10.1177_19418744241310473-fig1.jpg | Cerebral oedema with right-to-left midline shift on CT and MRI (Figure 1) | CT and MRI: Neurohospitalist 2025;15(3):313-6, CC BY 4.0, via PMC | e42448a61ab47d654ecd73562d26e51b2a51d1338e74537181a98011daa2d9f7 |

Licence checked from the PMC open-data JSON: `license_code` "CC BY". 800 x 469 px. No face, no brand. The
article's citation reads "Neurohospitalist. 2024 Dec 20;15(3):313–6" (online first 2024; volume 15 is 2025).

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 28 (pp. 183 to 188); own words. Raised ICP treatment, brain death and post-arrest
  prognosis point to "The brain in the ICU"; GCS in trauma to "Head injury"; poisons to "The poisoned patient";
  Wernicke to "Alcohol use disorder"; NCSE to "Status epilepticus".
- Coma cocktail framed as asked: thiamine before or with glucose, but proven hypoglycaemia is never left waiting.
- Tuning: 5 sections, 38 blocks, 7 questions (1, 2, 2, 1, 1), 18 cards (4, 5, 5, 3, 1), 1 picture, 1 lesson.

## Verify

1. Thiamine dose for suspected Wernicke (EFNS 2010: 200 mg three times daily IV; RCP/Pabrinex higher); "200 to
   500 mg" wording.
2. Naloxone: 0.4 mg IV, or 0.04 to 0.1 mg increments in dependence.
3. Midline shift and consciousness (Ropper: about 3 to 4 mm drowsy, 6 to 8 mm stupor, 8 to 9 mm or more coma);
   simplified as "a few mm drowsy, about a centimetre stupor or coma".
4. Non-convulsive status "a few per cent of unexplained coma" (series range up to 8% or more in ICU).
5. Post-arrest prognostication from 72 hours after ROSC (ERC-ESICM 2021).
6. India block: krait mimicking brain death sources (case reports), and the THOA Rules 2014 citation.
7. Caloric volume (50 mL ice water) and COWS framing.
8. Picture credit year (2024 vs 2025) as above.

## Review (reviewer agent, 17 Dec 2026)

Fixed in place:
- `b-coma-prognosis`: the old text said absent pupil and corneal reflexes alone "predict a poor outcome". It now says that ERC-ESICM 2021/2025 needs two or more concordant predictors, which matches neuroicu-brain-and-nerves (`b-nicu-pearl-multi`). Short cross-references "The brain in the ICU" and "The poisoned patient" now use the full existing titles.
- `b-coma-eeg`: "a few per cent" is replaced by "8% of comatose ICU patients with no visible seizures in one EEG series" (Towne AR et al., Neurology 2000;54:340-5).
- `b-coma-shift`: now gives Ropper's figures (3 to 4 mm drowsy, 6 to 8 mm stupor, more than about 8 mm coma), with the caveat that a slow mass shifts further with less effect.
- Thiamine: "200 to 500 mg IV" is now repeated three times daily when Wernicke is suspected (EFNS 2010: 200 mg tds; RCP/Pabrinex higher).
- Picture caption and alt were re-checked against the article text (PMC11662338). The oedema was bilateral and worse on the right; the shift was 11 mm on CT and 8 mm on day-2 FLAIR; uncal herniation was already present; GCS was 13. The caption no longer says "Watch for the uncus next". The licence is "CC BY", the sha256 and 800 x 469 px match, and there is no face. The credit year stays 2025 (issue year, matching the image register).
- India block: the vague "Indian case reports" source is replaced by Agarwal S et al., Indian J Crit Care Med 2018;22(7):541-3 and John J et al., Cases J 2008;1:16, both Indian. A cross-reference to "Treating snakebite: polyvalent ASV, its reactions, neostigmine and the kidneys" is added; that note also says never to diagnose brain death in a krait bite.

Verify list, confirmed:
1. Done above.
2. Naloxone 0.4 mg, or 0.04 to 0.1 mg increments in dependence: standard. Kept.
3. Done.
4. Done.
5. Prognosis from 72 h after ROSC (ERC-ESICM 2021, kept in 2025). Correct.
6. THOA Rules 2014 (board of four, two tests at least 6 h apart) are consistent with neuroicu `b-nicu-india-bd`. Krait citations added.
7. 50 mL ice water, tonic deviation towards the cold ear in coma, and COWS for the fast phase in the awake: correct.
8. Kept 2025.
- FOUR score (E, M, B, R each 0 to 4, total 16; brainstem = pupil, corneal, cough) is correct. Thiamine before or with glucose, with proven hypoglycaemia never delayed, is consistent with the alcohol note. Brain death detail lives in neuroicu and is not repeated here. No contradictions found.
