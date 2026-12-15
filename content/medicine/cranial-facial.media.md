# Media plan: cranial-facial (chapter 441, topic 2 of 2: Bell's palsy, hemifacial spasm and the lower cranial nerves)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video. This topic holds the chapter's one active lesson (`b-crf-lesson`: one man with a facial droop taken
from UMN or LMN, to the ear examination, to steroids with diabetes, to eye care and review), in `h-crf-bells`.

- `h-crf-localise`: none. A Bell's palsy face photo would teach forehead involvement, but every candidate shows an
  identifiable face, which the brief rejects. A drawn diagram of bilateral upper-face cortical supply is a
  candidate for a later in-house drawing.
- `h-crf-bells`: none; the active lesson carries the section.
- `h-crf-notbells`: one picture.
  1. `b-crf-rhs-image`, after `b-crf-rhs`: crusting vesicles in the concha of the ear in Ramsay Hunt syndrome, arrow.
     Teaches where to look and what the rash looks like once it crusts. Ear only; no face shown.
- `h-crf-lower`: none placed. A photo of a hypoglossal palsy (tongue deviating, hemiatrophy) would teach; not found
  without a face in the cap.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| ramsay-hunt-ear-vesicles | https://pmc-oa-opendata.s3.amazonaws.com/PMC13696092.1/cureus-0018-00000118584-i01.webp | Resolving vesicular rash in the ear in Ramsay Hunt syndrome (Figure 1) | Photo: Cureus 2026;18(10):e118584, CC BY 4.0, via PMC | 3738d11d99f56e65bf51b3d3a71354a83de4cad677772b8883a3169a36be9a82 |

Licence read from the S3 `.json` (`license_code` "CC BY"). Size 1600 x 1488. The ear and hair only; no face, no brand
(the patterned gown at the edge carries no logo).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 441; `source.pages` 3436 to 3444. No block-level pages or quotations.
- Scope: facial nerve anatomy and localisation, Bell's palsy, Ramsay Hunt, red flags, bilateral palsy, hemifacial
  spasm, IX to XII, jugular foramen syndromes, multiple cranial neuropathies. Trigeminal and glossopharyngeal
  neuralgia are in `cranial-trigeminal`. Ocular motor palsies are taught elsewhere.
- Tuning: 4 sections, 30 blocks, 6 questions (1, 2, 2, 1), 16 cards (3, 5, 4, 4), 1 picture, 1 lesson (4 steps,
  6 minutes). Warm-up: `q-crf-umn`, `q-crf-steroid`.

## Verify

1. AAO-HNS 2013 (Baugh et al., Otolaryngol Head Neck Surg 2013;149(3 Suppl):S1-S27): steroids within 72 hours for 16
   and over; no antiviral alone; antiviral plus steroid an option; no routine labs or imaging; no electrodiagnosis
   in incomplete palsy, option in complete; eye protection; reassess or refer for new signs, ocular symptoms or
   incomplete recovery at 3 months. Check for any update since 2013.
2. Steroid regimens: prednisolone 50 mg a day for 10 days (Engström, Lancet Neurol 2008) and 60 mg for 5 days with a
   5-day taper (AAO-HNS example); Sullivan 2007 used 25 mg twice a day for 10 days.
3. About 70% recover fully without treatment (Peitersen); incomplete palsy predicts full recovery.
4. Ramsay Hunt: steroid plus antiviral is standard practice though trial evidence is limited.
5. Red flags: onset over more than 3 weeks; no recovery by 3 to 4 months.
6. Lesson step 3: steroids not withheld in diabetes; check AAO-HNS wording on diabetes and pregnancy.
7. India block: NPPCD as a source for CSOM burden; NLEP on lagophthalmos as a preventable disability.
8. Mucormycosis 2021 wave in India (COVID-associated) and Tolosa-Hunt as a diagnosis of exclusion (ICHD-3 13.7).

## Review (reviewer agent, 15 Dec 2026)

- 1: AAO-HNS 2013 (Baugh et al.) is still the current version (no update found, Dec 2026). Each statement in
  `b-crf-aao` and `b-crf-dos` matches its key action statements.
- 2: corrected attribution: Sullivan 2007 (NEJM) used prednisolone 25 mg twice daily for 10 days (50 mg a day);
  Engström 2008 (Lancet Neurol) used 60 mg a day for 5 days then a 10 mg a day taper. Both regimens in the note are
  the AAO-HNS examples. Cochrane (antivirals): adding an antiviral to steroids has low-certainty benefit only.
- 3: Peitersen series, about 71% full recovery untreated; kept as "about 70%".
- 4: Ramsay Hunt steroid plus antiviral is standard practice with limited trial evidence; that caveat added to `b-crf-rhs`.
- 5 to 8: accepted. Tolosa-Hunt is ICHD-3 13.7; COVID-associated mucormycosis surge in India 2021.
- Picture checked (downloaded, sha256 matches, 1600 x 1488): ear, hair and a little cheek skin only; no face, no brand.
- Fixes: `q-crf-steroid` stem (left mouth corner droops, pulled to the right) and distractor D (decompression evidence
  weak, not absent); XI row (posterior triangle lesions spare head turning); Collet-Sicard "at or just below the skull
  base" (pearl and card); India block (urgent ENT review, usually surgery).
