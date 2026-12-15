# Media plan: candidiasis (Harrison's 21e ch. 216, topic 1 of 1)

One topic for the chapter (pages 1670 to 1675, under 10 pages). 1 picture placed, no video, 1 active lesson
(`b-cand-lesson`, the chapter's only lesson).

- `h-cand-host`: none. Host defences, risks and species are prose, a list and a table; a picture of budding yeast
  would be decorative next to them. Wanted later: a Gram stain or KOH of budding yeast with pseudohyphae.
- `h-cand-mucosal`: one picture, after `b-cand-oeso`: two endoscopy frames of severe Candida oesophagitis
  (confluent white plaques narrowing the lumen; friable red mucosa with adherent plaques). Teaches what the
  endoscopist sees and why odynophagia is so severe. Wanted later: an intraoral photo of pseudomembranous thrush
  with no face.
- `h-cand-dx`: none placed. A fundus photo of Candida chorioretinitis would teach the eye exam well; searches found
  none with an accepted licence in the time cap (Europe PMC timed out twice). Wanted later: fundus photo of fluffy
  white chorioretinal lesions; CT or ultrasound of bull's-eye lesions in hepatosplenic candidiasis.
- `h-cand-treat`: none. Treatment and C. auris control are a sequence and a list, taught by the active lesson.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| candida-oesophagitis-endoscopy | https://pmc-oa-opendata.s3.amazonaws.com/PMC13654568.1/gr1.webp | Endoscopy of severe Candida oesophagitis: confluent white plaques and friable mucosa (Figure 1) | Endoscopy: IDCases 2026;46:e02789, CC BY 4.0, via PMC | 62e68937188686fec0abb2c692b3f2f7cb5ee461c5d7cf1f910cef0a5f4ea479 |

Licence read from the S3 JSON: `license_code` "CC BY". 1600 x 639 px. No faces, no brand names. Not used by any
other note.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 216; `source.pages` is the whole chapter, 1670 to 1675. Guidelines cited by name only.
- Tuning: 4 sections, 37 blocks, 9 questions (2, 2, 2, 3 by section), 19 cards (5, 5, 4, 5), 1 lesson (5 steps).

## Verify

1. Chakrabarti et al., Intensive Care Med 2015 (27 Indian ICUs, about 1,400 episodes): incidence several times
   Western rates (about 6.5 per 1,000 ICU admissions), C. tropicalis commonest, more than 30 species, about 45%
   mortality. Wording kept qualitative ("close to half died").
2. C. auris "about one in twenty" ICU candidaemia isolates in India (Rudramurthy et al., JAC 2017: about 5%).
3. C. auris first described 2009 (Japan, ear canal); Indian clusters reported from 2013 (Chowdhary, EID 2013);
   clade I as the South Asian clade. Now often written Candidozyma auris; the note keeps C. auris.
4. IDSA 2016 doses: caspofungin 70 then 50 mg; micafungin 100 mg; anidulafungin 200 then 100 mg; fluconazole 800
   then 400 mg; L-AmB 3 to 5 mg/kg; step-down at 5 to 7 days; 2 weeks after first negative culture.
5. IDSA 2016 mucosal: oropharyngeal fluconazole 100 to 200 mg 7 to 14 days; oesophageal 200 to 400 mg 14 to 21
   days with empirical trial; recurrent VVC 10 to 14 days then 150 mg weekly 6 months; boric acid 600 mg 14 days.
6. Recurrent VVC definition: 4 or more a year (IDSA 2016) vs 3 or more (CDC STI 2021). Check before sign-off.
7. Blood cultures detect "about half" of invasive candidiasis (Clancy and Nguyen, CID 2013: about 50%).
8. Chorioretinitis duration at least 4 to 6 weeks; echinocandins poor eye penetration (IDSA 2016).
9. C. auris disinfection: chlorine-based or hydrogen peroxide (CDC/EPA List P); quaternary ammonium alone
   unreliable. C. auris misidentified as C. haemulonii by older biochemical systems.
10. WHO fungal priority pathogens list (Oct 2022) critical group: C. auris, C. albicans, A. fumigatus,
    C. neoformans.
11. Empirical echinocandin in ICU: stop at 4 to 5 days if no response and no evidence (IDSA 2016).

## Review (reviewer agent, 15 Dec 2026)

Checked against IDSA 2016 (Pappas), the ECMM/ISHAM/ASM global candidiasis guideline (Lancet Infect Dis 2025;
25(5):e280, added to `source.guidelines`), CDC C. auris guidance, WHO FPPL 2022 and Indian studies. No clinical
errors found; doses, step-down, duration, eye and urine rules agree with both guidelines.

- Items 1, 2 confirmed: Chakrabarti, Intensive Care Med 2015 (27 ICUs, 6.51 per 1,000 admissions, C. tropicalis
  about 42%, 31 species, 30-day mortality about 45%); Rudramurthy, JAC 2017 (C. auris 5.2%; longer ICU stay,
  respiratory illness, procedures).
- Item 3, reworded: Chowdhary, Emerg Infect Dis 2013 reported Delhi isolates from 2009 onwards; text now says
  "reported from Indian hospitals in 2013 (isolates from 2009 onwards)". Clade I South Asian confirmed.
- Items 4, 5, 7, 8, 9, 10, 11 confirmed. Item 6: both definitions are shown in the text; keep.
- Still uncertain: none that changes a key.
