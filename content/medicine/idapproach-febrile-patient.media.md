Covers ch. 119, 122, pages 941-947, 973-980

# Media plan: The febrile patient (grouped note, topic 1 of 1, Harrison's 21e ch. 119 and 122)

Wave 3 grouped note. `topic.chapter` is 119 and `source.pages` stays within ch. 119 (941 to 947), as WAVE3 requires;
the acutely ill febrile patient content comes from ch. 122. Only ch. 119 is in book.json. 1 picture (reused), no
video, no active lesson.

- `h-fa-approach`: one picture after `b-fa-exam`: the scrub typhus eschar in the popliteal fossa, reused from
  "Scrub typhus, spotted fevers and typhus". It teaches the one examination finding that most often settles an Indian
  undifferentiated fever, and where it hides.
- `h-fa-tests`: none. The rapid-test table carries it; a blood culture bottle photo would be decorative.
- `h-fa-emerg`: none. Purpura and necrotising fasciitis pictures already sit in the meningococcal, sepsis and skin
  infection notes; the syndrome table is the teaching here.
- `h-fa-india`: none; nothing visual to teach.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| scrub-typhus-eschar-popliteal | https://pmc-oa-opendata.s3.amazonaws.com/PMC13819393.1/26-0686-F2.webp | Scrub typhus eschar in the popliteal fossa (Figure 2) | Photo: Emerg Infect Dis 2026;32(12):2028-30, CC BY 4.0, via PMC | 743e8605b18d64d1b9721cc55778a27933c1e5694c3c79d59804c6d65e5c249c |

Reused picture: same sha256, title and credit as in rickettsia-scrub-typhus-spotted-fevers.json and
feverrash-approach-india.json (licence CC BY, checked there). Alt text copied; caption rewritten for this note.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 119 and ch. 122, from knowledge; original writing.
- Tuning: 4 sections, 25 blocks, 6 questions (1, 2, 2, 1), 11 cards (2, 4, 3, 2), 1 picture, 0 lessons.
  Warm-up: `q-fa-culture`, `q-fa-nf`.
- Cross-references by title: "Scrub typhus, spotted fevers and typhus"; "Leptospirosis: from monsoon fever to Weil's
  disease"; "Dengue: the virus, the three phases, warning signs and tests"; "Sepsis and septic shock: the first hour
  and after".

## Verify

1. Blood culture volume: about 20 mL per set in adults, two sets from separate venepunctures; volume as the main
   determinant of yield.
2. Procalcitonin: best evidence for stopping antibiotics in lower respiratory infection and sepsis.
3. Dengue NS1 in days 1 to 5; IgM from about day 5 (NCVBDC national dengue guideline).
4. ICMR 2019 syndromic guideline, acute undifferentiated fever: test malaria and dengue first; empirical doxycycline
   where scrub typhus or leptospirosis is likely; add ceftriaxone in sepsis or organ failure. Azithromycin in
   pregnancy.
5. Chrispal A et al., Trop Doct 2010 (South India AUFI series): scrub typhus the commonest identified cause; exact
   title and volume to confirm.
6. Meningitis: dexamethasone and antibiotics before CT when CT is indicated (IDSA 2004, ESCMID 2016); GCS threshold
   for imaging first.
7. Febrile neutropenia: antipseudomonal beta-lactam within 1 hour.

## Review (reviewer agent, 17 Dec 2026)

Confirmed against published sources:
1. Blood cultures: two sets, about 20 mL per adult set, volume the main determinant of yield: consistent with IDSA/ASM
   laboratory guidance (Miller JM et al., Clin Infect Dis 2018). Kept.
2. Procalcitonin to help stop, not start, antibiotics: consistent with Surviving Sepsis 2021 and 2026 and with
   "Sepsis and septic shock: the first hour and after". Kept.
3. Dengue NS1 days 1-5, IgM after day 5: NCVBDC national dengue guideline; matches the dengue and fever-rash notes.
4. ICMR 2019 syndromic guideline (AUFI: malaria and dengue tests first, empirical doxycycline, ceftriaxone if sick;
   azithromycin in pregnancy): consistent with the scrub typhus and fever-rash notes. Kept.
5. Chrispal A et al., Trop Doct 2010;40(4):230-4 (PMID 20870680): scrub typhus 47.5%, the commonest cause. Citation
   corrected to the confirmed volume and pages.
6. Meningitis: IDSA 2004 lists altered consciousness as a reason for CT first; ESCMID 2016 uses GCS <10. Option D's
   distractor text softened so it no longer implies GCS 11 mandates CT under every guideline; the key (treat before
   the scan) holds under both.
7. Febrile neutropenia: antipseudomonal beta-lactam within 1 hour of presentation (IDSA/ASCO 2018). Kept.
8. Guideline list updated from Surviving Sepsis 2021 to the 2026 guideline (sccm.org; septic shock or probable sepsis:
   antimicrobials immediately, ideally within 1 hour), matching the sepsis-management note.
9. Reused picture: sha256, title and credit identical to rickettsia-scrub-typhus-spotted-fevers.json and
   feverrash-approach-india.json (checked by grep).

Still uncertain: none material.
