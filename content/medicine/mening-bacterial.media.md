# Media plan: acute bacterial meningitis (topic 1 of 2, Harrison's 21e ch. 138)

One line per level-1 section: the media it carries, or none and why. 2 pictures placed, no video, one active lesson
(the only one in the chapter).

- `h-menb-clinical`: one picture. `b-menb-rash-image` after `b-menb-rash`: non-blanching petechial and purpuric rash
  of invasive meningococcal disease on a child's leg and arm (photo, no face). Teaches what the rash looks like,
  which words describe poorly. A Kernig sign photo would be decorative: the sign is defined in one line.
- `h-menb-lp`: one picture. `b-menb-gram-image` after `b-menb-gram`: N. meningitidis gram-negative diplococci on
  Gram stain, with blood and chocolate agar colonies (micrograph). Blood culture, not CSF; the caption says so. A CSF
  Gram stain of pneumococci was wanted but not found within the time cap. The first-hour algorithm is a block.
- `h-menb-treat`: none. Regimens and steroid timing are tables and text; the active lesson `b-menb-lesson` walks the
  first hour as a case (scan or not, regimen, Gram-positive rods, follow-up).
- `h-menb-after`: none. Complications and prophylaxis are lists of actions; an audiogram would be decorative.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| mening-meningococcal-rash | https://pmc-oa-opendata.s3.amazonaws.com/PMC13354754.1/CCR3-14-e73144-g003.jpg | Non-blanching petechial and purpuric rash in invasive meningococcal disease (Figure 1) | Photo: Clin Case Rep 2026;14(7):e73144, CC BY 4.0, via PMC | 6d603b7ca7a72f8cddef10ecd7f5b4220aa032ee29440282d435b637818d3ef8 |
| mening-meningococcus-gram | https://pmc-oa-opendata.s3.amazonaws.com/PMC13687642.1/fmed-13-1818444-g005.webp | Neisseria meningitidis on Gram stain and culture (Figure 5) | Stain and culture: Front Med (Lausanne) 2026;13:1818444, CC BY 4.0, via PMC | 0a787c12269bc3c7be88ae5ff8a98e33077ff8a5d2164a89da5ce2a9fe7ad859 |

Both licences read from the PMC open-data JSON: `license_code` "CC BY". Rash 709 x 474 px (JPEG); Gram 1400 x 1307
px (WebP; the S3 file names the figure g003 for the rash because PMC numbers files differently from the figure label).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 138, pages 1100 to 1109 (whole chapter). Original writing; guidelines by name only.
- Tuning: 4 sections, 41 blocks, 9 questions (2, 2, 3, 2), 19 cards, 2 pictures, 1 active lesson.
- Not taught here (topic 2): viral meningitis, CSF patterns side by side, TBM, JE and AES.

## Verify

1. "About 95% have two of four" and "under half have the triad": van de Beek NEJM 2004 (Dutch cohort, 44% triad).
2. ESCMID 2016 CT criteria wording (focal deficit excluding cranial nerve palsies, new seizures, GCS below 10, severe
   immunocompromise) and IDSA 2004 list.
3. NICE NG240 (2024): pre-hospital benzylpenicillin or ceftriaxone wording; dexamethasone timing window (some
   guidance allows up to 12 hours after the first antibiotic; text says "apart from short windows some guidelines
   allow"); hearing test "within four weeks".
4. ESCMID advice to stop dexamethasone in Listeria meningitis.
5. Ceftriaxone 2 g 12-hourly, amoxicillin 2 g 4-hourly, meropenem 2 g 8-hourly; vancomycin "for all" in IDSA.
6. ICMR 2019 syndromic guideline content for meningitis (ceftriaxone, ampicillin add-on, vancomycin with meropenem
   post-neurosurgery): drafted from memory; confirm wording and whether a newer ICMR edition changes it.
7. Pentavalent (Hib) UIP 2011 and PCV 2017, nationwide 2021; IBIS and DeNIS citations; neonatal gram-negative
   predominance in India.
8. Meningococcal chemoprophylaxis: ciprofloxacin 500 mg once in pregnancy per UKHSA 2024; rifampicin 600 mg 12-hourly
   2 days; ceftriaxone 250 mg IM; 7-day contact window; index-patient eradication when not on ceftriaxone.
9. Durations by organism (meningococcus 5 to 7, Hib 7 to 10, pneumococcus 10 to 14, Listeria 21+, GBS 14 to 21,
   gram-negatives 21+).
10. Saudi Hajj/Umrah ACWY requirement still current for 2026.
11. Neonatal regimen wording (ampicillin plus cefotaxime or gentamicin; ceftriaxone avoided).
