# Media plan: staph-aureus-cons (Harrison's 21e ch. 147, topic 1 of 1)

One topic for the chapter (pages 1178 to 1187, 10 pages). 1 picture placed, no video, 1 active lesson
(`b-staph-lesson`, the chapter's only lesson: S. aureus bacteraemia in a dialysis patient, from Gram stain to duration).

- `h-staph-organism`: one picture. `b-staph-gram-image` after `b-staph-organism`: Gram stain of Gram-positive cocci in
  grape-like clusters. Teaches the cluster shape that separates staphylococci from streptococci on the first report.
- `h-staph-sab`: none. The bundle is a numbered list and the lesson walks it; an echo of a vegetation sits in the
  endocarditis notes.
- `h-staph-mrsa`: none. Drug choice and dosing are tables and text; a D-test plate photo was searched for but not
  found under CC BY in the time cap.
- `h-staph-toxin`: none placed. Wanted: palmar desquamation after TSS (the one CC BY candidate, Case Rep Pediatr
  2026;2026:5429201 Figure 2, is 600 px wide, below the 640 px floor) and SSSS peeling skin in a child (no face).
- `h-staph-cons`: none. Contaminant rules are a table; no picture teaches them better.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| staph-gram-clusters | https://pmc-oa-opendata.s3.amazonaws.com/PMC13242279.1/cureus-0018-00000108432-i02.jpg | Gram stain showing Gram-positive cocci in clusters (Figure 2) | Stain: Cureus 2026;18(5):e108432, CC BY 4.0, via PMC | 5fedbb8b604af039c795ca2137e1120233cc00c819373065883d136e95aa4bf2 |

Licence checked in PMC13242279.1.json: `license_code` "CC BY". 750 x 498 px.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 147; `source.pages` is the whole chapter, 1178 to 1187. No block-level pages, figure
  numbers or quotations. Guidelines cited by name only.
- Tuning: 5 sections, 50 blocks, 11 questions (1, 3, 3, 2, 2), 20 cards (3, 5, 4, 4, 4), 1 picture, 1 lesson (4 steps,
  6 minutes). Warm-up: `q-staph-sab-single`, `q-staph-vanc-auc`, each re-asked after its teaching block.
- Skin infections, endocarditis, osteomyelitis and septic arthritis are pointed to their own notes
  (`ssti-skin-soft-tissue`, `ie-*`, `osteomyelitis-bone-infection`, `septicarthritis-joint-infection`), not retaught.

## Verify

1. Nasal carriage "about a third" (literature range 20 to 30% persistent, more intermittent).
2. SAB mortality "a fifth to a quarter within three months"; endocarditis "roughly one in eight" (published ranges
   about 10 to 25% depending on TEE use).
3. IDSA 2011 uncomplicated criteria and durations (14 days; 4 to 6 weeks complicated), and "repeat cultures every 24
   to 48 hours".
4. SABATO (Kaasch et al., Lancet Infect Dis 2024): early oral switch after 5 to 7 days IV non-inferior in low-risk
   SAB. Check the exact eligibility wording.
5. ARREST (Thwaites, Lancet 2018) no benefit from adjunctive rifampicin; gentamicin nephrotoxicity without benefit.
6. Cefazolin versus anti-staphylococcal penicillins: equal efficacy, fewer adverse effects (observational data and
   meta-analyses; the CloCeBa trial).
7. Daptomycin 6 mg/kg label dose; 8 to 10 mg/kg common practice; persistent MRSA bacteraemia with daptomycin plus
   ceftaroline.
8. Vancomycin 2020 consensus: AUC24 400 to 600 mg·h/L (MIC 1), loading 20 to 35 mg/kg by actual body weight, 3 g cap
   (practice, not universal), maintenance 15 to 20 mg/kg every 8 to 12 hours.
9. India MRSA "roughly two in five" from ICMR AMRSN annual reports (check the 2023 report's figure and title);
   linezolid resistance reports from Indian centres; ICMR treatment guidelines 2022 title.
10. CDC 2011 staphylococcal TSS case definition items; blood culture positivity under 5%; "about half non-menstrual".
11. SSSS split level: subcorneal / granular layer (desmoglein 1); adults with kidney failure.
12. Staphylococcal food poisoning incubation 1 to 6 hours.
13. S. saprophyticus "late summer" seasonality; novobiocin resistance.
14. Decolonisation: mupirocin plus chlorhexidine for about 5 days; household decolonisation for recurrent boils.

## Review (reviewer agent, 15 Dec 2026)

Confirmed (sources):
- 3, 5, 6, 7, 8: IDSA 2011 MRSA guideline (uncomplicated SAB criteria, 14 days vs 4 to 6 weeks; high-dose daptomycin
  with a second agent for persistent bacteraemia); ARREST (Lancet 2018); ASHP/IDSA/PIDS/SIDP 2020 vancomycin consensus
  (AUC 400 to 600, loading 20 to 35 mg/kg, 3 g cap). SNAP (2025, NEJM): cefazolin non-inferior to flucloxacillin for
  90-day mortality (15.0% vs 17.0%) with less AKI; added to `b-staph-mssa`.
- 4: SABATO (Kaasch, Lancet Infect Dis 2024;24:523-34): oral switch after 5 to 7 days IV non-inferior in low-risk SAB.
  Table wording changed from "after a week" to "after 5 to 7 days".
- 9: ICMR AMRSN Annual Report Jan to Dec 2023: MRSA 44.5% (cefoxitin), close to 50% in ICUs; linezolid resistance
  rare, use discouraged because it is an anti-TB drug. India block reworded to these figures (was "two in five",
  "linezolid resistance reported").
- 10 to 13: CDC 2011 TSS case definition items match; blood cultures under 5%; SSSS desmoglein 1; food poisoning 1 to
  6 h; S. saprophyticus novobiocin resistance: standard teaching, kept.
- Fixed: S. lugdunensis "usually penicillin-sensitive" softened to "often" (block and q-staph-lugdunensis); slug
  removed from prose in `b-staph-pointer`.
- Consistent with ie-treatment-prevention (MSSA switch to beta-lactam, AUC 400 to 600) and
  community-acquired-pneumonia (MRSA cover only with risk factors; S. aureus after influenza).

Still uncertain: 1, 2 (carriage and mortality fractions are rounded ranges); 14 (decolonisation duration, kept as
"about 5 days").
