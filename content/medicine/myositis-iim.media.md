# Media plan: myositis, dermatomyositis, necrotising myopathy and inclusion body myositis (ch. 365, topic 1 of 1)

Harrison's 21e, chapter 365; `source.pages` 2819 to 2825 (whole chapter; 7 pages, one topic). No block-level pages,
figure numbers or quotations. 1 picture placed, no video, 1 active lesson (the chapter's only one).

- `h-myo-types`: one picture. `b-myo-gottron-image`, after `b-myo-skin-pearl`: Gottron papules over the knuckles and
  finger joints on brown skin (kind photo). Teaches the hallmark sign, and how it looks on Indian skin. No face, no
  brand. Heliotrope rash photos were rejected (identifiable faces), including PMC13571497 Fig 1.
- `h-myo-diagnosis`: none. Tests, criteria and antibodies are lists and tables.
- `h-myo-imnm-ibm`: none placed; the active lesson `b-myo-statin-lesson` (sort statin side effect vs IMNM, pick
  anti-HMGCR, reveal the biopsy, pick the plan). An IBM biopsy with rimmed vacuoles is wanted after `b-myo-ibm`: the
  CC BY candidate found (PMC12999901 Fig 2, Front Immunol 2026) is a nine-panel 708 px composite too small to read
  on a phone.
- `h-myo-treat`: none. Screening and drugs are a table and text.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| dermatomyositis-gottron-papules-hands | https://pmc-oa-opendata.s3.amazonaws.com/PMC13281482.1/cureus-0018-00000109270-i02.jpg | Gottron papules over the finger joints in dermatomyositis (Figure 2) | Photo: Cureus 2026;18(5):e109270, CC BY 4.0, via PMC | 50a0b90146793cafd612f0b56bf139074c820bd1df6506f232436bf1a307e5b3 |

750 × 514 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Source caption: "Gottron pappules".
Not used by another note (sha256 grep, 15 Dec 2026).

## Drafting notes (builder, 15 Dec 2026)

- Scope: the whole chapter in one topic. Myositis ILD is cross-referred with `ild-approach` (antisynthetase and
  anti-MDA5 rows agree: Jo-1 with ILD, arthritis, mechanic's hands; MDA5 with rapidly progressive ILD and ulcers).
- Tuning: 4 sections, 36 blocks, 8 questions (2, 2, 2, 2), 18 cards (5, 5, 4, 4), 1 picture, 1 lesson.

## Verify

1. EULAR/ACR 2017: probable at 55% or more, definite at 90% or more (possible 50 to 55%); anti-Jo-1 only antibody;
   scored with or without biopsy; the subclassification tree.
2. Antibody table: SAE (skin first, dysphagia), NXP2 (calcinosis, oedema), cN1A frequency in IBM ("a third to a half").
3. Anti-HMGCR: "a few per 100,000 statin users"; statin exposure in most patients over 50; IVIG monotherapy (ENMC 2016).
   Non-statin lipid lowering (ezetimibe, PCSK9 inhibitor) wording.
4. IBM: dysphagia "about half"; no response to immunosuppression; IVIG no lasting benefit.
5. IMACS 2023 (Oldroyd et al., Nat Rev Rheumatol 2023): the risk tiers as tabled (high, intermediate, low; which
   subtypes and antibodies sit in each), the basic screen items, enhanced screen content, and "yearly for 3 years"
   for high risk. This table was written from memory and needs line-by-line checking.
6. Cancer window "three years either side"; nasopharyngeal cancer in Asian patients.
7. ProDERM: 79% vs 44% at week 16 (TIS 20 or more); IVIG 2 g/kg every 4 weeks; thromboembolic events; approval for
   adult dermatomyositis (FDA 2021, Octagam 10%).
8. Plasma exchange: no benefit (Miller 1992 sham-controlled trial).
9. India block: IVIG cost "several lakh rupees a course"; NTEP 2021 TPT wording; the "Indian myositis cohort reports"
   source line is generic: replace with a named Indian cohort study if found.

## Review (reviewer agent, 15 Dec 2026)

- 5 corrected (table rebuilt): IMACS 2023 (Oldroyd, Nat Rev Rheumatol 2023;19:805-817) scores risk factors. High-risk factors: DM, anti-TIF1g, anti-NXP2, onset over 40, persistent activity, moderate-severe dysphagia, skin necrosis/ulcers. Intermediate: CADM, PM, IMNM, anti-SAE1, anti-HMGCR, anti-Mi2, anti-MDA5, male sex. Low: ASyS, overlap, anti-SRP, Jo-1/non-Jo-1 synthetase, MAAs, Raynaud's, arthritis, ILD. Tiers: high (2+ high) basic+enhanced at diagnosis then BASIC yearly for 3 years; moderate (1 high or 2+ intermediate) basic+enhanced; standard basic. PET-CT/endoscopy conditional in high risk if negative. IBM and juvenile: no routine screening. Old draft wrongly had enhanced yearly, Mi-2/SRP as low, IBM in low tier. Question, card, summary and Mi-2 row fixed.
- 1, 3, 4, 6, 7, 8 consistent with standard sources; kept. cN1A changed to "a third to two thirds".
- 9: myositis source replaced with Devarasetti P et al., Mediterr J Rheumatol 2022;33(4):413 (MDA5 24% of DM at NIMS Hyderabad; other Indian cohorts 9 to 17%). IVIG cost wording kept.
