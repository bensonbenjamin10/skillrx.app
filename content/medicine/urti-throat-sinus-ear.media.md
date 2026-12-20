# Media plan: sore throat, sinusitis and earache (topic 1 of 1, Harrison's 21e ch. 35)

Wave 3 light note. One line per level-1 section: the media it carries, or none and why. 1 picture, no video, no
active lesson.

- `h-urt-throat`: none. Strep throat and the diphtheria membrane are pictured in "Streptococci: strep throat,
  invasive group A, group B, viridans and S. gallolyticus" and "Diphtheria: membrane, antitoxin, myocarditis and
  India's resurgence"; the score is a table.
- `h-urt-sinus`: none. Sinusitis is a clinical diagnosis; a sinus film would teach the wrong lesson (the trap block says why).
- `h-urt-ear`: `b-urt-tm-image`, a row of otoscopic eardrums (AOM, OME, normal), placed after `b-urt-aom`. It
  teaches the one sign that makes the diagnosis: a bulging drum, not a red one.
- `h-urt-amr`: none. Policy and advice.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| tympanic-membrane-aom-ome-normal | https://pmc-oa-opendata.s3.amazonaws.com/PMC13573547.1/IGEN_A_2726138_F0001_C.webp | Tympanic membrane images: acute otitis media, otitis media with effusion and a normal drum (Figure 1) | Survey images: Eur J Gen Pract 2026;32(1):2726138, CC BY 4.0, via PMC | 64b29393b8835d63a8034a4d056c5c09b3473eb11a366bcce5f3e373d5bdbce9 |

Licence checked in PMC13573547.1.json: `license_code` "CC BY". 1500 x 351 px. No faces or brand names.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 35, pages 247 to 255. Original writing; guidelines named only.
- Tuning: 4 sections, 24 blocks, 5 questions (1, 1, 2, 1), 10 cards (4, 2, 3, 1). Warm-up: `q-urt-centor`,
  `q-urt-cold`.
- Cross-referred by exact title: "Epstein-Barr virus: infectious mononucleosis and EBV cancers", "Streptococci:
  strep throat, invasive group A, group B, viridans and S. gallolyticus", "Diphtheria: membrane, antitoxin,
  myocarditis and India's resurgence", "Mucormycosis: ROCM, CAM and treatment", "Antibiotics: choosing, dosing,
  stopping, and resistance from ESBL to VRE". Centor wording kept the same as the streptococci note.

## Verify

1. GAS share of sore throat: 5 to 15% adults, 20 to 30% children (IDSA 2012).
2. ICMR syndromic guidance (2019, 2nd ed 2022) on pharyngitis: does it explicitly allow empirical treatment of a
   high clinical score where no test is available? Confirm wording, else soften the india block.
3. Watkins DA et al. NEJM 2017;377:713-22: global RHD burden, India's share.
4. IDSA 2012 ABRS: three patterns (10 days, severe onset 39 °C plus purulence 3 to 4 days, double sickening);
   amoxicillin-clavulanate first line in IDSA, 5 to 7 days adults; plain amoxicillin acceptable in other guidance
   (AAO-HNS 2015).
5. AAP 2013 AOM: bulging TM required (or new otorrhoea); observation option over 2 years for non-severe unilateral
   (and 6 to 23 months unilateral non-severe); high-dose amoxicillin 80 to 90 mg/kg/day. Note text simplifies the
   under-2 rules ("bilateral disease under 2" treated at once): confirm.
6. India the largest consumer of antibiotics (Klein EY, PNAS 2018: largest total consumption in 2015).
7. NAP-AMR 2.0 released November 2025 (consistent with the antibiotics note).
8. CSOM prevalence in India high (WHO 2004 lists India among countries with prevalence over 4%).
9. Delayed prescribing reduces use without worse outcomes (Cochrane, Spurling 2017).
10. Sinus CT abnormal in most people with a common cold (Gwaltney JM, NEJM 1994;330:25-30: 87% maxillary sinus abnormality).

## Review (reviewer agent, 17 Dec 2026)

Picture checked: re-downloaded, sha256 and 1500 x 351 match; PMC13573547.1.json licence "CC BY". Five drums labelled AOM, AOM, OME, AOM, Normal; alt and caption match what is visible.

Confirmed, with sources:
- Item 1, 4: IDSA GAS pharyngitis 2012 and IDSA ABRS 2012 (three patterns, 5 to 7 days in adults); NICE NG79 (sinusitis) and NG84 (sore throat) expected durations of 1 week, 2 to 3 weeks, 3 weeks.
- Item 2: ICMR-DHR Standard Treatment Workflow, pharyngitis and sore throat (Oct 2019): Centor 0 to 1 no antibiotic, 2 to 3 test, 4 treat without waiting; amoxicillin 10 days. It does not say "treat a high score where no test exists"; India block, Centor table, question and card reworded to match, and source changed.
- Item 5: AAP 2013 AOM: observation option for non-severe unilateral AOM at 6 to 23 months and non-severe uni- or bilateral at 24 months or more; severe = moderate or severe otalgia, otalgia 48 hours or more, or 39 °C. Block and question corrected (the note had limited observation to over-2 unilateral and did not mention 6 to 23 months).
- Item 7: NAP-AMR 2.0 launched 18 Nov 2025 (MoHFW; newsonair).
- Diphtheria: Td operational guidelines (MoHFW, supplies from Nov 2018): 69 to 77% of cases aged 5 or more in 2017 to 2018; Kerala 2016 outbreak mostly over 10. Gavi 2025: child deaths in Deeg, Rajasthan, ages 5 to 10. Block now says "children over 5, adolescents and adults", adds Rajasthan 2025, and "rolled out from late 2018".

Still uncertain: items 3, 6, 8, 9, 10 kept as general statements (no numbers in the note).
