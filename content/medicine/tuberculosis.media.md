# Media plan: tuberculosis (topic 1 of 3: the organism, the disease and who gets it)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). Reviewed with the
note. 0 pictures placed; 4 planned. Per the chapter brief, no `image` or `media-slot` blocks are written: the content
head sources each picture and inserts it as its block at the place named below. No active lesson in this topic (the
chapter's one lesson, if any, fits the diagnosis algorithm or the regimens better).

- `h-tb-organism`: none. Organism, burden and spread are prose; a micrograph of acid-fast bacilli belongs with the
  smear in `tb-diagnosis`.
- `h-tb-pathogenesis`: two pictures.
  1. `b-tb-granuloma-image`, after `b-tb-pathogenesis` (before `b-tb-tnf-pearl`). Photomicrograph (H&E) of a
     caseating granuloma, labelled: central caseous necrosis, epithelioid macrophages, a Langhans giant cell with
     its horseshoe of peripheral nuclei, the lymphocyte cuff. Open-licence histology first. Why: the granuloma is
     the structure the whole section explains, and its parts are asked as a picture in MBBS and PG papers.
  2. `b-tb-primary-post-image`, after `b-tb-primary-post`. Own Decode-style schematic (origin `own`): one lung drawn
     twice. Left, primary TB: a subpleural mid-zone Ghon focus, the lymphatic to an enlarged hilar node (Ghon
     complex), small apical Simon foci from the bacillaemia. Right, post-primary TB: an apical cavity opening into a
     bronchus, with droplets leaving the airway. Why: the two forms differ by place and shape, which reads faster
     drawn than in a table, and the Ghon and Ranke terms become labels that turn into cards.
- `h-tb-pulmonary`: none here. Chest X-ray patterns (cavity, miliary, effusion, HIV patterns) are taught with
  imaging in `tb-diagnosis`, so a film here would repeat that note.
- `h-tb-extrapulmonary`: two pictures.
  3. `b-tb-pott-image`, after `b-tb-pott-pearl`. Sagittal T2 MRI (or lateral X-ray with a matching MRI) of
     tuberculous spondylitis: two adjacent lower thoracic or upper lumbar bodies collapsed anteriorly, the disc
     between them destroyed, a pre- or paravertebral collection; ideally an axial cut showing a psoas abscess.
     Labels: destroyed disc, anterior wedge collapse, abscess, cord. Why: "TB eats the disc" is the one imaging
     rule that separates Pott's spine from metastasis, and it is seen, not read.
  4. `b-tb-neck-node-image`, after `b-tb-ep-sites`. Clinical photo of tuberculous cervical lymphadenitis on brown
     skin: matted posterior-triangle nodes, a fluctuant cold abscess or a discharging sinus (scrofuloderma). Consent
     and an open licence required. Why: matting, the cold abscess and the sinus are recognised by eye at the bedside.
     Fallback if none is found: a fundus photograph of choroidal tubercles after `b-tb-miliary`.

## Drafting notes (author, 14 Dec 2026)

- Source: Harrison's 21e, chapter 178 as in book.json; `source.pages` is the chapter's whole range 1357-1381. No
  block-level pages, figure numbers or quotations; written in our own words from knowledge of the chapter and the
  guidelines named in `source.guidelines`.
- Scope kept to topic 1 of the brief. Left to `tb-diagnosis`: smear, NAAT, culture, DST, X-ray patterns, ADA, CSF and
  biopsy findings, LF-LAM, TST/IGRA/Cy-TB technique, the presumptive TB definition. Left to
  `tb-treatment-prevention`: every regimen, steroids in TBM and pericarditis, ART timing and IRIS, DR-TB, TPT, BCG,
  Ni-kshay Poshan Yojana. Where topic 1 touches these (pyuria work-up, "treat TBM on suspicion", TPT for recent
  converters), it names them only.
- Verify (reviewed 14 Dec 2026, reviewer agent): (1) Burden: WHO Global TB Report 2025/2026 information sheet and
  WHO TB fact sheet give 10.7 then 10.6 million ill and 1.23 then 1.13 million deaths; India 25%; eight countries about
  two thirds. "Over 1.2 million die" was out of date: changed to "over a million". (2) HIV: the current WHO TB fact
  sheet says people with HIV are about 12 times more likely to fall ill with TB; "16 times" changed to "12 times" in
  the risk table, `q-tb-risk` and its still-confused panel. Diabetes, undernutrition and smoking left as rounded ranges
  (WHO gives attributable cases, not multipliers; undernutrition is the largest attributable cause in India).
  (3) Extrapulmonary share: NTEP Training Module on Extrapulmonary TB (2023) says 15 to 25%, "more than 20%"; "about a
  fifth to a quarter" kept. (4) RATIONS (Bhargava et al., Lancet 2023, PubMed 37567200): 39% fewer TB cases of all
  forms, 48% fewer microbiologically confirmed: "about two fifths" confirmed. (5) M. orygis left unquantified.
  (6) Steroid threshold (prednisone 15 mg/day for 1 month or more) matches CDC/ATS. Miliary nodules changed to "1 to
  3 mm" to match `tb-diagnosis`.
- Tuning: within it (10 questions, at most 3 per section; 18 cards, 3 to 5 per section; 0 pictures written, 4
  planned; no lesson). Warm-up: `q-tb-risk`, `q-tb-pott`, each re-asked after its teaching block.
