# Media plan: diagnosing tuberculosis, active and latent (topic 2 of 3)

One line per level-1 section: what media it wants, or none and why (`docs/agents/content-media.md` §1). The author
writes no image or media-slot blocks; the content head sources each picture and inserts it after the named block.
4 pictures wanted, no video, no active lesson.

- `h-tbd-presumptive`: one picture.
  1. After `b-tbd-smear`: a Ziehl-Neelsen sputum smear at oil immersion, slender red beaded rods on a blue
     background, with an arrow on one bacillus (kind: micrograph). Teaches what "acid-fast" looks like and why a
     smear needs many bacilli: a learner sees how few rods a field holds. Label "acid-fast bacilli" becomes a card.
- `h-tbd-molecular`: none. NAAT, culture and DST are processes and a table; the algorithm `b-tbd-algorithm` is a
  block, not a picture. A photo of a GeneXpert or Truenat machine would be decorative.
- `h-tbd-cxr-eptb`: two pictures.
  2. After `b-tbd-cxr`: PA chest X-ray of post-primary TB, a right upper-lobe cavity with surrounding infiltrate and
     upward hilar retraction, labelled "cavity", "fibrosis", "elevated hilum" (kind: scan, labelled). Teaches the
     upper-lobe site and the parts of the pattern, which prose describes poorly.
  3. After `b-tbd-cxr` (beside picture 2, or after `b-tbd-cxr-trap` if two in a row read badly): PA chest X-ray of
     miliary TB, innumerable 1 to 3 mm nodules in both lungs, with a zoomed inset (kind: scan). Teaches the size and
     uniformity of miliary nodules, which a learner must recognise on sight.
- `h-tbd-latent`: one picture.
  4. After `b-tbd-tests-table`: a Mantoux reaction on the volar forearm being measured across the forearm with a
     ruler, the border of induration marked with a pen, redness beyond it (kind: photo or Decode-style redraw).
     Teaches "measure induration, not erythema", the commonest reading error.

## Drafting notes (author, 14 Dec 2026)

- Source: Harrison's 21e, chapter 178; `source.pages` is the whole chapter, 1357 to 1381. No block-level pages,
  figure numbers or quotations. Guidelines cited by name only.
- Scope kept to topic 2 of the brief. Not taught here (topic 1 or 3): pathogenesis and clinical pictures of each
  extrapulmonary site; regimens, TPT regimens, DR-TB definitions and regimens, monitoring on treatment. Pre-XDR is
  named once in `b-tbd-udst` only to say the fluoroquinolone result picks the regimen.
- No active lesson: the brief allows one in at most one topic of the chapter; left for topic 1 or 3.
- Verify (reviewed 14 Dec 2026, reviewer agent): (1) "Two weeks or more" kept (NTEP Technical and Operational
  Guidelines 2016 / Training Modules; ntep.in paediatric page uses the same two-week marker). (2) LF-LAM confirmed
  against the WHO 4 Nov 2019 policy update carried into Module 3: inpatients with symptoms, advanced HIV disease,
  serious illness, or CD4 below 200; outpatients with symptoms or serious illness, or CD4 below 100. Card
  `c-tbd-lam` reworded to match. (3) TST cut-offs (WHO 10 mm, 5 mm in HIV; ATS/CDC 5/10/15 mm) confirmed; the claim
  that India uses 2 TU RT23 could not be confirmed in the NTEP TPT guideline text, so the table now says "2 TU PPD
  RT23 or 5 TU PPD-S". (4) Cy-Tb confirmed by the NTEP SOP for Cy-Tb (Central TB Division, 2024): 0.1 mL
  intradermal, read at 48 to 72 hours, universal 5 mm cut-off, NTEP use in adults 18 and over; card now says "made by
  the Serum Institute of India". (5) Stool for Ultra in children (WHO 2022 update) kept; tNGS (WHO 2024) kept; the
  "WHO 2024" label on the child treatment-decision algorithms removed (they date from the 2022 Module 5 guidance).
  (6) 2024 to 2025 campaign wording kept (100-day TB Mukt Bharat Abhiyaan used handheld X-ray). (7) Ascitic ADA cut-off
  still left out; pleural "above about 40 U/L" kept.
- Tuning: 4 sections, 42 blocks, 11 questions (2, 3, 3, 3 per section), 19 cards (4, 5, 5, 5), 4 pictures wanted.
