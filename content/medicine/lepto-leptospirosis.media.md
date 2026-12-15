# Media plan: leptospirosis, from monsoon fever to Weil's disease (chapter 184, topic 1 of 1)

One line per level-1 section: the media it carries, or none and why. 1 picture placed, no video, one active lesson
(the chapter's only one).

- `h-lpt-exposure`: none. Exposure and geography are told in words; a rat or a flooded street would be decorative.
- `h-lpt-clinical`: one picture.
  1. `b-lpt-ct-image` after `b-lpt-sphs`: chest CT of diffuse alveolar haemorrhage in severe leptospirosis (scan).
     Teaches what the lung looks like in the complication that kills most patients. A conjunctival suffusion photo
     would also teach; none with a clean open licence and no identifiable face was found in the time cap.
- `h-lpt-diagnosis`: none. Test timing is a table; an agglutination plate or ELISA report would be decorative.
- `h-lpt-treatment`: active lesson `b-lpt-lesson`. Reading the clues, matching the test to the day, choosing the
  antibiotic and acting on lung haemorrhage are time-ordered decisions that a case teaches better than a list.
- `h-lpt-prevention`: none. Prophylaxis is a dose and a rule.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| leptospirosis-dah-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13810250.1/cureus-0018-00000118665-i02.webp | Chest CT of diffuse alveolar haemorrhage in severe leptospirosis (Figure 2) | Scan: Cureus 2026;18(10):e118665, CC BY 4.0, via PMC | 811c98e4c155a75d2cedf4f5a7f4ecf12930f7637b66f5a4b8934b908f42c7ef |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 184; `source.pages` is the whole chapter, 1417 to 1420.
- Cross-referred in `b-lpt-xref` to the notes on dengue, malaria, enteric fever, scrub typhus, KFD/CCHF/hantavirus
  (`arbo-kfd-cchf-hanta`, whose hantavirus trap this note's table echoes) and fever of unknown origin
  (`fever-of-unknown-origin`, which lists leptospirosis). No scrub typhus note exists yet in content/medicine.
- Tuning: 5 sections, 39 blocks, 8 questions (1, 3, 2, 1, 1 per section), 17 cards (4, 5, 4, 3, 1), 1 picture,
  1 lesson of 4 steps.

## Verify

1. Endemic states list and the Andaman haemorrhagic fever history; Mumbai 2005 and Kerala 2018 post-flood outbreaks.
2. ICMR-RMRC Port Blair as national reference laboratory and WHO collaborating centre.
3. NPPCL: name and scope (endemic states) under NCDC.
4. Incubation 7 to 12 days (range 2 to 30); anicteric about 90%, severe 5 to 10%; Weil's case fatality 5 to 15%;
   SPHS mortality over 50%.
5. MAT: four-fold rise; single titre "commonly 1:400 or more in endemic areas" (laboratory cut-offs vary).
6. Modified Faine's criteria (2012 amendment) threshold of 25.
7. NCDC 2015 doses: doxycycline 100 mg twice daily 7 days; benzylpenicillin 1.5 million units 6-hourly; ceftriaxone
   1 g daily; 7 days; prophylaxis doxycycline 200 mg weekly. Azithromycin 3-day course for children and pregnancy.
8. Daily dialysis lowering mortality (Andrade et al., 2007); ECMO as rescue.
9. Kerala mass doxycycline prophylaxis for flood relief and MGNREGA workers.
10. Real-time PCR target lipL32.

## Review (reviewer agent, 15 Dec 2026)

Fixed:
- Programme name: NCDC calls it the Programme for Prevention and Control of Leptospirosis (PPCL), not "National
  Programme ... (NPPCL)"; corrected in guidelines, sources and text. Scope updated to 181 districts in 12 states and
  2 UTs (NCDC PPCL page).
- Prophylaxis efficacy: "may reduce severe disease" replaced; Cochrane 2009 (Brett-Major and Lipnick) found weak,
  inconsistent evidence, so the text now says so.

Verify list, outcome:
1. Endemic states confirmed (PPCL initial states: Gujarat, Kerala, Tamil Nadu, Maharashtra, Karnataka, A and N);
   Andaman haemorrhagic fever, Mumbai 2005 and Kerala 2018 outbreaks: accepted.
2. Confirmed: ICMR-RMRC Port Blair, national reference lab and WHO collaborating centre.
3. Fixed (PPCL).
4. Accepted ranges (WHO 2003: incubation 2 to 30 days; SPHS mortality over 50% in published series).
5. Accepted with the stated caveat that cut-offs vary.
6. Confirmed: modified Faine's (2012) score 25 or more for presumptive diagnosis.
7. Confirmed: NCDC 2015 doses (doxycycline 100 mg twice daily 7 days; benzylpenicillin 1.5 MU 6-hourly or
   ceftriaxone 1 g daily, 7 days; prophylaxis doxycycline 200 mg weekly).
8. Confirmed: Andrade et al., CJASN 2007, daily dialysis lowered mortality.
9. Accepted: Kerala doxycycline drives for flood-relief and MGNREGA workers.
10. Confirmed: lipL32 is the usual real-time PCR target.
Still uncertain: none of substance.
