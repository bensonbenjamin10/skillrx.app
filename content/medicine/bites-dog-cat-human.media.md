# Media plan: Infectious complications of bites (topic 1 of 1, Harrison's 21e ch. 141)

Wave 3 light note. One line per level-1 section: the media it carries, or none and why. 1 picture, no video, no
active lesson (the decisions are short and sit in the questions).

- `h-bite-first`: none. Wound care is a list; a photo of a dog bite adds nothing a doctor cannot picture.
- `h-bite-bugs`: none. A table carries the organisms; a Gram stain of Pasteurella would not change practice.
- `h-bite-abx`: none. Drug choice is text.
- `h-bite-fight`: one photo (`b-bite-fight-image`): a fight bite days later, small wound over the ring-finger
  knuckle with a swollen finger held flexed. It teaches that the wound looks trivial. The paired X-ray (Figure 2)
  was not placed: the bone change is subtle and the photo teaches the sign.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| bites-fight-bite-hand | https://pmc-oa-opendata.s3.amazonaws.com/PMC9701090.1/cureus-0014-00000030765-i01.jpg | Fight bite: swollen flexed ring finger with a puncture wound over the knuckle (Figure 1) | Photo: Cureus 2022;14(10):e30765, CC BY 4.0, via PMC | 8a239986146ffdad6c1b9ee3ea59e293f9aaf4416e6bc4e337b803e27e73e362 |

Licence checked in PMC9701090.1.json on the S3 copy: `license_code` "CC BY". 750 x 491 px. No face, no brand.
Europe PMC returned 503; found through OpenAlex.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 141, pages 1124 to 1127. Original writing; guidelines named only.
- Tuning: 4 sections, 26 blocks (22 non-heading), 5 questions (0, 2, 2, 1), 11 cards (3, 2, 3, 3), 1 picture,
  0 lessons. Warm-up: `q-bite-cat`, `q-bite-fight`.
- Cross-references by exact title: "Rabies: after the bite, and when prevention fails"; "Tetanus: spasms, intensive
  care and wound prophylaxis"; "Skin and soft-tissue infections: cellulitis to necrotising fasciitis".

## Verify

1. Infection rates: cat bites infected far more often than dog bites (commonly quoted up to 30 to 50% versus about
   5 to 15%); kept qualitative in the note.
2. Pasteurella cellulitis onset within 12 to 24 hours of a cat bite.
3. IDSA 2014: pre-emptive amoxicillin-clavulanate for 3 to 5 days for high-risk bites (immunocompromised,
   asplenic, advanced liver disease, oedema, moderate to severe injury especially hand or face, penetration of
   periosteum or joint capsule). Adult dose 875/125 mg twice daily.
4. Penicillin-allergy alternatives (doxycycline; cotrimoxazole, or a fluoroquinolone, with metronidazole or
   clindamycin; moxifloxacin alone).
5. Durations: cellulitis 1 to 2 weeks; septic arthritis or tenosynovitis about 3 to 4 weeks; osteomyelitis at least
   4 to 6 weeks.
6. Eikenella corrodens resistant to clindamycin and metronidazole (and first-generation cephalosporins).
7. NCDC 2019 rabies guidance: wash with soap and running water for about 15 minutes; avoid immediate suturing; if
   needed, suture after RIG infiltration (timing of delayed suture not stated in the note).
8. Capnocytophaga risk groups (asplenia, cirrhosis, alcohol misuse, steroids); "mortality is high" kept without a
   figure.
9. Monkey (macaque) bites: B virus (Macacine herpesvirus 1) risk mainly with captive macaques; rabies assessment for
   monkey bites in India per NCDC.

## Review (reviewer agent, 17 Dec 2026)

Changes made:
- Removed the cat-bite pearl `b-bite-pearl` (trim: 26 to 25 blocks; its point is in the text and q-bite-cat).
- Host list for pre-emptive antibiotics aligned to IDSA 2014: "diabetes" replaced by "advanced liver disease"
  (diabetes is not in the IDSA list); card c-bite-proph updated.
- Trap and card c-bite-avoid: clindamycin alone added to the drugs that miss Pasteurella (IDSA 2014 Table 5).
- Picture: looked at it and read the source case. Alt text no longer claims the finger is visibly flexed (in the photo
  the fingers look straight; the paper states it). Caption corrected from "days later" to three weeks, and from
  joint infection to bone (the case had osteomyelitis at the MCP region); notes she was sent away after irrigation
  alone. sha256 and 750 x 491 confirmed on a fresh S3 download; library title and credit unchanged.

Verify list, outcome:
1. Kept qualitative. Accepted.
2. Pasteurella onset within 12 to 24 h: standard teaching (Talan, NEJM 1999). Confirmed.
3. Confirmed against IDSA SSTI 2014 (Stevens, CID 2014;59:e10) section on animal bites: pre-emptive therapy 3 to 5
   days for immunocompromised, asplenic, advanced liver disease, oedema, moderate to severe injury especially hand
   or face, possible periosteum or joint capsule penetration. Genital wounds and cat bites come from Harrison's list.
4. IDSA Table 5: doxycycline, cotrimoxazole (poor anaerobe cover), fluoroquinolones plus anaerobic cover,
   moxifloxacin. Confirmed.
5. Durations: accepted as standard practice; not a guideline figure.
6. Eikenella resistant to clindamycin, metronidazole and first-generation cephalosporins. Confirmed (IDSA Table 5,
   doxycycline and amoxicillin-clavulanate active).
7. NCDC 2019 expert-group minutes: washing with soap and water "up to 15 minutes", antiseptic if available.
   Suturing avoided, and RIG infiltrated first if unavoidable: WHO position paper 2018 and NRCP 2019. Consistent with
   "Rabies: after the bite, and when prevention fails" (which says suture loosely after a few hours).
8. Capnocytophaga risk groups: accepted; no mortality figure given.
9. Monkey bites: category exposures under NRCP; B virus wording kept general. Accepted.
Consistency: rabies and tetanus notes cross-referred by exact title; no contradiction found.
