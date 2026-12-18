# Media plan: cmp-myocarditis (topic 3 of 3: Harrison's 21e ch. 259, cardiomyopathy and myocarditis)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1).
1 picture placed, no video, no active lesson (the chapter's lesson is in `cmp-hcm-restrictive`).

- `h-cmpm-what`: none. Causes are a table; the phases are a sequence in prose.
- `h-cmpm-dx`: one picture. `b-cmpm-cmr-image` after `b-cmpm-cmr`: two-chamber LGE image with subepicardial
  enhancement of the anterior and anterolateral wall (PMC13634193 Fig 2, Oxf Med Case Reports 2026, CC BY; library id
  `myocarditis-cmr-subepicardial-lge`). Teaches "outside in" enhancement against the infarct pattern.
  Wanted later: an H&E of giant cell myocarditis (multinucleated giant cells) after `b-cmpm-emb`.
- `h-cmpm-tx`: none. The immunosuppression table and the algorithm carry it.
- `h-cmpm-india`: none placed. A photo of a diphtheritic membrane would teach, but none with an open licence and no
  identifiable face was found within the picture time.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| myocarditis-cmr-subepicardial-lge | https://pmc-oa-opendata.s3.amazonaws.com/PMC13634193.1/omag186f2.webp | Cardiac MRI: subepicardial late gadolinium enhancement in acute myocarditis (Figure 2) | MRI: Oxf Med Case Reports 2026;2026(10):omag186, CC BY 4.0, via PMC | 9dd894cb08ab8ef0b9095771f58cf65078b47a58e0978845a61c877ced16235d |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 259, `source.pages` the whole chapter 1954 to 1972. No block-level pages or figures.
- Guidelines named: ESC 2025 myocarditis and pericarditis guideline; 2024 ACC Expert Consensus Decision Pathway on
  myocarditis; updated Lake Louise criteria 2018; ESC 2022 cardio-oncology. The task asked for "ESC/AHA 2025
  statements": the reviewer should check whether an AHA 2025 statement exists that should be cited too.
- Verify:
  1. ESC 2025 treats myocarditis and pericarditis together (its "inflammatory myopericardial syndrome" framing was
     left out of the text; check before adding).
  2. Exercise restriction: "traditionally 3 to 6 months"; ESC 2025 shortened break for low-risk cases (check the
     exact duration, reportedly at least 1 month) and repeat MRI at about 6 months.
  3. Biopsy indications (fulminant/shock; new HF with VT or high-grade block; no response in 1 to 2 weeks).
  4. NSAIDs avoided in myocarditis with LV dysfunction (ESC 2025 wording).
  5. ICI myocarditis: incidence about 1%, onset mostly in the first 3 months, methylprednisolone 500 to 1,000 mg daily
     for 3 to 5 days (ESC 2022 cardio-oncology), second-line abatacept or mycophenolate.
  6. Giant cell myocarditis: thymoma association; steroids with ciclosporin with or without ATG.
  7. mRNA vaccine myocarditis: young men, days after the second dose; infection risk higher than vaccine risk.
  8. Diphtheritic myocarditis timing (second week) and Td in adolescence and pregnancy under the UIP.
  9. Scorpion: prazosin, antivenom plus prazosin (Bawaskar, BMJ 2011); states named; dobutamine or nitroprusside in
     pulmonary oedema.
  10. Rheumatic carditis: 2015 Jones (subclinical carditis as major criterion in all populations); steroids for
      severe carditis do not prevent valve disease; "myocarditis without valvulitis unlikely rheumatic".
- Tuning: 4 sections, 36 blocks, 9 questions (1, 3, 3, 2), 18 cards (4, 4, 5, 5), 1 picture, no lesson.
  Warm-up `q-cmpm-acs`, `q-cmpm-diphtheria`. Aliases avoid the printed chapter title.

## Review (reviewer agent, 15 Dec 2026)

- Fixed: ESC 2025 allows paracetamol, aspirin or an NSAID (IIa) for chest pain in non-fulminant myocarditis; the
  blanket "NSAIDs are avoided" was softened in the text, two distractor explanations and the card (Rev Esp Cardiol
  2025 commentary on ESC 2025).
- Fixed: ESC 2025 exercise restriction is about 1 month at first, then individualised (same source); the "shorter
  break for low-risk" line replaced.
- Fixed: Chagas "vector lives only in the Americas" was wrong (Triatoma rubrofasciata occurs in India); now "T. cruzi
  is transmitted only in the Americas" (text, question, card).
- Fixed: ICI myocarditis incidence "up to about 1%".
- Confirmed: item 1 (ESC 2025 joint guideline; IMPS umbrella term exists, left out), 3 (EMB strongly for AHF/shock;
  also arrhythmia, block, no response), 5 to 10 (Bawaskar BMJ 2011; Td under UIP; 2015 Jones).
- Still uncertain: whether ESC 2025 gives a fixed repeat-MRI time (text says "about 6 months"); no AHA 2025
  myocarditis statement found to cite.
