# Media plan: mg-myasthenia-nmj (chapter 448, one topic)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed, no video. This topic holds chapter 448's one active lesson (`b-mg-lesson`: a myasthenic woman with a chest
infection, taken through crisis recognition, drug avoidance and rescue treatment), in `h-mg-crisis`.

- `h-mg-recognise`: none placed. A ptosis photo before and after the ice pack test would teach; the search found
  only full-face patient photos (e.g. PMC13730399 Fig 1, PMC13666360), which the face rule excludes, or flowcharts.
- `h-mg-diagnose`: two pictures.
  1. `b-mg-rns-image`, after `b-mg-rns`: five trains of 3 Hz repetitive stimulation from abductor pollicis brevis,
     each with a U-shaped decrement (about 15% per the source). Teaches what "decrement" looks like on the screen.
     Kind `diagram` with a `longDescription`, because the meaning is in the shape of the trace.
  2. `b-mg-thymoma-image`, after `b-mg-workup`: axial contrast chest CT with an anterior mediastinal thymoma
     (5.0 x 2.7 cm, arrow). Teaches where to look and why every new patient gets chest imaging.
- `h-mg-treat`: none. Drugs and their targets are a table; a molecule or a thymectomy photo would be decorative.
- `h-mg-crisis`: none. Crisis is decisions, carried by the active lesson; a ventilator photo would be decorative.
- `h-mg-lems`: none placed. An LEMS post-exercise increment trace would teach the contrast with MG. Candidates seen
  but not checked within the time cap: PMC13655152 Fig 1 and PMC13461833 Fig 1 (CMAP before and after exercise).
  Next pass: check licence, size and legibility.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| mg-rns-decrement-apb | https://pmc-oa-opendata.s3.amazonaws.com/PMC13821645.1/cureus-0018-00000120551-i04.webp | Repetitive nerve stimulation of the abductor pollicis brevis showing a decrement in myasthenia gravis (Figure 4) | Recording: Cureus 2026;18(12):e120551, CC BY 4.0, via PMC | eafd41ddc606a99c1b7e208f2e10fafd2cc8bd5d1593645d9cb0e65eaf851124 |
| mg-thymoma-chest-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13682415.1/cureus-0018-00000116581-i01.webp | Contrast-enhanced chest CT showing an anterior mediastinal thymoma in myasthenia gravis (Figure 1) | CT: Cureus 2026;18(9):e116581, CC BY 4.0, via PMC | 63005e45b0da0d3c2a759f1a431de7d097ba520e47f814b3b9af09a0bfd08709 |

Both licences read from the S3 `.json` (`license_code` "CC BY"). Sizes 1600 x 1484 and 1600 x 1600. No face, no
brand. Neither is used by any other note (sha256 grep, 15 Dec 2026).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 448; `source.pages` is the whole chapter, 3509 to 3515. No block-level pages,
  figure numbers or quotations. Guidelines cited by name.
- One topic for a 7-page chapter: MG (antibodies, clinical, diagnosis, treatment, crisis) and, in the last section,
  LEMS and botulism side by side. No second topic needed. Congenital myasthenic syndromes are not taught (low yield
  for the audience; a line could be added at review).
- Tuning: 5 sections, 48 blocks, 11 questions (2, 2, 3, 2, 2), 20 cards (4, 4, 5, 3, 4), 2 pictures, 1 lesson
  (4 steps, 6 minutes). Warm-up: `q-mg-pupil`, `q-mg-drug`.
- India angle: cheap NLEM drugs, cost of complement and FcRn drugs, low-dose rituximab biosimilars, plasma exchange
  usually cheaper than IVIg in crisis (`b-mg-india-cost`); neurotoxic snakebite and the neostigmine test
  (`b-mg-india-krait`).

## Verify

1. Antibody shares: AChR about 85% of generalised and about half of ocular MG; MuSK about 5 to 8% of all MG; LRP4 a
   few percent of double-negative; seronegative 5 to 10%.
2. Thymus: hyperplasia in about two-thirds of early-onset AChR MG; thymoma in 10 to 15% of MG; MG in a third or more
   of thymoma; titin and ryanodine receptor antibodies.
3. Most ocular MG that generalises does so within 2 years (often quoted as 50 to 80% generalise, most in 2 years).
4. RNS sensitivity about three-quarters in generalised MG; SFEMG over 90%; ice pack test 2 mm improvement after
   2 minutes.
5. Pyridostigmine 30 to 60 mg three or four times a day; onset 30 to 60 minutes, lasts 3 to 4 hours.
6. Steroid-induced worsening in the first 1 to 2 weeks in "up to a third or more": check the figure (often 30 to
   50% quoted in older series).
7. MGTX: ages 18 to 65, extended transsternal thymectomy, 3-year primary and 5-year extension; 2020 consensus age
   18 to 50 for considering thymectomy.
8. Biologics: zilucoplan AChR only; rozanolixizumab and nipocalimab approval for AChR or MuSK positive (check
   nipocalimab label scope and route); efgartigimod IV and subcutaneous.
9. Transient neonatal MG in 10 to 20% of babies.
10. Crisis in 15 to 20% of patients, most in the first 2 years; IVIg 2 g/kg over 2 to 5 days; plasma exchange
    5 exchanges over about 10 days.
11. LEMS: P/Q VGCC antibodies in 85 to 90%; small-cell lung cancer in about half; DELTA-P items; screening CT then
    FDG-PET, repeated every 3 to 6 months for 2 years.
12. Botulism: antitoxin on suspicion (CDC 2021); in India, antitoxin access is limited; no India-specific source added.
13. India cost block: "several lakh rupees a month" for complement and FcRn drugs; low-dose rituximab (500 mg doses)
    in Indian practice. The source "Indian Academy of Neurology: position and consensus statements on MG" is a
    generic pointer and needs a named document, or should be removed.
14. India snakebite block: MoHFW Standard Treatment Guidelines on snakebite (neostigmine trial with atropine in
    neurotoxic envenoming); krait responding poorly to neostigmine.

## Reviewer (15 Dec 2026)

Confirmed against the 2020 international consensus (Narayanaswami 2021), MGTX and the CDC 2021 botulism guideline:
items 1-5, 7, 9-12 and 14. Biologics (item 8): zilucoplan, eculizumab and ravulizumab are for AChR-positive patients
only. Efgartigimod is for AChR-positive patients, given IV or subcutaneously. Rozanolixizumab (subcutaneous) and
nipocalimab (IV, FDA 29 Apr 2025, age 12 and over) are for AChR- or MuSK-positive patients.
Fixed:
- Pyridostigmine onset changed to 15 to 30 minutes, in the text and on the card.
- LRP4 share is now "a minority, estimates vary widely" instead of "a few percent".
- The steroid dip figure is now "a substantial minority". Item 6: the quoted figures vary.
- Removed the "500 mg" rituximab specific.
- Item 13: no named Indian Academy of Neurology MG statement was found, so it was dropped and replaced by Shivaram et
  al., Neurol India 2022 (NIMHANS rituximab series).
- German guideline reference strings were made consistent.
- Doxycycline rationale reworded.
Still uncertain: "several lakh rupees a month" for complement and FcRn drugs in India.
