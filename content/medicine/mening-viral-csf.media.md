# Media plan: viral meningitis, CSF patterns and Indian look-alikes (topic 2 of 2, Harrison's 21e ch. 138)

One line per level-1 section: the media it carries, or none and why. No picture placed, no video, no active lesson
(the chapter's one lesson is in `mening-bacterial`).

- `h-menv-viral`: none. Causes and bedside clues are prose; a hand-foot-mouth rash photo would be marginal.
- `h-menv-csf`: none. The four-column CSF table `b-menv-csf-table` is the teaching device; a photo of CSF tubes
  would be decorative.
- `h-menv-mimics`: two pictures (picture pass, 18 Dec 2026). `b-menv-je-mri-img` after `b-menv-je`: axial T2 and DWI
  of Japanese encephalitis with bilateral thalamic hyperintensity (Pract Neurol 2026, CC BY 4.0). `b-menv-eschar-img`
  after `b-menv-eschar`: scrub typhus eschar in the popliteal fossa (Emerg Infect Dis 2026, CC BY 4.0; a US government
  journal, public domain).
- `h-menv-treat`: none. Treatment is a short list of decisions.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| je-mri-bilateral-thalami | https://pmc-oa-opendata.s3.amazonaws.com/PMC13638281.1/pn-26-5-g004.webp | MRI in Japanese encephalitis, bilateral thalamic T2 hyperintensity and restricted diffusion (Figure 4) | MRI: Pract Neurol 2026;26(5):e004299, CC BY 4.0, via PMC | 6415fc8eb25a6dc7a4b8c063f75fd108003170054fb3f8efbc1b619213cab647 |
| scrub-typhus-eschar-popliteal | https://pmc-oa-opendata.s3.amazonaws.com/PMC13819393.1/26-0686-F2.webp | Scrub typhus eschar in the popliteal fossa (Figure 2) | Photo: Emerg Infect Dis 2026;32(12):2028-30, CC BY 4.0, via PMC | 743e8605b18d64d1b9721cc55778a27933c1e5694c3c79d59804c6d65e5c249c |

Licences read from the PMC S3 .json (license_code "CC BY"). Sizes 1600 x 923 and 900 x 633. No faces, no brand names.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 138, pages 1100 to 1109. JE, AES and TBM sit in other chapters (137, 139, 178) but are
  taught here as the India differential; TBM treatment is left to the tuberculosis notes (`tb-treatment-prevention`)
  and Xpert Ultra on CSF to `tb-diagnosis`, so the facts must match those notes.
- Tuning: 4 sections, 32 blocks, 9 questions (2, 3, 2, 2), 17 cards, no pictures.

## Verify

1. CSF numbers in `b-menv-csf-table` (viral 10 to 500 cells; TB 50 to 500, protein 1 to 5 g/L; crypto pressure
   above 250 mm).
2. CSF lactate cut-off about 3.5 mmol/L and serum procalcitonin 0.5 ng/mL.
3. Bloody tap correction "1 white cell per 500 to 1,000 red cells".
4. India: MR (not MMR) in UIP; IAP ACVIP 2023 schedule citation.
5. TBM: CSF volume 6 mL or more for Xpert Ultra; Lancet consensus score (Marais 2010); INDEX-TB 2016 citation title.
6. JE: about 1 in 250 symptomatic; case fatality about a quarter; SA 14-14-2 at 9 and 16 to 24 months in UIP endemic
   districts; programme name (NPPCJA under NCVBDC); listed endemic states.
7. National AES guideline advising empirical doxycycline or azithromycin for scrub typhus; Jain et al. EID 2018
   citation details (Gorakhpur scrub typhus) unconfirmed.
8. HSV-2 meningitis: no proven benefit of antivirals in immunocompetent adults; valaciclovir suppression trial
   (Aurelius et al. 2012) did not prevent recurrence.
9. UK joint specialist societies viral meningitis guideline citation (McGill et al. J Infect 2016;72:405-38).
10. Drugs causing aseptic meningitis (NSAIDs, co-trimoxazole, IVIG, lamotrigine).

### Reviewer record (15 Dec 2026, separate agent)

- 1 Table ranges are within standard ranges (ICMR 2019 table 8.2 gives viral 10 to 1,000, TBM 50 to 1,000). Kept.
- 2 FIXED: lactate now "about 3.5 to 4 mmol/L" (UK 2016 guideline cut-off 35 mg/dL). Procalcitonin 0.5 kept.
- 3 FIXED: bloody tap now "roughly one white cell per 1,000 red cells" (UK 2016 guideline 1:1,000).
- 4 IAP ACVIP 2023 schedule confirmed (Indian Pediatr, Feb 2024). MR in UIP kept.
- 5 FIXED: "6 mL or more" could not be confirmed as a guideline figure; now "as large a volume as is safe". Marais
  2010 and INDEX-TB 2016 citations correct.
- 6 WHO JE fact sheet: about 1 in 250 infections severe; case fatality up to 30% (FIXED from "a quarter"); Culex
  tritaeniorhynchus, pigs and water birds; no antiviral. NPPCJA document: SA-14-14-2, two doses from 2013, with
  measles at 9 months and DPT booster at 16 to 24 months.
- 7 FIXED: the NCVBDC NPPCJA document does not advise empirical doxycycline; ICMR 2019 section 8.1 does (ceftriaxone,
  aciclovir, artesunate, doxycycline). Text and sources changed. Citation corrected to Mittal M et al. Emerg Infect
  Dis 2017;23(8):1414-6 (the "Jain 2018 EID" paper does not exist as cited).
- 8 Aurelius et al. 2012 (Clin Infect Dis) confirmed: valaciclovir suppression did not prevent recurrence.
- 9 McGill et al. J Infect 2016;72:405-38 confirmed.
- 10 Drug list matches McGill 2016 and the lamotrigine FDA warning. Kept.
- SAH row FIXED: LP for xanthochromia at least 12 hours after onset if a CT done after 6 hours is normal.
