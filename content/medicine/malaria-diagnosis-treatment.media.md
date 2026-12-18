# Media plan: diagnosing and treating uncomplicated malaria, and preventing it (topic 3 of 3)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 4 pictures
wanted, no video, no active lesson (the chapter's one active lesson, managing a severe case, belongs to
`malaria-severe`). No image or media-slot blocks are written: the content head sources and inserts them after the
blocks named.

- `h-mdt-diagnosis`: picture after `b-mdt-smear`. **A thick film and a thin film side by side**, Giemsa-stained, same
  patient, labelled "thick: find" and "thin: name and count". Shows why the thick film is more sensitive (lysed,
  layered blood) and why the thin one names the species (intact cells). Open-licence microscopy image (CDC DPDx or
  similar).
- `h-mdt-diagnosis`: labelled picture after `b-mdt-species-film`. **Thin-film panel, falciparum vs vivax**: multiple
  rings with double chromatin dots and a banana gametocyte in normal-sized cells, beside an enlarged vivax-infected cell
  with Schüffner's dots and an amoeboid trophozoite. Labels match the table rows `r-pf` and `r-pv` and become recall
  cards. Open-licence images (CDC DPDx), or a Decode-style schematic if none are clean enough.
- `h-mdt-diagnosis`: labelled picture after `b-mdt-rdt` (third picture). **A bivalent RDT cassette** read in three
  states: Pf positive (HRP2 line), Pv positive (pLDH line), negative; the control line labelled in each. Teaches how the
  ASHA's test is read and that the falciparum line is HRP2. Our own photograph or a simulated teaching image
  (ADR-0010); no brand visible.
- `h-mdt-falciparum`: picture after `b-mdt-india-act`. **Map of India shaded by first-line ACT**: AS+SP across most
  states, artemether-lumefantrine in the north-eastern states, labelled. One glance fixes the regional rule. Our own
  schematic drawn from the NCVBDC drug policy.
- `h-mdt-vivax`: none. Doses and G6PD rules read better as text and the species table; a G6PD test photo would be
  decorative.
- `h-mdt-special`: none. Drug choices in pregnancy and the day-3 rule are text and a list.
- `h-mdt-prevention`: none planned (the limit of 4 is reached). If one is swapped in, a labelled photo of
  Anopheles stephensi breeding sites (overhead tank, construction-site water) after `b-mdt-vector` would teach the
  urban control point.

## Drafting notes (author, 14 Dec 2026)

- Source: Harrison's 21e, chapter 224; `source.pages` is the chapter's whole range 1719-1734. No block-level pages,
  figure numbers or quotations. Written from knowledge of the chapter and the named guidelines; no book PDF.
- Scope kept to topic 3: diagnosis, treatment of uncomplicated malaria, radical cure, special groups, failure,
  prophylaxis, vector control and vaccines. Severe criteria and IV artesunate are only pointed to (topic 2); life cycle,
  pathogenesis and epidemiology are left to topic 1.
- Verify before sign-off: (1) India's first-trimester falciparum treatment: the 2014 national guideline lists quinine
  plus clindamycin; check whether the 2023 NCVBDC update has moved to artemether-lumefantrine as WHO did in 2022.
  (2) India's single gametocytocidal primaquine dose (0.75 mg/kg on day 2 in the 2014 guideline) vs WHO's 0.25 mg/kg:
  the note names the day, not India's dose. (3) India's G6PD testing policy before 14-day primaquine (written as "test
  wherever available"). (4) Tafenoquine's approval list (US, Australia; Brazil's programme) and its absence from
  India's policy. (5) Reports of pfhrp2/3 deletions from India. (6) Vaccine efficacy wording ("about half to three
  quarters in the first year") kept deliberately broad.
- Tuning: 10 questions (2 per section), 22 cards (4-5 per section), 0 lessons, 4 pictures planned.

## Review (reviewer agent, 14 Dec 2026)

- (1) First trimester, India: National Drug Policy 2013 lists oral quinine 10 mg/kg TDS x 7 days (no clindamycin); MPHW module 2025 says no ACT in the first trimester; Valecha, Malar J 2023;22:128 confirms India still recommends quinine while WHO (2022) moved to AL. Block and card fixed (clindamycin and "ACT if quinine unavailable" removed).
- (2) India's gametocytocidal primaquine: 0.75 mg/kg on day 2 (NDP 2013; Valecha 2023). The MPHW 2025 module's table reads "7.5 mg" for adults, possibly a revision; unresolved, so no India dose is written. Exclusions corrected to pregnancy, breastfeeding and infants under 1 year.
- (3) G6PD: India contraindicates primaquine in known deficiency; no mandatory testing policy found. Text keeps "test wherever available" as clinical advice.
- (4) Tafenoquine: approved in the US and Australia, adopted by Brazil's programme, WHO-prequalified; not in India's policy (not in NCVBDC documents). Kept.
- (5) pfhrp2/3 deletions reported from India at low prevalence (Bharti 2016, PMC4982695; PMC11654920; Chhattisgarh 2017-18, PMID 40066598). Kept.
- (6) Vaccine efficacy wording kept broad.
- Also fixed: thick film "ten times" more sensitive replaced by "many times" (number not verified); ASHA RDT block no longer says a slide is made on every positive (MPHW 2025: a slide goes only when the RDT is negative and suspicion remains); "An. dirus" aligned to An. baimaii (dirus group); vaccine mechanism wording.
