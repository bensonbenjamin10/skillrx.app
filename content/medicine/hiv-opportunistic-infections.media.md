# Media plan: opportunistic infections and cancers in HIV (topic 4 of 5, ch. 202)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 3 pictures
placed, no video, the chapter's one active lesson (`b-hivo-lesson`, cryptococcal meningitis, 5 steps, 6 minutes).

- `h-hivo-tb`: none. TB films are in the TB chapter's notes (`tb-diagnosis`); a normal film would teach nothing on
  its own.
- `h-hivo-lung`: one picture. `b-hivo-pcp-image` after `b-hivo-pcp`: CT with bilateral perihilar ground glass of
  Pneumocystis pneumonia, before and after treatment. Teaches the pattern the text describes. The source patient was
  HIV-negative; the caption says so. A talaromycosis skin photo would also teach (umbilicated papules), but faces are
  identifiable in the candidates seen; not used.
- `h-hivo-cns`: two pictures and the lesson. `b-hivo-indiaink-image` after `b-hivo-crypto`: India ink with a
  capsulated budding yeast. `b-hivo-cmv-image` after `b-hivo-cmv`: fundus photographs of CMV retinitis in HIV.
  A ring-enhancing toxoplasma MRI was searched for; Europe PMC was unavailable at the time (503). Candidate for later.
- `h-hivo-other`: none placed. Kaposi sarcoma skin images found were under 640 px; oral hairy leukoplakia and
  thrush photos would teach, if one without a face is found later.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| hiv-pcp-ct-ground-glass | https://pmc-oa-opendata.s3.amazonaws.com/PMC13580520.1/cureus-0018-00000114640-i02.webp | Chest CT: bilateral perihilar ground-glass opacities of Pneumocystis pneumonia, before and after treatment (Figure 2) | CT: Cureus 2026;18(8):e114640, CC BY 4.0, via PMC | ddcb348eaacdea076a2b22121025bea6a3b512f6afc7ee0d46e288bd7753fceb |
| hiv-crypto-india-ink | https://pmc-oa-opendata.s3.amazonaws.com/PMC13714501.1/fmed-13-1970390-g003.webp | India ink mount of cerebrospinal fluid showing a budding, capsulated Cryptococcus neoformans yeast (Figure 3) | Micrograph: Front Med (Lausanne) 2026;13:1970390, CC BY 4.0, via PMC | 1e96a4d88bc3f95d8ec5ad80438c7d4c0bdd51634ca685c811dad58f3d1ecf19 |
| hiv-cmv-retinitis-fundus | https://pmc-oa-opendata.s3.amazonaws.com/PMC13397873.1/idr-18-00066-g001.jpg | Fundus photographs of HIV-associated CMV retinitis in three patients (Figure 1) | Fundus: Infect Dis Rep 2026;18(4):66, CC BY 4.0, via PMC | 00ab68f7c8cefc0453e0162a23da48f94ede92c3a72c0510335f1eae244a4426 |

Licences checked on the PMC open-data JSON: all three `license_code` "CC BY". Sizes 1600 x 866, 900 x 1196 and
761 x 421. No names, brands or faces visible. The CMV figure is a six-panel composite (one slit-lamp panel); the
reviewer may prefer cropping to panels A, B, E, F at import, which would change the hash. Rejected: PMC13770254 Kaposi
sarcoma figures (600 px), PMC13754744 CMV retinitis (HIV-negative Good syndrome, vitreous haze hides the retina).

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 202; `source.pages` 1527 to 1595. Our own words; guidelines cited by name.
- Scope: TB-HIV, TPT, PCP, bacterial pneumonia, talaromycosis, histoplasmosis, MAC, cryptococcal meningitis,
  toxoplasmosis, PCNSL and PML, CMV retinitis, mucosal candida, diarrhoea, cancers, prophylaxis. The AHD screening
  package and pre-emptive fluconazole are in topic 2; ART timing and IRIS in topic 3 (repeated here only as needed).
- Tuning: 4 sections, 38 blocks, 8 questions (2, 2, 2, 2), 15 cards (4, 4, 4, 3), 3 pictures, 1 lesson of 5 steps.
  Warm-up `q-hivo-lam`, `q-hivo-pcp`.

## Verify

1. WHO 2022 cryptococcal induction (single liposomal AmB 10 mg/kg + 14 days flucytosine 100 mg/kg/day + fluconazole
   1,200 mg/day) and the alternative (1 week AmB deoxycholate + flucytosine, then fluconazole 1,200 for week 2);
   maintenance stop rule (CD4 above 200, or above 100 with suppressed load, after at least 1 year).
2. Therapeutic LP rule: opening pressure 25 cm H2O or more; drain to halve or below 20.
3. PCP steroid schedule (prednisone 40 bd d1-5, 40 od d6-10, 20 od d11-21) and thresholds (PaO2 below 70, A-a 35).
4. NACO co-trimoxazole start (CD4 below 350 or WHO stage 3/4) and stop (CD4 above 350 on ART) rules; WHO 2014/2021
   allows continuation in high-malaria settings.
5. 3HP with once-daily dolutegravir (WHO TPT 2024; DOLPHIN study) and India's TPT rollout status for PLHIV (6H vs 3HP).
6. Name and year of the national joint HIV/TB framework (written as "National Framework for Joint HIV/TB
   Collaborative Activities, 2023").
7. MAC prophylaxis: azithromycin 1,200 mg weekly only if ART is not started promptly (NIH OI guidelines).
8. Kaposi sarcoma "uncommon in India": widely reported; keep qualitative.
9. CMV retinitis treatment: valganciclovir 900 mg bd for 21 days then 900 mg od; intravitreal ganciclovir for
   zone 1 lesions.
10. LF-LAM in TB-HIV: criteria as in `tb-diagnosis` (cross-topic consistency).

## Review (reviewer agent, 15 Dec 2026)

Confirmed or fixed against WHO cryptococcal 2022, WHO AHD package, NACO 2021 (text read), DHHS OI guidelines:
1. Confirmed: WHO 2022 induction, alternative, consolidation 800 mg 8 weeks, maintenance 200 mg, stop rule.
2. Confirmed: therapeutic LP at 25 cm H2O; drain to 50% or 20 cm H2O (WHO 2022, DHHS).
3. Confirmed: DHHS steroid thresholds and 21-day prednisone schedule.
4. Fixed: NACO 2021 Table 2.9.2 stops CPT when CD4 is above 350 on two counts 6 months apart, no stage 3/4
   condition; no viral load criterion. Start rule confirmed.
5. Confirmed: WHO TPT 2024 allows 3HP with once-daily dolutegravir. India 3HP wording softened to "being introduced".
6. Fixed: framework year 2023 not verifiable; year removed.
7. Confirmed (DHHS). 8. Kept qualitative.
9. Fixed: DHHS gives valganciclovir induction 14 to 21 days; text, card, summary now say 14 to 21.
10. Consistent with `tb-diagnosis` and `hiv-diagnosis-monitoring`.
Also fixed: recurrent severe bacterial pneumonia is WHO stage 4, not stage 3. CryptoDex: dexamethasone did not
raise deaths significantly; it gave more disability and adverse events; wording changed in pearl, question, lesson.
