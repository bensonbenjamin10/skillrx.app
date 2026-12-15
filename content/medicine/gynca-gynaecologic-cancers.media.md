# Media plan: cervical, ovarian and endometrial cancer (Harrison's 21e ch. 89, topic 1 of 1)

One topic for the chapter (pages 695 to 700, 6 pages). One picture placed, no video, one active lesson
(`b-gyn-lesson`, the chapter's only lesson: an HPV screen-and-treat visit at a community health centre screening clinic).

- `h-gyn-cervix`: none placed. A speculum photo of an invasive cervical cancer was found (PMC13298013, Figure 8, CC BY)
  but not used, to keep one picture from the same article and because the acetowhite picture teaches screening, the
  skill doctors use most. Could be added later after the staging table.
- `h-gyn-prevent`: one picture, `b-gyn-acetowhite-image` after `b-gyn-screen-table`: dense acetowhite epithelium
  after acetic acid and an iodine-negative area after Lugol's iodine. Teaches what a positive VIA/VILI looks like.
- `h-gyn-ovary`: none. Markers and treatment are prose; a CT of an omental cake would add little to the decisions.
- `h-gyn-endo`: none. A transvaginal ultrasound of a thickened endometrium could be added later.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| gynca-cervix-acetowhite | https://pmc-oa-opendata.s3.amazonaws.com/PMC13298013.1/diagnostics-16-01932-g002.jpg | Dense acetowhite epithelium and an iodine-negative area at colposcopy (Figure 2) | Colposcopy: Diagnostics (Basel) 2026;16(12):1932, CC BY 4.0, via PMC | a498640dc67c9cc291befc03e8122074b1d9fa9a1dd90e55618949e6549c40dc |

798 × 263 px (long side 798; two panels side by side). Licence checked in the PMC open-data JSON: `license_code` "CC BY".
Source caption: 42-year-old woman living with HIV; A dense acetowhite epithelium after acetic acid, a major
colposcopic abnormality suggestive of HSIL; B iodine-negative epithelium after the Schiller test. No face, no brand.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 89, `source.pages` the whole chapter, 695 to 700. Original writing; guidelines by name.
- Tuning: 4 sections, 38 blocks, 9 questions (2, 2, 3, 2), 18 cards (4, 5, 5, 4), 1 picture, 1 lesson (4 steps).
- Vulvar, vaginal, gestational trophoblastic and uterine sarcoma content is left out to keep one topic in budget.

## Verify

1. GLOBOCAN 2022 India cervix: about 127,500 new cases and 80,000 deaths; "about a fifth" of world total.
2. HPV 16/18 about 70%; squamous about 75%.
3. Cervavac: DCGI approval July 2022, launch 2023 (Serum Institute of India; quadrivalent).
4. WHO 2022 single-dose position (9 to 20; at least two doses if immunocompromised).
5. **National rollout**: Union Budget 2024 (interim, Feb 2024) mention of HPV vaccination for girls 9 to 14; phased
   UIP introduction in 2025 to 2026 with Gavi support. Exact dates, age cohort (14-year-olds first?) and vaccine used
   in the rollout not confirmed: reviewer to check and fix.
6. NTAGI recommendation June 2022; Sikkim 2018 school programme.
7. Lei J et al. NEJM 2020 (Swedish register): about 88% lower invasive cancer if vaccinated before 17.
8. WHO 2021: HPV DNA from 30 every 5 to 10 years; WLHIV from 25 every 3 to 5 years; ablation eligibility; 90-70-90.
9. NP-NCD VIA for 30 to 65 every 5 years; same-visit thermal ablation in NP-NCD (check national guidance wording).
10. Shastri SS JNCI 2014 (about 31% mortality reduction); Sankaranarayanan NEJM 2009 (single HPV round).
11. FIGO 2018 IA up to 5 mm depth; IIIC1/IIIC2; LACC (Ramirez, NEJM 2018); INTERLACE (2024); KEYNOTE-A18;
    KEYNOTE-826.
12. BRCA1 lifetime ovarian risk about 40%, BRCA2 15 to 20%; RRSO ages 35-40 and 40-45.
13. CA-125 raised in about 80% advanced, about 50% stage I; UKCTOCS 2021 no mortality benefit.
14. SOLO-1 7-year PFS (about 45% vs 21%) written as "about half versus about a fifth".
15. Postmenopausal bleeding: about 1 in 10 have cancer; 4 mm cut-off; FIGO 2023 molecular classification;
    RUBY and NRG-GY018.
16. Lesson: no intercourse for 4 weeks after thermal ablation; repeat HPV at 1 year (WHO post-treatment follow-up).

## Review (reviewer agent, 15 Dec 2026)

Fixed:
- Item 5, national rollout: rewritten from PIB/MoHFW (28 Feb 2026, "Cervical Cancer Vaccination Campaign Launched",
  PRID 2234009) and Business Standard (24 Feb 2026). Confirmed: launched 28 Feb 2026 (PM at Ajmer, states the same
  day); girls aged 14 (those turning 15 within 90 days also eligible); single dose; vaccine Gardasil 4 (MSD,
  quadrivalent), procured with Gavi (2023 Gavi-GoI partnership, US$250 million); free at government facilities; 90-day
  campaign then routine immunisation days; about 1.15 crore girls targeted. Cervavac is not the programme vaccine
  (girls already given Cervavac or another HPV vaccine are excluded). Interim Budget Feb 2024 wording kept as
  "encourage vaccination of girls 9 to 14". India block, lesson reveal step and summary corrected; sources replaced.
- Item 9, NP-NCD: Operational Guidelines 2023-2030 (MoHFW) say VIA by a trained staff nurse or MO at PHC-level
  Ayushman Arogya Mandirs; VIA-positive women are referred to CHC or district hospital for colposcopy and/or
  cryotherapy. No same-visit thermal ablation at AAMs in the programme text: India block and summary fixed; the lesson
  setting moved to a community health centre screening clinic. 30-65 every 5 years kept from the 2016 framework.
- Item 14, SOLO-1: the 7-year figures (45.3% vs 20.6%, DiSilvestro JCO 2023) are "alive without a first subsequent
  treatment", not progression-free; rewritten.
- Endometrial ICI: durvalumab (DUO-E, FDA June 2024, dMMR only) added beside dostarlimab (RUBY) and pembrolizumab
  (NRG-GY018).

Confirmed (no change): items 1, 2, 3 (Cervavac DCGI July 2022, launch Jan 2023), 4, 6, 7, 8, 10, 11, 12, 13, 15
(FIGO 2023, Berek IJGO 2023: molecular class modifies stage, POLEmut downstaged, p53abn upstaged), 16 (WHO thermal
ablation aftercare: abstain 4 weeks; HPV retest at 12 months).
Still uncertain: none material.
