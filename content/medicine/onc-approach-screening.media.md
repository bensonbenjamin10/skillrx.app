Covers ch. 69, 70 (Approach to the Patient with Cancer; Prevention and Early Detection of Cancer), pages 481 to 497.

# Media plan: approach to cancer and screening (grouped note, Harrison's 21e ch. 69 and 70, topic 1 of 1)

One line per level-1 section: the media it carries, or none and why. 0 pictures, no video, no active lesson.

- `h-oncapp-first`: none. ECOG is a table; staging logic is prose. No picture teaches it better.
- `h-oncapp-screen`: none. Biases are concepts, taught by the table and two questions. A lead-time timeline diagram
  could be redrawn later as a Decode-style schematic if reviewers want one; not needed to ship.
- `h-oncapp-which`: none. The screen-by-cancer table cross-refers the cancer notes, which carry their own media.
- `h-oncapp-india`: none. Programme facts; no picture teaches them.

## Drafting notes (builder, 17 Dec 2026)

- Wave 3 light note. 4 sections, 22 blocks, 5 questions (1, 2, 1, 1), 10 cards (3, 3, 2, 2). Warm-up:
  `q-oncapp-ecog`, `q-oncapp-leadtime`.
- `source.pages` is 481 to 489 (ch. 69 only), not 481 to 497: `content:validate` and the server's import hold a
  topic's pages inside its `topic.chapter`'s pages, and ch. 70 is not in book.json. WAVE3 asks for the span of all
  chapters; the content head should decide (widen the check for grouped notes, or keep ch. 69 pages).
- Cross-refers by exact title: Cervical, ovarian and endometrial cancer; Breast cancer: risk, BRCA, screening and
  the breast lump; Colorectal cancer: polyps, inherited syndromes and screening; Lung cancer: risk, screening, the
  nodule and staging; Head and neck cancer: oral cancer in India, HPV and the nasopharynx; Prostate: BPH, PSA
  screening and prostate cancer; Hepatocellular carcinoma: risk, surveillance and diagnosis; Tobacco and nicotine
  dependence: bidi, smokeless tobacco and how to help a patient quit.

## Verify

1. ECOG to Karnofsky equivalents (0=100, 1=80-90, 2=60-70, 3=40-50, 4=10-30).
2. USPSTF ages: breast biennial 40 to 74 (2024); colorectal 45 to 75 (2021); lung 50 to 80 with 20 pack-years (2021);
   prostate shared decision 55 to 69 (2018); ovarian screening recommended against (2018).
3. WHO 2021 cervical: HPV DNA primary screening from 30 in the general population, every 5 to 10 years.
4. Osmanabad trial (Sankaranarayanan, NEJM 2009): single-round HPV testing reduced advanced cancers and deaths.
5. Mumbai CBE trial (Mittra, BMJ 2021): downstaging; mortality reduction significant only in women 50 and over.
6. Trivandrum oral screening cluster trial (Sankaranarayanan, Lancet 2005): mortality reduction in tobacco and/or
   alcohol users.
7. UKCTOCS (Menon, Lancet 2021): no ovarian cancer mortality reduction.
8. South Korea thyroid: about fifteen-fold rise in incidence 1993 to 2011 with stable mortality (Ahn, NEJM 2014).
9. NP-NCD: renamed from NPCDCS in 2023; population-based screening of 30 and above for oral, breast, cervical cancer
   at Ayushman Arogya Mandirs; worker roles as written.
10. NFHS-5 cervical screening coverage (stated only as "very few"; the figure is about 2%).
11. National HPV vaccination for girls 9 to 14 (announced in the Interim Budget, Feb 2024); Cervavac quadrivalent
    (Serum Institute) availability. Programme roll-out status at the time of review.
12. Aspirin chemoprevention in Lynch (CAPP2) and aromatase inhibitors for high-risk women (IBIS-II, MAP.3).

## Review (reviewer agent, 17 Dec 2026)

Confirmed: ECOG/KPS equivalents (Oken 1982; KPS 10 to 30 for ECOG 4 is the usual mapping); USPSTF ages (breast
biennial 40 to 74, 2024; colorectal 45 to 75, 2021; lung 50 to 80 with 20 pack-years, 2021; prostate 55 to 69, 2018;
ovarian against, 2018); WHO 2021 HPV DNA from 30 every 5 to 10 years; Osmanabad (NEJM 2009), Mumbai CBE (BMJ 2021,
mortality fall significant at 50 and over), Trivandrum oral (Lancet 2005, tobacco and alcohol users); UKCTOCS (Lancet
2021); Korea thyroid 15-fold 1993 to 2011 (Ahn NEJM 2014); NP-NCD renamed 2023, 30 and over, OVE, CBE, VIA; NFHS-5
about 2%; CAPP2, IBIS-II, MAP.3.
Fixed: the India block said the HPV programme was "announced" for girls 9 to 14. The national campaign began on
28 February 2026 with a free single dose for girls aged 14 (PIB; Gavi; over one crore doses by Nov 2026), matching
`gynca-gynaecologic-cancers`. Cervavac now described as sold privately. Added "VIA every 5 years from 30 to 65" to
match the gynca note. Source added.
Consistent with breastca-, crc-, gynca-, hnca- notes on NP-NCD, WHO 2021 and UKCTOCS.
Still open: `source.pages` 481 to 489 (ch. 69 only), content head to decide. AJCC version 9 is replacing the 8th
edition site by site; the note's "AJCC 8th edition" is still correct for most sites.
