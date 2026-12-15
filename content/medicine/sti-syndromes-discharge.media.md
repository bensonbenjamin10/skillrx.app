# Media plan: STIs, syndromes and discharge (Harrison's 21e ch. 136, topic 1 of 2)

Chapter 136 (pages 1078 to 1093, 16 pages) is split in two: this topic (approach, NACO kits, urethritis, cervicitis,
vaginal discharge) and `sti-pid-ulcers-prevention` (PID, genital ulcers, gonorrhoea resistance, doxy-PEP). Syphilis
and herpes are not repeated: they have their own notes and are cross-referred from the ulcer section of topic 2.
1 picture placed; 1 active lesson (the chapter's only lesson): a man with urethral discharge at a Suraksha clinic.

- `h-sti1-approach`: none. Syndrome table and the NACO kit list carry it.
- `h-sti1-ureth`: no picture. Wanted: a urethral Gram stain with gram-negative intracellular diplococci; no CC BY
  candidate found in the time cap. The active lesson `b-sti1-lesson` sits here.
- `h-sti1-women`: one picture after `b-sti1-bv`: four panels of bacterial vaginosis (normal vulva, grey frothy
  discharge on speculum view, clue cell on wet mount, Gram stain Nugent 9). Teaches the bedside and microscope signs
  of Amsel's criteria. Clinical genital photograph, no face, no brand; consent stated by the authors. Figure 8 of
  the same article (trichomoniasis, strawberry cervix) was **rejected**: the speculum shows a printed brand name.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| sti-bacterial-vaginosis-clue-cells | https://pmc-oa-opendata.s3.amazonaws.com/PMC13608924.1/microorganisms-14-01930-g006.webp | Clinical and microscopic findings of bacterial vaginosis in pregnancy, with clue cells and Nugent score 9 (Figure 6) | Clinical photographs and micrographs: Microorganisms 2026;14(9):1930, CC BY 4.0, via PMC | 6cfbd01d4b0e58cb7fb2d68bbae9e0fc681484622188c1b1043a404b679552ea |

Licence read from the S3 JSON: `license_code` "CC BY". Size 1600 x 1617 px. Not used by another note.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 136; `source.pages` is the whole chapter, 1078 to 1093. Guidelines cited by name only.
- Tuning: 3 sections, 31 blocks, 7 questions (2, 2, 3 by section), 15 cards, 1 lesson (4 steps, 6 minutes).
- NACO kit contents match `syphilis-stages-serology-treatment` (Kits 3 and 4) and `hsv-herpes-simplex` (Kit 5).

## Verify

1. NACO kit contents and colours (2014 national guidelines): Kit 1 grey cefixime 400 mg + azithromycin 1 g; Kit 2
   green secnidazole 2 g + fluconazole 150 mg; Kit 3 white BPG 2.4 MU + azithromycin 1 g; Kit 4 blue doxycycline
   15 days + azithromycin 1 g; Kit 5 red acyclovir 400 mg tds 7 days; Kit 6 yellow cefixime 400 mg + metronidazole
   400 mg bd + doxycycline 100 mg bd 14 days; Kit 7 black doxycycline 21 days + azithromycin 1 g. Check whether a
   newer NACO guideline (2024) changed any kit.
2. CDC 2021 urethritis criteria: 2 or more WBC per oil-immersion field; LE positive or 10 or more WBC per HPF in
   first-void urine.
3. CDC 2021: ceftriaxone 500 mg IM (1 g if 150 kg or more); doxycycline 7 days for chlamydia; M. genitalium
   doxycycline then moxifloxacin 400 mg 7 days; T. vaginalis women metronidazole 500 mg bd 7 days, men 2 g once.
4. Epididymitis regimens (ceftriaxone + doxycycline 10 days; + levofloxacin after insertive anal sex).
5. HIV risk two- to fourfold with STI; partner window 60 days; abstain 7 days.
6. CDC screening: women under 25 yearly; MSM at all exposed sites at least yearly, 3 to 6 monthly if high risk.
7. Indian RTI aetiology statement (BV and candidiasis commoner than GC/CT in women with discharge): add a specific
   Indian study citation.

## Review (reviewer agent, 15 Dec 2026)

Checked against CDC STI guidelines 2021 (no full CDC update found for 2025), WHO 2024 updated gonorrhoea, chlamydia and syphilis treatment, and **NACO National Technical Guidelines on STI and RTI, 2024** (Table 3.9), plus NACO kit technical specifications 2023.

1. **Fixed: NACO 2024 changed the kits.** Kit 1 grey is now cefixime **800 mg** + azithromycin 1 g (also scrotal swelling and presumptive treatment); Kit 4 blue doxycycline **14** days (not 15); Kit 6 yellow cefixime **800 mg**; Kit 7 black doxycycline 21 days alone (bubo and LGV proctitis); new **Kit 8 brown** for anorectal discharge (cefixime 800 mg + doxycycline 7 days). Colours unchanged. Kits block, lesson step 2, fallback, card c-sti1-grey and summary updated. Guideline and sources now cite NACO 2024.
2. Confirmed: CDC 2021 urethritis criteria.
3. Confirmed: CDC 2021 regimens. **Fixed** q-sti1-gc-rx distractor C: the CDC and WHO cefixime alternative is 800 mg. Added WHO 2024 (ceftriaxone 1 g IM; doxycycline preferred for chlamydia) to the 2021 pearl.
4. Confirmed: epididymitis regimens (CDC 2021; same in NACO 2024).
5. Kept: HIV risk two- to fourfold; 60-day partner window and 7-day abstinence confirmed (CDC, NACO 2024).
6. Confirmed: CDC screening.
7. **Fixed**: unsourced Indian aetiology sentence replaced with NACO 2024's own statement (candidiasis, BV and trichomoniasis commonest; discharge predicts cervical infection poorly). The India block now gives the 2024 rule: speculum for all; Kit 1 added for signs of cervicitis; if no speculum, treat all five (Kits 1 and 2); secnidazole preferred.
8. **Fixed**: BV partner treatment changed from "No" to "Not routinely" after Vodstrcil LA et al., NEJM 2025 (male-partner treatment reduced recurrence); q-sti1-trich distractor A updated.

Cross-note inconsistency for the content head (not edited, outside this chapter): `syphilis-stages-serology-treatment` block 30 says NACO Kit 4 holds doxycycline for **15** days and cites NACO 2014; NACO 2024 says 14 days. `hsv-herpes-simplex` already cites NACO 2024 and is consistent.
