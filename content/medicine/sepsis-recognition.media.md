# Media plan: sepsis-recognition (topic 1 of 2: Sepsis-3, pathogenesis, recognition, India)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed (open licence, CC BY), no video, no active lesson (the chapter's one lesson is in `sepsis-management`).

- `h-sep-define`: none. SOFA is a table already; the definitions are two sentences, and a picture would be decorative.
- `h-sep-mech`: none. A pathway schematic (PAMP/DAMP, TLR4, cytokines, endothelium, clotting) could help later as an
  own Decode-style drawing; no open-licence figure that teaches it better was found in the time cap.
- `h-sep-recognise`: one picture. `b-sep-purpura-image`, after `b-sep-skin`: non-blanching petechiae and purpura on
  a child's leg and arm in suspected meningococcal sepsis. Why: purpura with fever is a sign to recognise on sight, and
  it triggers antibiotics before any test. No face or brand visible; tubing and a hospital sheet only.
- `h-sep-india`: none. An eschar photo would teach scrub typhus, but it belongs to the scrub typhus chapter; here it is
  a pointer.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| sepsis-meningococcal-purpura | https://pmc-oa-opendata.s3.amazonaws.com/PMC13354754.1/CCR3-14-e73144-g003.jpg | Non-blanching petechiae and purpura on the leg and arm in suspected invasive meningococcal disease (Figure 1) | Photographs: Clin Case Rep 2026;14(7):e73144, CC BY 4.0, via PMC | 6d603b7ca7a72f8cddef10ecd7f5b4220aa032ee29440282d435b637818d3ef8 |

Licence checked on the PMC open-data JSON: `license_code` "CC BY". Size 709 x 474. Rejected: PMC13356594 purpura
(Cureus; faint lesions, little teaching value); PMC13797205 symmetrical peripheral gangrene (600 px, below 640).

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 304 (pages 2241 to 2249, the whole chapter range). Own words; no block-level pages,
  figures or quotations. Guidelines: Sepsis-3 (2016), Surviving Sepsis 2021 and 2026, ICMR 2019 treatment guidelines,
  ICMR AMRSN 2023.
- Split: topic 1 here (definitions, pathogenesis, recognition, India burden and mimics); topic 2 `sepsis-management`
  (hour-1 bundle, antibiotics, fluids, vasopressors, steroids, source control, adjuncts). General shock physiology is a
  pointer to ch. 303 (`shock-recognition`, `shock-resuscitation`).
- Tuning: 4 sections, 38 blocks, 8 questions (2, 2, 2, 2), 17 cards (5, 5, 4, 3), 1 picture. Warm-up: `q-sep-qsofa`,
  `q-sep-lactate`.

## Verify

1. SOFA cut-offs as tabulated (original Vincent 1996 SOFA). SOFA-2 (2025) was not used; check whether the chapter or
   SSC 2026 adopts it.
2. "A rise of 2 points carried about 10% in-hospital mortality"; septic shock mortality "above 40%" (Sepsis-3 cohorts).
3. "SIRS misses about 1 in 8" (Kaukonen, NEJM 2015).
4. SSC 2026 Rec 4: NEWS, NEWS2, MEWS or SIRS over qSOFA as a single screening tool, strong, moderate certainty (read
   in the guideline PDF, 15 Dec 2026). SSC 2021 wording "advised against qSOFA as a single screening tool".
5. Superantigens "up to a fifth of all T cells" (textbook figure is 5 to 20%).
6. Sources: "lungs about half"; blood cultures positive "about a third".
7. NEWS2 thresholds 5 and 7.
8. GBD 2017 (Rudd, Lancet 2020): 48.9 million cases, 11.0 million deaths, 19.7% of global deaths.
9. India block: AMRSN carbapenem resistance phrased qualitatively ("most Acinetobacter, a large share of Klebsiella");
   INDICAPS (Divatia, Crit Care Med 2016) stated qualitatively, no figures.
10. ICMR 2019 lists doxycycline in the empirical sepsis regimen (read in the ICMR PDF, Table 3.1).
11. Activated protein C withdrawn 2011 after PROWESS-SHOCK.

## Review (reviewer agent, 15 Dec 2026)

Confirmed SOFA cut-offs (Vincent 1996), q-sep-qsofa scoring (platelets 80,000 and creatinine 2.4 each 2 points),
Sepsis-3 shock criteria, GBD 2017 figures, procalcitonin use (SSC 2026: not to start, conditional; to stop with
clinical evaluation, conditional). SSC 2026 qSOFA statement: sources disagree on strength (strong vs conditional,
moderate certainty), so "(strong)" was removed from the text. SOFA-2 not referenced on the SSC 2026 page; still
uncertain whether the guideline adopts it.
