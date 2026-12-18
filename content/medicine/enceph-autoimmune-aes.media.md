# Media plan: enceph-autoimmune-aes (topic 2 of 2, ch. 137: autoimmune encephalitis and AES in India)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures placed (picture pass, 18 Dec 2026),
no video, no active lesson (the chapter's one lesson is in `enceph-viral-hsv`).

- `h-ena-suspect`: `b-ena-delta-brush`, after `b-ena-tests` (the block that names it): an EEG with extreme delta brush
  in anti-NMDA receptor encephalitis, full montage and close-up. Picture pass 18 Dec 2026; CC BY 4.0, 776 x 963, no
  patient identifier.
- `h-ena-syndromes`: none here. The extreme delta brush EEG sits in `h-ena-suspect`, beside the test that finds it; a
  pelvic MRI of an ovarian teratoma was not searched in the picture pass. Next pass.
- `h-ena-treat`: none. Treatment steps are words; a picture would be decorative.
- `h-ena-aes`: `b-ena-eschar-image`, after the India scrub typhus block: a scrub typhus eschar in the popliteal fossa.
  Reused picture (same file as `rickettsia-scrub-typhus-spotted-fevers`; title and credit copied exactly), CC BY 4.0.
  An axial T2 of JE with bilateral thalamic signal is still wanted: the one JE MRI found (PMC12465361) was 596 px.
  Next pass.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| nmdar-extreme-delta-brush-eeg | https://pmc-oa-opendata.s3.amazonaws.com/PMC12071674.1/diagnostics-15-01131-g002.jpg | EEG with the extreme delta brush pattern in anti-NMDA receptor encephalitis (Figure 2) | EEG: Diagnostics (Basel) 2025;15(9):1131, CC BY 4.0, via PMC | 37c1ad79a022fbed9c70cd90cf5f10ec98d56706ba28af058660c94ddc7a5361 |
| scrub-typhus-eschar-popliteal | https://pmc-oa-opendata.s3.amazonaws.com/PMC13819393.1/26-0686-F2.webp | Scrub typhus eschar in the popliteal fossa (Figure 2) | Photo: Emerg Infect Dis 2026;32(12):2028-30, CC BY 4.0, via PMC | 743e8605b18d64d1b9721cc55778a27933c1e5694c3c79d59804c6d65e5c249c |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 137; `source.pages` is the whole chapter, 1094 to 1099. Autoimmune encephalitis is
  covered more fully in Harrison's paraneoplastic and autoimmune chapters; here it is taught as the main non-infective
  cause of encephalitis, as the task asked.
- Cross-references by title: "Chikungunya, Zika, Japanese encephalitis and other mosquito-borne viruses"
  (`arbo-chik-zika-je`) and "Viral meningitis, CSF patterns and Indian look-alikes" (`mening-viral-csf`).
- Tuning: 4 sections, 31 blocks, 7 questions (1, 1, 2, 3), 15 cards (5, 3, 2, 5), 0 pictures, no lesson. Warm-up:
  `q-ena-graus`, `q-ena-aes`.

## Verify

1. Graus 2016 possible AE and probable/definite anti-NMDAR criteria as written (4 of 6 groups; 3 groups plus teratoma;
   definite with GluN1 IgG, CSF preferred).
2. Anti-NMDAR: about 80% female; teratoma proportion (Titulaer 2013: tumour in 38% overall, mostly ovarian teratoma,
   higher in women 12 to 45). The note says "a large proportion" without a number.
3. Titulaer 2013: good outcome (mRS 0 to 2) in about 80% at 24 months; relapses about 12%; second-line after no
   improvement at about 10 days to 2 weeks. Note says "about 2 weeks".
4. LGI1 hyponatraemia (about 60%); GABA-B with SCLC in about half.
5. Methylprednisolone 1 g for 5 days; IVIg 2 g/kg over 5 days.
6. AES case definition wording (WHO/NCVBDC).
7. JE: symptomatic ratio about 1 in 250; disability in about half of survivors; vaccines SA 14-14-2 and JENVAC under
   UIP in endemic districts with adult campaigns.
8. Gorakhpur scrub typhus share of AES (ICMR studies, e.g. Jain P et al. and Murhekar MV et al., 2016 to 2018); NCVBDC
   or state guidance advising empirical doxycycline or azithromycin in AES. Confirm a named programme document.
9. INTREST (Varghese GM et al., N Engl J Med 2023;388:792-803): combination IV doxycycline plus azithromycin superior
   to either alone for the composite outcome in severe scrub typhus.
10. Muzaffarpur litchi study (Shrivastava A et al., Lancet Glob Health 2017): hypoglycin A and MCPG; dextrose within
    4 hours; evening meal advice.
11. Chandipura: Gujarat 2024 outbreak; AP 2003; sandfly vector.
12. India block source "Annals of Indian Academy of Neurology: autoimmune encephalitis case series" is generic; name a
    specific series or remove.

## Review (reviewer agent, 15 Dec 2026)

1. Graus 2016 possible AE and probable/definite anti-NMDAR criteria: match the paper.
2-3. Titulaer 2013: 81% female, tumour 38% (mostly ovarian teratoma), 81% mRS 0 to 2 at 24 months, 12% relapse. Confirmed.
4. LGI1 hyponatraemia and GABA-B with SCLC about half: confirmed.
5. Methylprednisolone 1 g x 5 days, IVIg 2 g/kg over 5 days: standard.
6. AES case definition: matches WHO/NCVBDC wording.
7. JE: sequelae corrected to 30 to 50% of survivors (WHO). UIP uses SA 14-14-2 (9 to 12 and 16 to 24 months); JENVAC is licensed, not stated as UIP vaccine (now consistent with arbo-chik-zika-je and mening-viral-csf).
8. Empirical doxycycline: attributed to ICMR Treatment Guidelines for Antimicrobial Use in Common Syndromes 2019 (AFE/AES: ceftriaxone, acyclovir, artesunate, doxycycline). Note: the ICMR/DHR paediatric AES STW (2019) does not list doxycycline. Gorakhpur source named: Mittal M et al., Emerg Infect Dis 2017.
9. INTREST (NEJM 2023;388:792-803): confirmed.
10. Shrivastava 2017 litchi: confirmed (dextrose within 4 hours, evening meal).
11. Chandipura: confirmed, consistent with arbo-chik-zika-je.
12. Generic AIAN source replaced by Pandit AK et al., Ann Indian Acad Neurol 2013;16(4):577-84 (AIIMS, NMDAR commonest, about half); unsourced "Indian series" sentence rewritten to that study. Generic NCVBDC name replaced by the named NPPCJA operational guidelines.
