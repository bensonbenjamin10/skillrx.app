# Media plan: fever and rash, reading the rash and the Indian causes not to miss (chapter 19, topic 1 of 1)

One line per level-1 section: what media it wants, or none and why (`docs/agents/content-media.md` §1).
4 pictures (1 new, 3 reused from the library), no video, 1 active lesson (the chapter's only one).

- `h-fr-read`: none. The shapes of rash are a table; one picture per shape would be a dermatology atlas, and the
  shapes that matter most are pictured in the sections that teach them.
- `h-fr-mp`: one picture, new. After `b-fr-dengue`: the convalescent dengue rash, "white islands in a sea of red"
  (`b-fr-dengue-image`). It is a sign a learner must recognise on sight and prose describes poorly. A picture of
  toxic shock erythroderma or SJS/TEN would also teach; not sourced within the chapter's time cap (a later pass may
  add one: no faces, CC BY only).
- `h-fr-purpura`: two pictures, reused. After `b-fr-purpura`: non-blanching petechiae and purpura in suspected
  meningococcal disease (`b-fr-purpura-image`, same file as `sepsis-recognition`). After `b-fr-eschar`: a scrub
  typhus eschar in the popliteal fossa (`b-fr-eschar-image`, same file as `rickettsia-scrub-typhus-spotted-fevers`).
- `h-fr-ves`: one picture, reused, and the active lesson. After `b-fr-ves-table`: HFMD vesicles on the palm
  (`b-fr-hfmd-image`, same file as `entero-polio-hfmd`), which shows the oval palm vesicles that separate HFMD from
  chickenpox. Active lesson `b-fr-lesson` (5 minutes, sort, pick, pick, reveal): one patient with acute febrile
  illness and a hidden eschar, from sorting clues to treatment failure; the order of calls teaches better than the
  table.

Reused pictures: source.title and source.credit copied exactly from the first note that uses each file (grep by
sha256, BRIEF "Reused pictures"); alt and caption written for this note.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| dengue-convalescent-rash-islands | https://pmc-oa-opendata.s3.amazonaws.com/PMC11409066.1/gr1.jpg | Dengue convalescent rash, white islands in a sea of red, on the hand and legs (Figure 1) | Photo: IDCases 2024;38:e02072, CC BY 4.0, via PMC | 885576a6bdf33f3c15eef4ea2669bdda260877a1fbdb4863cc13b85687fe4809 |

Already in the library (reused, no new import): `sepsis-meningococcal-purpura` (6d603b7c…), `scrub-typhus-eschar-popliteal`
(743e8605…), `hfmd-palm-vesicles-adult` (27a11c75…).

Licence checked on the PMC open-data JSON for PMC11409066: `license_code` "CC BY" (article: CC BY 4.0, Elsevier,
IDCases). Size 712 x 451 (long side over 640). Looked at: a child's hand over the abdomen and both lower legs; no face,
no brand name. Europe PMC returned 503; found through OpenAlex (open-access, CC BY filter).

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 19; `source.pages` is the whole chapter, 133 to 144. No block-level pages, figure
  numbers or quotations. The chapter's own long atlas-style table is not reproduced; `b-fr-morph-table` is our own
  grouping with Indian causes.
- Points to the existing disease notes by title: measles-rubeola, rubella-crs, arbo-chik-zika-je, arbo-dengue,
  arbo-dengue-management, staph-aureus-cons, strep-gas-gbs-viridans, meningococ-disease-prevention,
  rickettsia-scrub-typhus-spotted-fevers, vzv-varicella-zoster, pox-mpox-molluscum, entero-polio-hfmd. Facts kept
  consistent with them (doxycycline 100 mg twice daily for 7 days; INTREST combination for severe scrub typhus;
  ceftriaxone 2 g or benzylpenicillin 1.2 g for meningococcaemia; TSS desquamation at 1 to 2 weeks; NS1 days 1 to 5).
- Tuning: 4 sections, 43 blocks, 9 questions (2, 3, 2, 2), 17 cards (4, 5, 5, 3), 4 pictures,
  1 active lesson.

## Verify

1. Timing of drug reactions: morbilliform 4 to 14 days; SJS/TEN 4 to 28 days; DRESS 2 to 8 weeks.
2. SJS/TEN detachment cut-offs (<10%, 10 to 30%, >30%) and the culprit lists (oxicam NSAIDs, nevirapine,
   cotrimoxazole; DRESS: vancomycin, dapsone, minocycline not listed).
3. "In Indian series anticonvulsants, antibiotics, NSAIDs and allopurinol are among the commonest culprits": cite an
   Indian SJS/TEN series or soften.
4. ICMR rickettsial guideline 2015 wording (AUFI with thrombocytopenia and transaminitis; doxycycline on suspicion)
   and whether an ICMR Standard Treatment Workflow titled "acute febrile illness" exists under that name.
5. MoHFW measles-rubella surveillance guideline year (2021?) and case definition "fever with maculopapular rash".
6. CCHF in Gujarat and Rajasthan; KFD in the Western Ghats (Karnataka, Kerala, Goa, Maharashtra).
7. NICE NG240 (2024) as the meningococcal source; BAD SJS/TEN guideline 2016; WHO mpox clinical management 2025
   (check exact title and year).
8. Dengue convalescent rash timing (recovery phase, after defervescence) agrees with `arbo-dengue`.
9. CDC TSS (non-streptococcal) case definition 2011 as the question reference.

## Review notes (reviewer agent, 17 Dec 2026)

Confirmed: (1) RegiSCAR timing: morbilliform 4 to 14 d, SJS/TEN 4 to 28 d, DRESS 2 to 8 weeks. (2) SJS under 10%, overlap 10 to 30%, TEN over 30%; ALDEN high-risk drugs; vancomycin and dapsone are DRESS culprits. (3) Indian SJS/TEN series: kept as "among the commonest". (4) ICMR rickettsial guideline 2015: doxycycline 100 mg bd 7 d, azithromycin in pregnancy; INTREST (NEJM 2023) for severe disease. (6) CCHF Gujarat and Rajasthan; KFD Western Ghats. (7) NICE NG240 2024; BAD SJS/TEN 2016; WHO mpox 2025. (8) Convalescent rash after defervescence agrees with `arbo-dengue`. (9) CDC 2011 TSS: fever, erythroderma, desquamation 1 to 2 weeks, hypotension, 3 or more organs. Meningococcal doses agree with NG240.
Fixed: pearl no longer says dengue spares palms and soles (the convalescent rash often involves them); TSS distractor no longer gives "under 5%" blood-culture positivity; removed unverified "ICMR STW: acute febrile illness" source (no adult STW of that name found); measles-rubella guideline year (2021) unconfirmed, dropped. Pictures: all four re-downloaded, sha256 match, licences CC BY; reused titles and credits identical to first use. Alt and captions: removed unverifiable "boy", "10-year-old", "child's" (purpura) and "5 mm".
Cross-references: all 12 quoted titles match existing notes.
